// g9.console-clean: the bot sails whole voyages in the browser (chart, boardings, storms, quays, three flagships,
// home) and not one console error or warning is raised. npm run console-check [-- --runs 10]
// (The dev build, on its own port; each voyage is stepped in chunks through window.__salt, the page drawn between.)
import { createServer } from "vite";
import { chromium } from "playwright";

const args = process.argv.slice(2), runs = Number(args[args.indexOf("--runs") + 1] || 10) || 10, base = 7000;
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
      return { frames, last };
    }, seed);
    summary.push(`voyage ${seed}: ${(r.frames / 3600).toFixed(1)} min, ended at ${r.last}`);
    console.log(summary[summary.length - 1], errors.length ? `(${errors.length} console problems so far)` : "");
  }
} finally { await browser.close(); await server.close(); }
if (errors.length) { console.error(`console problems:\n${[...new Set(errors)].join("\n")}`); process.exit(1); }
console.log(`console clean over ${runs} voyages`);
