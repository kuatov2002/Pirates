import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
const input = JSON.parse(readFileSync(0, "utf8") || "{}");
if (input.stop_hook_active) process.exit(0); // защита от бесконечного цикла
if (!existsSync("feature_list.json")) process.exit(0); // этап 0 ещё не сделан
const items = JSON.parse(readFileSync("feature_list.json", "utf8"));
const open = items.filter(f => !f.passes && !f.obsolete);
let stubs = "";
try { stubs = execSync("grep -rnE 'TODO|FIXME|placeholder|PLACEHOLDER' src || true").toString(); } catch {}
if (open.length || stubs.trim()) {
  console.error(`Рано останавливаться: открыто ${open.length} фич (следующая: ${open[0]?.id ?? "-"}). ` +
    (stubs.trim() ? "В src есть заглушки. " : "") + "Продолжай по рабочему циклу из CLAUDE.md.");
  process.exit(2);
}
process.exit(0);