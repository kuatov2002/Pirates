---
name: pixel-sprite
description: "Use when drawing a new pixel-art sprite or redrawing one: limited palette, clean 1px outlines, a readable silhouette at 1x, written as a cosprite .sprite.json."
---

# Pixel sprite

Draw a single sprite (one or more frames) that reads well at 1x in a game.

Sprites are `*.sprite.json` files in the `cosprite/sprite@1` format described in
AGENTS.md: indexed palette (index `00` is always transparent), layers × frames of cels, one row
string per pixel row (`width * 2` hex chars), animation `tags` and per-frame `duration` in ms.

## Rules of thumb
- **Palette first.** Pick 4–12 colours before drawing: an outline colour, then 2–3 ramp steps per
  material (shadow, base, light). Shift hue along a ramp (cooler shadows, warmer lights) rather than
  only darkening. Reuse the workspace palette (e.g. the PICO/Sweetie-style colours in existing
  sprites) when the user wants things to match.
- **Silhouette.** Block in the shape with one flat colour first. If it is not recognisable as a
  solid blob, fix the shape before shading.
- **Outlines.** 1px, darkest colour, no doubled pixels on curves (keep lines "pixel perfect":
  steps of 1-2-3, never jaggy L-corners). Inner lines can use a dark ramp colour instead of black.
- **Light** from the top-left by default. One highlight cluster, one shadow side.
- **No noise.** Avoid single stray pixels and pillow shading (shading that follows the outline
  all round). No anti-aliasing unless asked.
- **Size.** Common sizes: 16×16, 24×24, 32×32, 48×48. Leave a 1px margin and set `pivot` to the
  feet (bottom centre) for characters.
- Name layers meaningfully (`body`, `outline`, `shadow`) when you use more than one.

## Check your work
1. Write the file (JSON directly, or draw a PNG with Python and convert it with `from-png`).
2. `node "C:\Users\chann\Pirates\tools\cosprite\bin\sprite.mjs" info <file>` to validate size, layers, frames and colours.
3. `node "C:\Users\chann\Pirates\tools\cosprite\bin\sprite.mjs" render <file> .studio/tmp/check.png --scale 8 --sheet` and look at the PNG with
   your Read tool. Fix anything that reads badly before you finish.
The editor shows every save live, so the user is watching. Prefer one clean write over many.
