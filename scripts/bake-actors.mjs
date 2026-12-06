// Bake actor animations into cosprite sprites: assets/actors/<name>.sprite.json (indexed, game palette), plus review
// images in docs/reviews/G1/sprites/: contact strip 1x and 4x, black silhouette strip, and a per-tag 12 fps strip.
//   node scripts/bake-actors.mjs [player|duelist ...]
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { posedWith } from "./actors/rig.mjs";

const COSPRITE = "tools/cosprite/bin/sprite.mjs";
const PAL = JSON.parse(readFileSync("assets/palette.json", "utf8")).colors.map((c) => c.toLowerCase());
const ACTORS = { player: await import("./actors/player.mjs"), duelist: await import("./actors/duelist.mjs"), deckhand: await import("./actors/deckhand.mjs"), musketeer: await import("./actors/musketeer.mjs"), "merchant-guard": await import("./actors/merchant-guard.mjs"), cook: await import("./actors/cook.mjs"), grenadier: await import("./actors/grenadier.mjs"), "novice-flail": await import("./actors/novice-flail.mjs"), "marine-officer": await import("./actors/marine-officer.mjs"), "monk-bell": await import("./actors/monk-bell.mjs"), "fog-shade": await import("./actors/fog-shade.mjs"), "storm-witch": await import("./actors/storm-witch.mjs"), "iron-marine": await import("./actors/iron-marine.mjs"), "iron-marine-bare": await import("./actors/iron-marine-bare.mjs"), "chainshot-gunner": await import("./actors/chainshot-gunner.mjs"), admiral: await import("./actors/admiral.mjs"), abbot: await import("./actors/abbot.mjs"), commodore: await import("./actors/commodore.mjs"), dummy: await import("./actors/dummy.mjs") };
const MS = 1000 / 60;
const hex = (c) => "#" + [c & 255, (c >>> 8) & 255, (c >>> 16) & 255].map((v) => v.toString(16).padStart(2, "0")).join("");

import { HURT } from "../src/data/combat.ts";

// every foe can hop onto a low deck or drop off one: derived from his own guard, so the weapon stays where it reads
function withHop(name, anims) {
  if (name === "player" || anims.hop || !anims.guard) return anims;
  const g = anims.guard[0][1];
  // and climb the ratlines after a hero on a yard: hand over hand, knees alternating, the weapon kept in the fist
  const up = { ...g, crouch: 3, lean: 2, fx: 7, fy: -40, bx: 6, by: -32, ffx: 5, ffy: -9, fbx: -1, fby: 0 };
  const climb = anims.climb ?? [[8, up], [8, { ...up, fy: -32, by: -42, ffx: 3, ffy: 0, fbx: 1, fby: -9 }]];
  // and spring back out of a shot's line: every foe that may dodge has the pose (derived like the hop)
  const dodge = anims.dodge ?? [[6, { ...g, y: -2, crouch: 0, lean: -5, ffx: (g.ffx ?? 6) - 1, ffy: -9, fbx: (g.fbx ?? -6) - 2, fby: -5 }], [6, { ...g, crouch: 7, lean: -2 }]];
  // and go down to a sweep: his own fall from the death, held on the planks for the trip, then up on a knee
  const d = anims.death, fallen = anims.fallen ?? (d ? [[4, d[1]?.[1] ?? d[0][1]], [HURT.heavyHitstun + HURT.tripExtra - 14, d[d.length - 1][1]], [10, { ...g, crouch: (g.crouch ?? 0) + 9, lean: (g.lean ?? 0) + 4 }]] : undefined);
  return { ...anims, climb, dodge, ...(fallen ? { fallen } : {}), hop: [[4, { ...g, crouch: (g.crouch ?? 0) + 6, lean: (g.lean ?? 0) + 3 }], [10, { ...g, y: -2, crouch: 1, ffx: (g.ffx ?? 6) - 1, ffy: -9, fbx: (g.fbx ?? -6) + 1, fby: -6 }], [8, { ...g, crouch: 3, ffy: -4, fby: -3 }]] };
}

