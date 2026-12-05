---
name: sprite-from-reference
description: "Use when the user attaches an image or photo and wants it turned into a pixel sprite: reduce to a small size and palette, clean up by hand, write a cosprite .sprite.json."
---

# Sprite from a reference image

Turn an attached image (the prompt lists its absolute path) into a clean pixel sprite.

Sprites are `*.sprite.json` files in the `cosprite/sprite@1` format described in
AGENTS.md: indexed palette (index `00` is always transparent), layers × frames of cels, one row
string per pixel row (`width * 2` hex chars), animation `tags` and per-frame `duration` in ms.

## Steps
1. **Look** at the image with your Read tool. Describe the subject, its key shapes and colours in a
   sentence before drawing, and decide what to keep: the silhouette and 2–3 defining details.
2. **Pick a target size** (16, 24, 32 or 48 px tall) and a palette of 6–16 colours sampled from
   the image, then nudged to clean ramps.
3. **Downscale** with Python (PIL, nearest or box filter) to the target size, quantise to the
   palette, and save to `.studio/tmp/ref-small.png`. Treat this as a rough draft only.
4. **Clean up by hand:** redraw the outline as clean 1px lines, remove orphan pixels, fix the
   face/eyes (usually 1–2px each), and make sure the silhouette reads at 1x.
5. Convert with `node "C:\Users\chann\Pirates\tools\cosprite\bin\sprite.mjs" from-png <png> <out.sprite.json>` or write the JSON directly.
   Remove the background (transparent index 00); use `--key "#rrggbb"` for a flat background.
6. If the user wants it animated, follow the animation-cycle skill afterwards.

## Check your work
1. Write the file (JSON directly, or draw a PNG with Python and convert it with `from-png`).
2. `node "C:\Users\chann\Pirates\tools\cosprite\bin\sprite.mjs" info <file>` to validate size, layers, frames and colours.
3. `node "C:\Users\chann\Pirates\tools\cosprite\bin\sprite.mjs" render <file> .studio/tmp/check.png --scale 8 --sheet` and look at the PNG with
   your Read tool. Fix anything that reads badly before you finish.
The editor shows every save live, so the user is watching. Prefer one clean write over many.
