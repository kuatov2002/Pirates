// g9.console-clean: the bot sails whole voyages in the browser (chart, boardings, storms, quays, three flagships,
// home) and not one console error or warning is raised. npm run console-check [-- --runs 10]
// (The dev build, on its own port; each voyage is stepped in chunks through window.__salt, the page drawn between.)
import { createServer } from "vite";
import { chromium } from "playwright";

const args = process.argv.slice(2), flag = (k, d) => (args.includes(k) ? Number(args[args.indexOf(k) + 1]) : d), runs = flag("--runs", 10), base = flag("--seed", 7000);
const server = await createServer({ logLevel: "error", server: { port: 5197, strictPort: false } });
await server.listen();
const browser = await chromium.launch(), errors = [], summary = [];
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.__salt, null, { timeout: 15000 });
  for (let i = 0; i < runs; i++) {
    const seed = base + i;
    const r = await page.evaluate(async (seed) => {
      const s = window.__salt;
      s.loadScenario(`run:${seed}`); s.voyage("skilled", seed, true);
      let frames = 0, last = "";
      for (; frames < 60 * 60 * 40; frames += 600) {
        s.step(600); last = s.phase();
        if (frames > 1200 && last === "world") break; // home on his own deck (the voyage flow is over)
        await new Promise((r) => setTimeout(r, 0));
      }
      const st = s.getState(), stuck = frames >= 60 * 60 * 40 ? ` (left: ${st.foes.filter((f) => f.state !== "dead").map((f) => `${f.type} ${f.state} @${Math.round(f.x)},${Math.round(f.y)}`).join("; ")}; hero ${st.player.state} @${Math.round(st.player.x)},${Math.round(st.player.y)}; ship ${st.level.ship?.type} ${st.level.ship?.seed})` : "";
      return { frames, last: last + stuck };
    }, seed);
    summary.push(`voyage ${seed}: ${(r.frames / 3600).toFixed(1)} min, ended at ${r.last}`);
    console.log(summary[summary.length - 1], errors.length ? `(${errors.length} console problems so far)` : "");
  }
} finally { await browser.close(); await server.close(); }
if (errors.length) { console.error(`console problems:\n${[...new Set(errors)].join("\n")}`); process.exit(1); }
console.log(`console clean over ${runs} voyages`);