function bake(name, { costume, anims: base }) {
  const anims = withHop(name, base);
  const frames = [], tags = [];
  for (const [tag, keys] of Object.entries(anims)) {
    const from = frames.length;
    for (const [n, pose] of keys) {
      if (!(n >= 1)) throw new Error(`${name}.${tag}: key of ${n} frames`);
      frames.push({ n: Math.round(n), px: posedWith(costume, pose) });
    }
    tags.push({ name: tag, from, to: frames.length - 1, direction: "forward" });
  }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const f of frames) { x0 = Math.min(x0, f.px.x0); y0 = Math.min(y0, f.px.y0); x1 = Math.max(x1, f.px.x1); y1 = Math.max(y1, f.px.y1); }
  // symmetric around the feet horizontally so flipping at runtime keeps the pivot centred
  const half = Math.max(-x0, x1) + 1, w = half * 2 + 1, h = y1 - y0 + 2, pivot = { x: half, y: -y0 };
  const used = new Map();
  const index = (c) => {
    const k = hex(c);
    const i = PAL.indexOf(k);
    if (i < 0) throw new Error(`${name}: colour ${k} is not in assets/palette.json`);
    if (!used.has(k)) used.set(k, used.size + 1);
    return used.get(k);
  };
  const cels = frames.map((f) => {
    const g = Array.from({ length: h }, () => new Array(w).fill(0));
    for (let i = 0; i < f.px.n; i++) {
      const x = f.px.xs[i] + pivot.x, y = f.px.ys[i] + pivot.y;
      if (x >= 0 && x < w && y >= 0 && y < h) g[y][x] = index(f.px.color[i]);
    }
    return g;
  });
  const palette = ["#00000000", ...[...used.keys()].map((k) => k + "ff")];
  const rows = (g, map = (v) => v) => g.map((r) => r.map((v) => map(v).toString(16).padStart(2, "0")).join(""));
  const doc = {
    format: "cosprite/sprite@1", width: w, height: h, encoding: "indexed", palette,
    layers: [{ id: "body", name: "Body", visible: true, opacity: 1 }],
    frames: frames.map((f) => ({ duration: Math.round(f.n * MS * 100) / 100 })),
    tags, pivot,
    cels: { body: cels.map((g) => rows(g)) },
  };
  writeFileSync(`assets/actors/${name}.sprite.json`, JSON.stringify(doc));
  // review: silhouette = every opaque pixel ink
  const ink = palette.indexOf(PAL[0] + "ff");
  const sil = { ...doc, palette: ["#00000000", "#140f1cff"], cels: { body: cels.map((g) => rows(g, (v) => (v ? 1 : 0))) } };
  void ink;
  const dir = "docs/reviews/G1/sprites";
  mkdirSync(dir, { recursive: true });
  mkdirSync(".studio/tmp", { recursive: true });
  writeFileSync(`.studio/tmp/${name}-sil.sprite.json`, JSON.stringify(sil));
  const render = (file, out, scale) => execFileSync("node", [COSPRITE, "render", file, out, "--sheet", "--scale", String(scale)]);
  render(`assets/actors/${name}.sprite.json`, `${dir}/${name}-sheet-1x.png`, 1);
  render(`assets/actors/${name}.sprite.json`, `${dir}/${name}-sheet-4x.png`, 4);
  render(`.studio/tmp/${name}-sil.sprite.json`, `${dir}/${name}-silhouette.png`, 2);
  console.log(`${name}: ${w}x${h}, ${frames.length} frames, ${tags.length} tags, ${used.size} colours, pivot ${pivot.x},${pivot.y}`);
}

const which = process.argv.slice(2);
for (const [name, mod] of Object.entries(ACTORS)) if (!which.length || which.includes(name)) bake(name, mod);
