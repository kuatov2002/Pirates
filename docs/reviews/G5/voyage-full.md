# G5 · g5.bot-run: review of `voyage-full` (seed 3, skilled, sturdy)

Reviewer: feel-critic (read-only), 2026-12-06. Recording: `npm run capture -- --scenario voyage-full`, one frame in 15.

**Verdict: PASS.** The voyage runs from start to finish with no flow error: 3 seas, 20 ships, 3 quays, 2 strongrooms, the won state, then the hub at shot 2879. No softlocks, no endless fights, no menu that fails to advance. Two major defects remain (the victory ending is effectively invisible; slung crates fall through solid decks). Neither blocks the flow.

## How it was checked
- frames.txt: 20 drops back to a small tick, one per ship. Chart and quay stretches are 4 to 12 shots. No world tick repeats more than 12 shots.
- All 4200 PNGs hashed: no two consecutive frames are identical.
- The same flow code and bot replayed headless in Node with every phase change logged: it matches the recording (flagship 1 lives 4138 world ticks in both).
- About 150 PNGs sampled around every ship change, inside the long fights and in every flooded hold.

## Voyage map (shots)
| Sea | Ships (first shot) | Quay | Flagship | Strongroom |
|---|---|---|---|---|
| 1 | 0005, 0085 (storm), 0194, 0391, 0555 | 0781–0782 | 0788–1064 (4035 f, ship sinking and tilting) | t=15950, 2 frames |
| 2 | 1069, 1193, 1329 (storm), 1433, 1641 | inside 1858–1869 | 1870–1915 (519 f) | t=28660, 2 frames |
| 3 | 1916, 2022, 2108 (fireship), 2169, 2282, 2478, 2573 (storm) | inside 2730–2741 | 2742–2878 (1961 f) | none |
| End | won at t=43180, home at t=43182 | | | hub 2879– |

## What works
- Leaving a flooded hold (D092): 1008–1014 the hero swims up in flagship 1's flooded hold, leaps out and climbs to the admiral on the tilted poop deck (1020–1060).
- Fights in flooded holds (0380–0385, 0900–1010, 2445–2470, 2546–2568, 2640–2729) all end; none traps him.
- No foe out of reach anywhere: the longest stretch without damage is 512 f (a parry exchange with the admiral).
- Chart, quay and strongroom all advance.
- Ship variety renders cleanly (fireship, ghost hull, storm rain, a sinking flagship's tilted waterline). No missing sprites, no broken water, nothing drawn off the ship.

## Issues
1. **major: the victory ending lasts 2 frames.** Shots 2873–2879 go from the last finisher straight to the home ship. `stepFlow` set `fl.pause` only on death, so the first light/jump press after the win sends the player home; a human mashing attack after the last kill skips the ending too. Coming home also played the restart sound.
2. **major: slung crates fall through solid decks.** Shots 1343–1347: the crate's shadow sits at the hull bottom, the crate is drawn inside the planking and vanishes. `stepCargo` dropped crates to `level.floorY`; the warning was painted there; the crush checked x only.
3. minor: the strongroom never appears in the recording (open 2 frames, shot every 15).
4. minor: frames.txt logs the last world on chart/quay screens, so they read like stalls.
5. minor: 31% of the clip is hub sparring after the voyage.

Also noted (not flow): sturdy mode hides that the bot gets swarmed (shots 594–629, about 6 hits in 497 f); flagship durations are out of order (sea 2: 519 f, sea 1: 4035 f, sea 3: 1961 f).

## Resolution (lead, D093)
Issues 1–5 fixed; see docs/DECISIONS.md D093. The swarming and flagship order go to the survivability contract in PROGRESS.
