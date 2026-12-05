// Renders generated ships whole (the level picture with props and enemies on their posts) for eye review:
// captures/ships/<type>-<seed>.png and a stacked sheet. node scripts/ship-gallery.mjs [--count 30] [--from 1]
import { createServer } from "vite";
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { PNG } from "pngjs";
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : Number(args[i + 1]); };
const count = arg("--count", 30), from = arg("--from", 1);
const TYPES = ["merchant", "warship", "fireship", "cog", "ghost"];
const server = await createServer({ logLevel: "error", server: { port: 5196, strictPort: false } });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(server.resolvedUrls.local[0]);
await page.waitForFunction(() => window.__salt);
mkdirSync("captures/ships", { recursive: true });
const files = [];
for (let i = 0; i < count; i++) {
  const type = TYPES[i % TYPES.length], seed = from + i * 7;
  const url = await page.evaluate((id) => { window.__salt.loadScenario(id); window.__salt.step(1); return window.__salt.snapshot(); }, `ship:${type}:${seed}`);
  const f = `captures/ships/${type}-${seed}.png`;
  writeFileSync(f, Buffer.from(url.split(",")[1], "base64"));
  files.push(f);
}
await browser.close();
await server.close();
// a sheet of every ship at half size, stacked
const imgs = files.map((f) => PNG.sync.read(readFileSync(f)));
const sw = Math.max(...imgs.map((i) => Math.ceil(i.width / 2))), sh = imgs.reduce((s, i) => s + Math.ceil(i.height / 2) + 2, 0);
const sheet = new PNG({ width: sw, height: sh });
let y0 = 0;
for (const img of imgs) {
  for (let y = 0; y < img.height; y += 2) for (let x = 0; x < img.width; x += 2) { const s = (y * img.width + x) * 4, d = ((y0 + y / 2) * sw + x / 2) * 4; img.data.copy(sheet.data, d, s, s + 4); }
  y0 += Math.ceil(img.height / 2) + 2;
}
writeFileSync("captures/ships/sheet.png", PNG.sync.write(sheet));
console.log(`${files.length} ships -> captures/ships/ (sheet.png)${errors.length ? "\nerrors: " + errors.join(" | ") : ""}`);
process.exit(errors.length ? 1 : 0);
