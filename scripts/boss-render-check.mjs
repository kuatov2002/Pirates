// The three flagships fought through the renderer, a frame at a time, by the expert bot (wounds undone): a throw in
// a draw (a sprite without the tag a pose asks for, say) or any console error fails it. The sim tests cannot see
// the presenter; this is the check that does. Part of npm run verify.
import { createServer } from "vite";
import { chromium } from "playwright";

const FIGHTS = ["boss:3", "boss2:1", "boss2:5", "boss3:7"], CAP = 60 * 60 * 3;
const server = await createServer({ logLevel: "error", server: { port: 5196, strictPort: false } });
await server.listen();
const browser = await chromium.launch(), errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(`${m.type()}: ${m.text()}`); });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.__salt, null, { timeout: 15000 });
  for (const id of FIGHTS) {
    const r = await page.evaluate(([id, cap]) => {
      const s = window.__salt, seed = Number(id.split(":")[1]);
      s.loadScenario(id); s.bot("expert", seed); s.sturdy(true);
      let t = 0;
      try { for (; t < cap; t++) { const st = s.step(1); if (st.phase !== "fight") break; } } catch (e) { return { id, t, error: String(e && e.stack || e) }; }
      return { id, t, phase: s.getState().phase };
    }, [id, CAP]);
    if (r.error) errors.push(`${r.id} at frame ${r.t}: ${r.error}`);
    else if (r.phase !== "won") errors.push(`${r.id}: not won in ${CAP} frames (${r.phase})`);
    console.log(`${r.id}: ${r.error ? "threw" : r.phase} after ${r.t} frames`);
  }
} finally { await browser.close(); await server.close(); }
if (errors.length) { console.error(`boss render check failed:\n${[...new Set(errors)].join("\n")}`); process.exit(1); }
console.log("bosses render ok");
