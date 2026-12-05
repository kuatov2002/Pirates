---
name: animation-cycle
description: "Use when animating a sprite: idle, walk, run or attack cycles with key poses, tags and per-frame timing in a cosprite .sprite.json."
---

# Animation cycle

Build or extend an animation inside a sprite: frames, per-frame timing and tags.

Sprites are `*.sprite.json` files in the `cosprite/sprite@1` format described in
AGENTS.md: indexed palette (index `00` is always transparent), layers × frames of cels, one row
string per pixel row (`width * 2` hex chars), animation `tags` and per-frame `duration` in ms.

## Cycles that read well
| Cycle  | Frames | Timing (ms) | Notes |
|--------|--------|-------------|-------|
| idle   | 2–4    | 150–250     | breathing: body moves 1px down/up, head lags a frame |
| walk   | 4–8    | 90–120      | contact, down, passing, up; arms swing opposite to legs |
| run    | 6–8    | 70–90       | lean forward, longer stride, both feet off the ground once |
| attack | 3–6    | anticipation 120, strike 50–70, hold 120, recover 100 | big pose changes, smear frame on the strike |
| hit    | 2–3    | 60–100      | flash or squash, knock back 1–2px |

- **Keys first.** Draw the extreme poses, then the in-betweens.
- **Loop cleanly.** The last frame must lead into the first; never duplicate frame 1 at the end.
- **Squash and stretch** by 1px is plenty at small sizes. Keep total volume roughly constant.
- **Keep the pivot fixed** (feet on the same row) unless the character jumps.
- **Tags.** Add one tag per cycle: `{ "name": "walk", "from": 0, "to": 5, "direction": "forward" }`.
  Use `"pingpong"` for breathing idles. Several cycles can live in one sprite on different frames.
- Copy the previous frame's cel and change only what moves; it keeps the character on-model.

## Check your work
1. Write the file (JSON directly, or draw a PNG with Python and convert it with `from-png`).
2. `node "C:\Users\chann\Pirates\tools\cosprite\bin\sprite.mjs" info <file>` to validate size, layers, frames and colours.
3. `node "C:\Users\chann\Pirates\tools\cosprite\bin\sprite.mjs" render <file> .studio/tmp/check.png --scale 8 --sheet` and look at the PNG with
   your Read tool. Fix anything that reads badly before you finish.
The editor shows every save live, so the user is watching. Prefer one clean write over many.
Render the strip with `--sheet` to see every frame side by side.
