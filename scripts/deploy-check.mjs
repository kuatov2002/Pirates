// g9.deploy: the production build in dist/ works from a plain static file server, at the site root and from a sub-
// folder (base "./"): the page loads with no console error or warning, the canvas draws and keeps moving (the real-
// time loop runs), and the dev hook is not there. Run after `vite build` (npm run verify does).
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";

const DIST = "dist", MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".wav": "audio/wav", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
if (!existsSync(join(DIST, "index.html"))) { console.error("deploy check: no dist/index.html (run vite build first)"); process.exit(1); }
// a dumb static server: files only, under / and under /game/ (a sub-folder deploy)
const server = createServer((req, res) => {
  const path = decodeURIComponent((req.url ?? "/").split("?")[0]).replace(/^\/game(\/|$)/, "/");
  let file = join(DIST, path.endsWith("/") ? path + "index.html" : path);
  if (!existsSync(file) || statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port, browser = await chromium.launch(), problems = [];
try {
  for (const at of ["/", "/game/"]) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), errs = [];
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errs.push(`${m.type()}: ${m.text()}`); });
    page.on("pageerror", (e) => errs.push(`pageerror: ${e.message}`));
    page.on("requestfailed", (q) => errs.push(`request failed: ${q.url()}`));
    page.on("response", (r) => { if (r.status() >= 400) errs.push(`${r.status()}: ${r.url()}`); });
    await page.goto(`http://127.0.0.1:${port}${at}`);
    await page.waitForSelector("canvas", { timeout: 10000 });
    await page.waitForTimeout(800);
    // (pictures taken from outside the page: a readback from inside would itself raise a canvas warning)
    const shot = async () => { const png = PNG.sync.read(await page.locator("canvas").first().screenshot()); let h = 0, lit = 0, colours = new Set(); for (let i = 0; i < png.data.length; i += 16) { const r = png.data[i], g = png.data[i + 1], b = png.data[i + 2]; h = (h * 31 + r + g * 7 + b * 13) >>> 0; if (r + g + b > 30) lit++; colours.add((r << 16) | (g << 8) | b); } return { h, lit, colours: colours.size }; };
    await page.keyboard.down("KeyD"); await page.waitForTimeout(600); const a = await shot(); await page.waitForTimeout(600); await page.keyboard.up("KeyD"); const b = await shot();
    const hook = await page.evaluate(() => typeof window.__salt);
    if (a.lit < 1000 || a.colours < 8) problems.push(`${at}: the canvas is blank (${a.lit} lit, ${a.colours} colours)`);
    if (a.h === b.h) problems.push(`${at}: the picture does not change (the loop is not running)`);
    if (hook !== "undefined") problems.push(`${at}: the dev hook is in the production build`);
    for (const e of errs) problems.push(`${at}: ${e}`);
    await page.close();
  }
} finally { await browser.close(); server.close(); }
if (problems.length) { console.error(`deploy check failed:\n${problems.join("\n")}`); process.exit(1); }
console.log("deploy ok (dist/ from a static server, at / and /game/)");
