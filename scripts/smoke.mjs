// Smoke: dev server up, page loads with zero console errors, the sim steps and the player moves under scripted input.
import { createServer } from "vite";
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const server = await createServer({ logLevel: "error", server: { port: 5199, strictPort: false } });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch();
const errors = [];
let ok = false;
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(url);
  await page.waitForFunction(() => window.__salt, null, { timeout: 15000 });
  const r = await page.evaluate(() => {
    const s = window.__salt;
    s.loadScenario("empty-deck");
    const x0 = s.getState().player.x;
    s.press("right", 30);
    s.press("jump", 10);
    let minY = 1e9;
    for (let i = 0; i < 30; i++) minY = Math.min(minY, s.step(1).player.y);
    const st = s.getState();
    return { x0, x1: st.player.x, minY, tick: st.tick };
  });
  // (the game's own frames rest a moment first: their queued canvas work otherwise lands inside the timing)
  await page.evaluate(() => window.__salt.quiet(true)); await page.waitForTimeout(300);
  // (the fastest of three: what else the machine does only ever adds time; a slow effect is slow in all three)
  const vfxMs = Math.min(...(await page.evaluate(() => [0, 1, 2].map(() => window.__salt.vfxBench(10, 60)))));
  await page.evaluate(() => window.__salt.quiet(false));
  r.vfxMs = Math.round(vfxMs * 100) / 100;
  if (vfxMs > 2) errors.push(`VFX too slow: ${vfxMs.toFixed(2)} ms/frame with 10 effects`);
  await page.waitForTimeout(200);
  mkdirSync("captures", { recursive: true });
  await page.screenshot({ path: "captures/smoke.png" });
  if (r.x1 <= r.x0 + 30) errors.push(`player did not run right: ${JSON.stringify(r)}`);
  if (r.minY > 200) errors.push(`player did not jump: ${JSON.stringify(r)}`);
  ok = errors.length === 0;
  console.log(ok ? `smoke ok ${JSON.stringify(r)}` : `smoke FAILED\n${errors.join("\n")}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(ok ? 0 : 1);
