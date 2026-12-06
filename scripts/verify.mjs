// The single gate: every step must pass. Order = cheapest first.
import { spawnSync } from "node:child_process";
import { readFileSync, existsSync, readdirSync } from "node:fs";
const steps = [
  ["typecheck", "npx", ["tsc", "--noEmit"]],
  ["unit + sim tests", "npx", ["vitest", "run"]],
  ["frame data matches", "node", ["scripts/frame-data.ts"]],
  ["sfx levels (no clipping, hard attacks)", "node", ["scripts/sfx-report.ts"]],
  ["asset check", "node", ["scripts/check-assets.mjs"]],
  ["no-stub grep", "node", ["scripts/check-stubs.mjs"]],
  ["prod build", "npx", ["vite", "build", "--logLevel", "error"]],
  ["dist from a static server", "node", ["scripts/deploy-check.mjs"]],
  ["smoke (Playwright)", "node", ["scripts/smoke.mjs"]],
  ["bosses through the renderer", "node", ["scripts/boss-render-check.mjs"]],
  ["real-time loop", "node", ["scripts/loop-check.mjs"]],
];
steps.splice(3, 0, ["shipgen pathability (1000 ships)", "node", ["scripts/check-ships.ts", "--count", "1000"]]);
let failed = 0;
for (const [name, cmd, args] of steps) {
  const t = Date.now();
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
  const ok = r.status === 0;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}  (${((Date.now() - t) / 1000).toFixed(1)}s)`);
  if (!ok) { failed++; break; }
  if (name === "prod build") {
    const js = readdirSync("dist/assets").filter((f) => f.endsWith(".js")).map((f) => readFileSync(`dist/assets/${f}`, "utf8")).join("");
    if (js.includes("__salt")) { console.log("FAIL  dev hook leaked into prod build"); failed++; break; }
  }
}
const fl = JSON.parse(readFileSync("feature_list.json", "utf8"));
const done = fl.filter((f) => f.passes).length, obs = fl.filter((f) => f.obsolete).length;
console.log(`features: ${done}/${fl.length} passing, ${obs} obsolete`);
console.log(failed ? "VERIFY FAILED" : "VERIFY OK");
process.exit(failed ? 1 : 0);
