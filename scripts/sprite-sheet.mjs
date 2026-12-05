// Grid contact sheet of a cosprite sprite for review: one row per tag, frames left to right, over a mid-tone deck colour.
//   node scripts/sprite-sheet.mjs <file.sprite.json> <out.png> [--scale N] [--tags a,b] [--bg #rrggbb] [--silhouette]
import { readFileSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";

const [file, out, ...rest] = process.argv.slice(2);
const flag = (k, d) => { const i = rest.indexOf(`--${k}`); return i < 0 ? d : rest[i + 1] ?? true; };
const scale = Number(flag("scale", 3)), only = flag("tags", "") ? String(flag("tags")).split(",") : null;
const sil = rest.includes("--silhouette");
const doc = JSON.parse(readFileSync(file, "utf8"));
const bg = String(flag("bg", sil ? "#eef0f4" : "#8c5c34")).replace("#", "");
const rgba = (h) => [0, 2, 4, 6].map((i) => parseInt((h.replace("#", "") + "ff").slice(i, i + 2), 16));
const pal = doc.palette.map(rgba);
const tags = doc.tags.filter((t) => !only || only.includes(t.name));
const cols = Math.max(...tags.map((t) => t.to - t.from + 1)), gap = 2;
const cw = doc.width + gap, ch = doc.height + gap;
const png = new PNG({ width: cols * cw * scale, height: tags.length * ch * scale });
const B = rgba(bg);
for (let i = 0; i < png.data.length; i += 4) png.data.set(B, i);
tags.forEach((t, row) => {
  for (let f = t.from; f <= t.to; f++) {
    const ox = (f - t.from) * cw, oy = row * ch;
    for (const L of doc.layers) {
      const cel = doc.cels[L.id][f];
      if (!cel) continue;
      cel.forEach((r, y) => {
        for (let x = 0; x < doc.width; x++) {
          const v = parseInt(r.slice(x * 2, x * 2 + 2), 16);
          if (!v) continue;
          const c = sil ? [20, 15, 28, 255] : pal[v];
          for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) {
            const px = ((oy + y) * scale + sy) * png.width + (ox + x) * scale + sx;
            png.data.set(c, px * 4);
          }
        }
      });
    }
  }
});
writeFileSync(out, PNG.sync.write(png));
console.log(`wrote ${out} (${tags.map((t) => t.name).join(", ")})`);
