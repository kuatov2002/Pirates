# Performance (g9.perf)

Scene: storm:warship:5 (a man-of-war in a gale, rain, her crew fought by the expert bot), 40 particle effects kept live in view for 5 s. Headless Chromium at its display vsync, 2026-12-06.

| measure | value |
|---|---|
| frames | 296 |
| mean | 60.0 fps |
| 95th percentile frame | 17.8 ms |
| worst frame | 30.9 ms |
| fewest live effects | 40 |
| sim steps | 305 (61.0 Hz) |

Chrome performance trace: captures/perf/trace.json (not committed: open it in Chrome's Performance panel).

PASS: mean >= 59 fps, 95th percentile <= 20 ms, 40 effects live throughout.
