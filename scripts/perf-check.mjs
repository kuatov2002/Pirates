// g9.perf: 60 FPS with 40 objects throwing particles. A storm-tossed man-of-war with her crew fought by the expert
// bot in real time, and 40 live particle effects kept going in view the whole while (hits, parries, blasts, dust);
// animation frames timed over 5 s at the display's vsync, a Chrome performance trace of the run saved to
// captures/perf/trace.json, the numbers to docs/perf/perf.md. Pass: mean >= 59 fps, 95th percentile frame <= 20 ms.
// node scripts/perf-check.mjs
import { createServer } from "vite";
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";

const N = 40, MS = 5000;
const server = await createServer({ logLevel: "error", server: { port: 5195, strictPort: false } });
await server.listen();
const browser = await chromium.launch(), errors = [];
mkdirSync("captures/perf", { recursive: true }); mkdirSync("docs/perf", { recursive: true });
let r;
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.__salt);
  await page.evaluate(() => { const s = window.__salt; s.loadScenario("storm:warship:5"); s.bot("expert", 5); s.sturdy(true); });
  await browser.startTracing(page, { path: "captures/perf/trace.json", screenshots: false });
  r = await page.evaluate(([n, ms]) => window.__salt.stress(n, ms), [N, MS]);
  await browser.stopTracing();
} finally { await browser.close(); await server.close(); }
const gaps = r.gaps.slice(5).sort((a, b) => a - b), mean = 1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length), p95 = gaps[Math.floor(gaps.length * 0.95)], worst = gaps[gaps.length - 1];
const ok = mean >= 59 && p95 <= 20 && r.minLive >= N && !errors.length;
const md = `# Performance (g9.perf)\n\nScene: storm:warship:5 (a man-of-war in a gale, rain, her crew fought by the expert bot), ${N} particle effects kept live in view for ${MS / 1000} s. Headless Chromium at its display vsync, ${new Date().toISOString().slice(0, 10)}.\n\n| measure | value |\n|---|---|\n| frames | ${gaps.length} |\n| mean | ${mean.toFixed(1)} fps |\n| 95th percentile frame | ${p95.toFixed(1)} ms |\n| worst frame | ${worst.toFixed(1)} ms |\n| fewest live effects | ${r.minLive} |\n| sim steps | ${r.ticks} (${(r.ticks / (MS / 1000)).toFixed(1)} Hz) |\n\nChrome performance trace: captures/perf/trace.json (not committed: open it in Chrome's Performance panel).\n\n${ok ? "PASS" : "FAIL"}: mean >= 59 fps, 95th percentile <= 20 ms, ${N} effects live throughout.\n`;
writeFileSync("docs/perf/perf.md", md);
console.log(md);
if (!ok) { if (errors.length) console.error(errors.join("\n")); process.exit(1); }
