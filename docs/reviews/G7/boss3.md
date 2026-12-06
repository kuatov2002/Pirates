# G7 / g7.boss3: the Strait flagship, critic review

## Pass 1 (feel-critic, 2026-12-06): FAIL
Saved by the lead (the critic has no write tool).

Sources:
- captures/boss3, seed 7;
- r5: a frame-exact replay of seed 7 with the expert bot, 3700 f;
- r6: a duel against a duelist using the hero's new trophies;
- headless sweeps: the expert bot on 12 seeds, the skilled bot on 10.

| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability of threats | 3 |
| Weight of hits | 4 |
| Parry satisfaction | 4 |
| Cause-and-effect clarity | 3 |
| Want-another-run | 4 |

Findings, in the critic's rank order:
1. **Blocker: the stance cannot be read.**
   - Its blade and gleam are drawn under the hero at duel spacing, along the line of a thrust.
   - The 18 f raise and the active stance look the same, so the tell lies about the window: a blow at t16 lands in full.
   - Fix: redraw the blade across his own chest; put the gleam and a steel rim on him while the stance holds; have him step back on starting it; add a test of the windows.
2. **Major: in phase 1 the gun is hidden in a knot of bodies.**
   - The gun has no tell of its own: only the gunner's pose shows high or low.
   - The beat waits while the gunners fight, so some runs see 2 shots in all.
3. **Major: powder explodes under water.**
   - Storm lightning lights barrels in a flooded hold (`storm.ts:24`: within 90 px of the mast in x, no limit in y).
4. **Major: the commodore is never seen before his phase.** He wakes off camera, and the captain bar shows over an empty frame.
5. **Major: the rod's arc borrows the bell's `toll` sound and is thin.** Ambient storm strikes sound and look like the rod's bolt.
6. Minor: the marines climb out through solid planks beside the hatch, not up through it.
7. Minor: `gunTurn` plays `hookAttach`.
8. Minor: D102 claims both trophies are read in 8 of 8 runs; the critic measured 6 of 8 (the stance was not read on seeds 4 and 8).
9. Minor: the tests use the marine count as a distance tolerance; the hero's rod test asserts something that is always true; nothing tests the stance's windows.
10. Minor: the recording stops before his death.
11. Minor: after the win, a storm yard fell on the hero.

Good:
- The rod's tell.
- The commodore's silhouette.
- The gun going over the side in view.
- The loose gun matters: it crushed foes in every run.
- The hero's rod.
- The second life.

---

## Pass 2 (feel-critic, 2026-12-06): PASS
| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability of threats | 4 |
| Weight of hits | 4 |
| Parry satisfaction | 4 |
| Cause-and-effect clarity | 4 |
| Want-another-run | 4 |

Pass-1 findings:
- Fixed: 1, 3, 4, 6, 7, 10, 11.
- Partly fixed:
  - 2: the gun's own tell is small;
  - 5: storm strikes look and sound like the rod's, and come during the duel;
  - 9: the window test never checks an early blow.
- Not fixed: 8 (the read count), see N1.

New:
- **N1 (major):** the rod "read" is granted to a hero the rod struck.
  - The read checks that his health is the same before and after, and the recording's undone wounds pass that check.
  - Real count with real wounds, expert bot, 12 seeds: both trophies in 6, the rod in 7, the stance in 11.
- **N2:** the stance sounds a swing (`strike` at the end of its windup) with nothing swinging.
- N3: the steel rim is lost under the gold one.
- N4: a blow early in the windup both rings and wounds.
- N5: the high and low lays sound the same.
- N6: the marines climb in their attack pose and in step.

## Resolution (lead, D104)
Before marking:
- N1: the read is kept by a "struck by it" flag, the recording keeps real wounds, and the count is corrected.
- N2, N3, N4, N5, the early blow in the window test, and the storm kept off the duel with a distant voice of its own.
- N6: the second marine starts climbing a moment later.
