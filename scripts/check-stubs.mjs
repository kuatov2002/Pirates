// Fails if src contains stub markers. Mirrors the CLAUDE.md "Never" list.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const BAD = /\b(TODO|FIXME|XXX|HACK)\b|placeholder|\btemp\b|временн|заглушк/i;
const hits = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : scan(p); } };
const scan = (p) => readFileSync(p, "utf8").split("\n").forEach((l, i) => { if (BAD.test(l)) hits.push(`${p}:${i + 1}: ${l.trim()}`); });
walk("src");
if (hits.length) { console.error(`stub markers in src:\n${hits.join("\n")}`); process.exit(1); }
console.log("no-stub ok");
