// Real-time loop check: hold right for 2 s, record the drawn player x every animation frame.
// Pass: sim ran at 60 Hz (+-5%), drawn x never goes backwards, and per-frame motion has no doubled or frozen frames
// beyond what the frame-rate ratio implies (interpolation smooths a 60 Hz sim onto any display rate).
import { createServer } from "vite";
import { chromium } from "playwright";
const server = await createServer({ logLevel: "error", server: { port: 5197, strictPort: false } });
await server.listen();
const uncapped = !process.argv.includes("--vsync");
const browser = await chromium.launch({ args: uncapped ? ["--disable-gpu-vsync", "--disable-frame-rate-limit"] : [] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto(server.resolvedUrls.local[0]);
await page.waitForFunction(() => window.__salt);
const r = await page.evaluate(async () => {
  window.__salt.loadScenario("empty-deck");
  window.__salt.set("player.x", 40);
  return await window.__salt.realtimeTrace(["right"], 2000);
});
await browser.close();
await server.close();
const steps = r.x.slice(1).map((v, i) => v - r.x[i]);
const moving = steps.slice(Math.floor(steps.length * 0.25), Math.floor(steps.length * 0.6)); // steady run, before the wall
const back = steps.filter((d) => d < 0).length;
const fps = r.x.length / 2, rate = r.ticks / 2;
const mean = moving.reduce((a, b) => a + b, 0) / moving.length;
const worst = Math.max(...moving.map((d) => Math.abs(d - mean)));
console.log(`longest frame ${r.maxGap.toFixed(0)} ms`);
console.log(`display ${fps.toFixed(0)} fps, sim ${rate.toFixed(1)} Hz, drawn step mean ${mean.toFixed(2)} px, worst deviation ${worst.toFixed(2)} px, backward steps ${back}`);
if (errors.length) console.log("errors:", errors.slice(0, 3).join(" | "));
const ok = Math.abs(rate - 60) < 3 && back === 0 && worst <= 1.5 && errors.length === 0;
console.log(ok ? "loop ok" : "loop FAILED");
process.exit(ok ? 0 : 1);
