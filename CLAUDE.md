# Salt Steel — project rules

## Commands
- `./init.sh` install + dev server + smoke. `npm run dev`, `npm run build`
- `npm run verify` = typecheck + unit + sim tests + asset check + shipgen pathability + no-stub grep + smoke (Playwright). Must exit 0 before any passes:true.
- `npm run bots -- --runs 2000 --policy all` headless balance sims (Node, src/sim only)
- `npm run capture -- --scenario <name>` deterministic Playwright run: PNG frames + video to captures/

## Architecture
- src/sim is pure, deterministic, seeded (one PRNG, no Math.random, no Date). Fixed 60 Hz step with accumulator; render interpolates. Input sampled every sim step.
- Hitstop freezes sim time for involved actors, never input sampling; buffered input fires after.
- Render: 480x270 internal canvas, integer upscale, image-rendering: pixelated, no subpixel camera.
- Dev-only `window.__salt`: getState(), setSeed(), step(n), press(action, frames), loadScenario(id). Stripped from prod build.
- All content is data in src/data (*.ts with types): enemies, modules, modifiers, attacks (frame data).

## Feel: starting values (tune, justify changes in DECISIONS.md)
- Perfect parry: 12 frames (200 ms) before impact. Re-press within 30 frames shrinks window to min 4 frames; resets after successful parry.
- Input buffer for attack/parry: 6-8 frames. Coyote 6 frames. Jump buffer 7 frames.
- Hitstop: light hit 3-4 f, heavy 6-8 f, perfect parry 8-10 f, finisher 12+ f then brief slow-mo. Both actors freeze; cap total.
- Player light attack: startup 5-7 f, active 2-3 f, recovery 10-14 f; parry may cancel recovery after active frames.
- Enemy telegraph: normal windup >= 18 f, heavy >= 30 f; unparryable gets an in-world flash, distinct color.
- Shake: trauma model, offset = max * trauma^2, max 4 px at 480x270, directional kick on hits.
- Hit reaction: target reaches hurt pose within ~4 f.
- Weak hit checklist (in order): hitstop, hit mark, SFX attack, shake/flash, anticipation pose snap and exaggeration.

## Feel rubric (1-5, gate needs >=4 each, with frame/video evidence)
Responsiveness, Readability of threats, Weight of hits, Parry satisfaction, Cause-and-effect clarity of systems, Want-another-run.

## Modifiers (~100, data-driven)
Target mix: 16 chain techniques, 22 chain modifiers, 14 trophy techniques, 34 talismans, 8 cursed, 6 tattoos.
Record: id, name_ru, tags[], rarity, archetype, desc_ru, hooks (onParryPerfect, onFinisher, onShot, onHookPull, onOverboard, onExplosion, onRopeCut, ...), stacking: linear|hyperbolic|none, testScenario.
Chance effects stack hyperbolically: p = 1 - 1/(1 + a*x). 
Each modifier: sim test + `?sandbox=<id>` scene + GIF in docs/mods/. Build synergy graph docs/mods/graph.md.
Anti-dominance: in bot sims no single modifier appears in >35% of winning runs while picked in <20% overall; no archetype win rate > 1.5x median. Investigate by watching runs before nerfing.

## Never
- Commit sakurai skill files (no license). Do not edit/delete feature_list.json entries except `passes`/`obsolete`.
- TODO/FIXME/placeholder/"temp" in src at gate end. Silent catch. Features without sound + animation.
- UI: on-screen control hints, text tutorials, glyphs · — → ✦ or emoji as icons, one-word bombastic titles, second-person intros, stats list on death screen.

## PROGRESS.md template
## Session N (date)
Done: ... | Contract for next feature: ... | Self-check answers: ... | Open risks: ... | Next: ...