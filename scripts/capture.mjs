// Deterministic capture: runs a scripted scene through the dev build with window.__salt, one sim step per frame,
// writes every frame as PNG (native 480x270) to captures/<id>/, a 3x mp4 and a contact sheet of every Nth frame.
//   npm run capture -- --scenario parry-perfect [--every 2] [--scale 3] [--from F --to F] [--gif docs/mods/x.gif]
// A scene with `stride: n` takes one frame every n sim steps: a whole voyage as a compressed recording.
// --gif: the clip as a GIF too (2x, 30 fps, the frames' own palette: pixel art keeps its pixels), for docs/mods/
import { createServer } from "vite";
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { PNG } from "pngjs";
import { CAPTURES } from "./capture-scripts.mjs";

const args = process.argv.slice(2), flag = (k, d) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1]; };
const ids = (flag("scenario", "") || "").split(",").filter(Boolean);
// "moves:<type>": every attack of an enemy type, one after another against a standing hero, for silent review
const { ENEMIES } = await import("../src/data/enemies.ts");
for (const id of ids) if (id.startsWith("moves:")) {
  const T = ENEMIES[id.slice(6)];
  if (!T) continue;
  const steps = [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.x", 200 + Math.max(30, Math.min(T.ai.idealDist[0], 140))]];
  Object.keys(T.attacks).forEach((a, i) => steps.push([10 + i * 110, "foe", a]));
  CAPTURES[id] = { scenario: `duel:${T.id}`, frames: 10 + Object.keys(T.attacks).length * 110, steps };
}
if (!ids.length || ids.some((i) => !CAPTURES[i])) { console.error(`--scenario one of: ${Object.keys(CAPTURES).join(", ")}`); process.exit(1); }
const every = Number(flag("every", 2)), scale = Number(flag("scale", 3));

const server = await createServer({ logLevel: "error", server: { port: 5198, strictPort: false } });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto(server.resolvedUrls.local[0]);
await page.waitForFunction(() => window.__salt);

for (const id of ids) {
  const cap = CAPTURES[id], dir = `captures/${id.replace(/[:]/g, "-")}`;
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  await page.evaluate((sc) => window.__salt.loadScenario(sc), cap.scenario);
  const states = [];
  cap.home = 0; cap.sailed = false;
  for (let f = 1; f <= cap.frames; f++) {
    const shot = await page.evaluate(({ f, steps, stride }) => {
      const s = window.__salt;
      let st; const evs = []; // every event of the stride, not only its last frame's
      for (let k = 0; k < stride; k++) {
      const fr = (f - 1) * stride + k + 1;
      for (const [at0, op, a, b, c] of steps) {
        const at = at0 === fr ? f : -1;
        if (op === "press" && at === f) s.press(a, b);
        if (op === "foe" && at === f) s.forceFoe(a);
        if (op === "set" && at === f) s.set(a, b);
        if (op === "bot" && at === f) s.bot(a, b, c);
        if (op === "menu" && at === f) s.menu(a, b ?? null, c ?? null); // (b, c: a raw key or pad button, for the articles' rebinding)
        if (op === "give" && at === f) s.give(a);
        if (op === "resume" && at === f) s.resume();
        if (op === "log" && at === f) s.log(a, b);
        if (op === "voyage" && at === f) s.voyage(a, b, c);
        if (op === "sturdy" && at === f) s.sturdy(a ?? true);
      }
      st = s.step(1); if (st) evs.push(...st.events.map((e) => e.t));
      }
      const cv = document.getElementById("screen");
      const p = st.player, foe = st.foes[0];
      return { png: cv.toDataURL("image/png"), phase: s.phase(), won: st.phase === "won", info: `${st.tick} P:${p.state}/${p.stateT}${p.freeze ? " freeze" + p.freeze : ""} hp${p.hp} pos${Math.round(p.posture)} | F:${foe ? foe.state + "/" + foe.stateT + (foe.freeze ? " freeze" + foe.freeze : "") + " pos" + Math.round(foe.posture) + " hp" + foe.hp : "-"} | ${evs.join(",")}` };
    }, { f, steps: cap.steps, stride: cap.stride ?? 1 });
    writeFileSync(`${dir}/${String(f).padStart(4, "0")}.png`, Buffer.from(shot.png.split(",")[1], "base64"));
    states.push(`${String(f).padStart(4, "0")} ${shot.info} | flow:${shot.phase}`);
    // a voyage scene ends a beat after he is home (the hub's sparring is not the voyage)
    if (cap.untilWon) { if (shot.won) cap.wonShots = (cap.wonShots ?? 0) + 1; if (cap.wonShots >= cap.untilWon) break; } // (a fight filmed to its end, not the idling after)
    if (cap.untilHome) { if (shot.phase !== "world") cap.sailed = true; else if (cap.sailed && ++cap.home >= cap.untilHome) break; }
  }
  writeFileSync(`${dir}/frames.txt`, states.join("\n") + "\n");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "60", "-i", `${dir}/%04d.png`, "-vf", `scale=iw*${scale}:ih*${scale}:flags=neighbor`, "-pix_fmt", "yuv420p", `${dir}/clip.mp4`]);
  const gif = flag("gif", "");
  if (gif) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "60", "-i", `${dir}/%04d.png`, "-vf", "fps=30,scale=iw*2:ih*2:flags=neighbor,split[a][b];[a]palettegen=max_colors=64:stats_mode=full[p];[b][p]paletteuse=dither=none", gif]);
  // contact sheet: every Nth frame in a grid, native size
  const from = Number(flag("from", 1)), to = Math.min(states.length, Number(flag("to", states.length))), picks = []; // (a scene that ended early has fewer shots than its frames)
  for (let f = from; f <= to; f += every) picks.push(f);
  const crop = flag("crop", "") ? flag("crop").split(",").map(Number) : [0, 0, 480, 270];
  const z = flag("crop", "") ? Number(flag("zoom", 3)) : 1;
  const cols = Number(flag("cols", 6)), cw = crop[2] * z, ch = crop[3] * z, rows = Math.ceil(picks.length / cols);
  const sheet = new PNG({ width: cols * cw, height: rows * ch });
  picks.forEach((f, i) => {
    const img = PNG.sync.read(readFileSync(`${dir}/${String(f).padStart(4, "0")}.png`));
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const s = ((crop[1] + Math.floor(y / z)) * img.width + crop[0] + Math.floor(x / z)) * 4, d = ((Math.floor(i / cols) * ch + y) * sheet.width + (i % cols) * cw + x) * 4;
      img.data.copy(sheet.data, d, s, s + 4);
    }
  });
  writeFileSync(`${dir}/contact.png`, PNG.sync.write(sheet));
  console.log(`${id}: ${states.length} frames -> ${dir}/ (mp4, contact.png every ${every}, frames.txt)`);
}
await browser.close();
await server.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
