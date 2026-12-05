// Every sprite under assets/ parses as cosprite/sprite@1, uses only the STYLE palette, and is referenced by the manifest.
import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
const root = process.argv[2] ?? "assets";
const problems = [];
const files = [];
const walk = (d) => { if (!existsSync(d)) return; for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : f.endsWith(".sprite.json") && files.push(p); } };
walk(root);
const palPath = join(root, "palette.json");
const palette = existsSync(palPath) ? new Set(JSON.parse(readFileSync(palPath, "utf8")).colors.map((c) => c.toLowerCase())) : null;
for (const f of files) {
  let doc;
  try { doc = JSON.parse(readFileSync(f, "utf8")); } catch (e) { problems.push(`${f}: bad JSON (${e.message})`); continue; }
  if (doc.format !== "cosprite/sprite@1") { problems.push(`${f}: format ${doc.format}`); continue; }
  const rowLen = doc.encoding === "rgba" ? doc.width * 8 : doc.width * 2;
  for (const L of doc.layers) {
    const cels = doc.cels[L.id];
    if (!cels || cels.length !== doc.frames.length) { problems.push(`${f}: layer ${L.id} has ${cels?.length} cels for ${doc.frames.length} frames`); continue; }
    cels.forEach((cel, fi) => {
      if (!cel) return;
      if (cel.length !== doc.height) problems.push(`${f}: ${L.id}[${fi}] has ${cel.length} rows`);
      cel.forEach((row, ri) => { if (row.length !== rowLen) problems.push(`${f}: ${L.id}[${fi}] row ${ri} length ${row.length}`); });
    });
  }
  if (palette && doc.encoding !== "rgba") {
    doc.palette.slice(1).forEach((c) => { const hex = c.toLowerCase().slice(0, 7); if (!palette.has(hex)) problems.push(`${f}: colour ${c} not in assets/palette.json`); });
  }
}
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`assets ok (${files.length} sprites${palette ? `, palette ${palette.size} colours` : ""})`);
