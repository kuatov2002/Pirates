---
name: tileset
description: "Use when making tiles or a tileset: seamless 16x16 or 32x32 pixel tiles (grass, stone, water, walls) that wrap on every edge, as cosprite sprites."
---

# Tileset

Make tiles that repeat without visible seams.

Sprites are `*.sprite.json` files in the `cosprite/sprite@1` format described in
AGENTS.md: indexed palette (index `00` is always transparent), layers × frames of cels, one row
string per pixel row (`width * 2` hex chars), animation `tags` and per-frame `duration` in ms.

## Seamless tiles
- **Size:** 16×16 or 32×32 per tile. Set `pivot` to `{ "x": 0, "y": 0 }`.
- **Wrap every edge.** Whatever leaves the right edge must continue on the left; same for top and
  bottom. Check by rendering a 3×3 repeat (draw it with Python into `.studio/tmp/`) and looking at
  it, or mentally offset the tile by half its size.
- **Avoid a grid look.** Break up the tile with 2–3 detail clusters of different sizes, not evenly
  spaced dots. Keep contrast low inside the tile; save strong contrast for edges and tops.
- **Ramps.** 3–4 colours per material. Ground tiles: darker at the bottom, lighter "lip" on top.
- **Variants.** For larger areas make 2–4 variants of the base tile, plus edges/corners if asked
  (top edge, inner and outer corners). Put each tile in its own sprite under `tiles/`, or one tile
  per frame in a single sprite with a tag per family.
- Match existing tiles in `tiles/` (look at grass and stone) for palette and scale.

## Check your work
1. Write the file (JSON directly, or draw a PNG with Python and convert it with `from-png`).
2. `node "C:\Users\chann\Pirates\tools\cosprite\bin\sprite.mjs" info <file>` to validate size, layers, frames and colours.
3. `node "C:\Users\chann\Pirates\tools\cosprite\bin\sprite.mjs" render <file> .studio/tmp/check.png --scale 8 --sheet` and look at the PNG with
   your Read tool. Fix anything that reads badly before you finish.
The editor shows every save live, so the user is watching. Prefer one clean write over many.
