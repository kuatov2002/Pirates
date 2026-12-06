# G7 / g7.boss2: the Skerries flagship, critic review (pass 1)

Reviewer: feel-critic (read-only), 2026-12-06. Saved by the lead (the critic has no write tool).

Sources: captures/boss2 (600 shots, stride 6, expert bot, seed 9), and four frame-exact replays the critic drove through `window.__salt` with a scratch Playwright script:
- r1: boss2:9 with the expert bot, 3700 frames, every frame logged;
- r2: duel:abbot with vault, censer and jab forced against an idle hero;
- r3: the same with the hero turning and parrying;
- r4: boss2:9 with the crew removed at frame 1 and an idle hero who cannot die, to see which blows the abbot picks.

**Verdict: FAIL.** Every phase works in the sim, but:
- phase 1 asks nothing of the player on screen;
- phase 2 is three ordinary fog-shades;
- phase 3 lasts 6.5 seconds, and the abbot only ever jabs.

## Rubric
| Item | Score | Evidence |
|---|---|---|
| Responsiveness | 4 | Turning to the vault and parrying works the first time: left at t40, parry at t47, deflect at t53 (r3). Only 7 frames between landing and impact. |
| Readability of threats | 2 | A crate covers the bell's mouth during the tell (0015–0024). The rotated bell is drawn full of holes. The wave looks like a phone signal icon, runs through the aft wall, and is identical to the monks' wave. The drowned appear mid-deck. |
| Weight of hits | 3 | The crash is good. The toll's 0.25 trauma shake rounds to 0 px. The vault hit is good. The captain falls to one ordinary deathblow (0549–0555). |
| Parry satisfaction | 3 | The vault parry is fair. The censer's re-press shrink punishes three presses in a row. No trophy read appears in the gate run. |
| Cause-and-effect clarity | 2 | Tolls fell at 140/360/580, then none until 1632: the ringers left their posts. Nothing on screen links a ringer to the bell, and the rings come from the deck, not from the bell. |
| Want-another-run | 2 | Phase 3 lasts 392 frames: 3 jabs, then he dies at 110 HP to one finisher. |

## Findings
**Blocker**
1. The abbot dies to one deathblow at 110/150 HP, 392 f after he wakes, having used only the jab. The vault came up 2 times in 21 blows (r4).
   - Fix: give captains two deathblow marks.
   - His first blows after waking should be the vault, then the censer.
   - The gate capture should read both trophies.
2. Phase 1 does not hold the player. There were 3 tolls, then 1050 f of silence while the ringers walked off their posts, and the hero spent more than 80% of the phase in the hold.
   - Fix: ringers that never leave the rope, or an unmanned rope that still tolls.
   - The great toll should also send a wave along every deck level.

**Major**
3. The wave runs through solid walls: `combat.ts:385` uses `groundBelow`, which ignores solids above.
4. The slung crate on the yard covers the bell, because yards are drawn after the bell.
5. The rotated bell is drawn full of holes: each source pixel is rotated forward, leaving gaps.
6. The strike is hard to see. The rings are emitted at the deck and drawn 1 px thin, and the shake is 0 px.
   - Fix: emit the rings at the bell's mouth, 2 px thick, gold.
   - Flash the bell white for 2 frames.
   - Use a shake of at least 0.45.
7. The great bell's wave is the same sprite as the monks' hand-bell wave.
8. The wave sprite (four rising cyan bars) reads as a UI icon, not a ringing in the planks.
9. The drowned do not come over a rail.
   - When the hero is below decks, they appear on the deck above him, not behind him.
   - Phase 2 adds nothing the shades' own kit does not already do.
10. When the vault is refused, the abbot floats 16 px up in the airborne pose with the staff through the deck for about 30 f.
11. The vault pose is a pogo stick: the staff flies with him instead of staying planted.
12. The abbot reads as a steel knight. He is in steel colours, only 4 px taller than his crew, and carries a mook's health bar.

**Minor**
13. The bell's tell reuses the hull `groan`.
14. The censer windup is one still frame for 26 f, and its passes flip between front and back with nothing in between.
15. The telegraph glint stays where the abbot took off.
16. A comment claims an incense drift that nothing draws.
17. frames.txt logs only the events of the shot's own frame, so events between shots are lost.
18. Several tests check constants or pin the hero in place.
   - Missing tests: a wave meeting a bulkhead, the ringers staying at the rope, and the captain surviving one deathblow.
19. The rope reaches only one post and ends in mid-air.
20. `rise()` gives up when none of its three candidate spots has footing, which could stall phase 2.

## Good
- The bell's timing is honest: the swing comes exactly 50 f before each toll.
- Once the yard is down, the bell is the clearest object on screen.
- The bell's crash makes a good transition, and the bell lying on the deck afterwards is a good landmark.
- The vault turn-and-parry is fair.
- The abbot waiting aft and waking to a toll is a good way to announce phase 3.

## Resolution (lead)
Fixed in D098 (pass 1), D099 (pass 2), D100 (pass 3) and D101 (pass 4's minors). The boss passed at pass 4.

---

# Pass 2 (feel-critic, 2026-12-06): FAIL

The critic used frame-exact replays of seed 11 (q1: every frame, 4560 f) and swept 20 headless runs (expert bot on seeds 1–9 and 11, skilled bot on 10 seeds, wounds undone).

## Rubric
| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability of threats | 3 |
| Weight of hits | 4 |
| Parry satisfaction | 4 |
| Cause-and-effect clarity | 2 |
| Want-another-run | 3 |

## Pass-1 findings, status
- Fixed: 3, 4, 5, 6, 7, 12, 13, 14, 16, 17, 19, 20.
- Mostly or partly fixed: 8 (the hold's wave also starts on crate tops), 10, 11 (the staff is a 1 px line that looks like rigging), 1, 18.
- Not fixed: 2 and 9, both worse than in pass 1; 15 (the glint stays at head height).

## New findings
- **N1 (blocker): the ringers leave the rope and the bell goes silent.**
  - Knocked off their posts, they fall into the hold through a hatch, and the walk back to the post is horizontal only, so they never return.
  - In 13 of 20 runs phase 1 has a single toll; the ringers stood at their posts ≤20% of the time in 14 of 20.
- **N2: the drowned rise through the middle of the deck out of the hold,** with a sea geyser inside the dry hull.
- **N3: the vault's tell lies.**
  - The leap is decided at frame 8, after the glint. When it fails, the attack becomes a jab: real leaps in 9 of 20 fights, a vault as the first blow on waking in 5 of 20.
  - The jab is started as `chained` and books no impact of its own, while the vault's booking stays.
- **N4: the second life is a footnote.**
  - A plain 40 f hurt, and 60% is a floor: health does not change if it was higher.
  - Dead 276 f after the mark, with 1–2 blows.
  - Fix: a full heal shown on the bar, a get-up under armour, then the censer under armour; target at least 8 s and at least 3 blows.
- **N5: nobody is shown pulling the rope.**
- **N6: the vault's plant point is not visible.** The glint should go on the planks, and the staff should be 2 px wood2 with a wood4 edge.
- **N7: phase 2 is the wound spike.** Skilled bot on seed 3: 0 / 21 / 0 wounds by phase. If that holds after N2, take the teleport away from the drowned.
- **N8: expert seed 4 sits in the hold under the hatch for 3 minutes**, struck back each time he jumps for the lip (mostly bot pathing).
- N9: the abbot still shows a mook bar over his head under the captain bar.
- N10: the mark's sound is guardbreak plus a toll; it should be its own.
- N11: during the censer windup the bodies overlap by about 10 px.

## Good
- The bell itself: solid, a 2-frame white flash, a 2 px gold ring from its mouth.
- The captain bar.
- The abbot's palette.
- The three-beat censer windup.
- The vault's tuck and its turn on landing.

---

# Pass 3 (feel-critic, 2026-12-06): FAIL

## Rubric
| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability of threats | 3 |
| Weight of hits | 4 |
| Parry satisfaction | 4 |
| Cause-and-effect clarity | 4 |
| Want-another-run | 3 |

## Status of earlier findings
- Fixed: 2, 8, 15, N1, N2, N3, N7, N8, N9, N10, N11.
- Partly fixed: 9 (the splash is off camera), 11, 18 (the wake test pins the hero in place), N4, N5, N6.

## New findings
- **B1:** the hauling pose is the monk's hand-bell toll, raised over his head, and both ringers do it in step.
- **M1:** corpses are drawn over the living. A dead drowned man covers the abbot's knockdown after the mark.
- **M2:** the captain's script gives way to a jab or a guard whenever its blow is not possible at that moment. The armour runs on a timer and is over before the scripted blows arrive.
- **M3:** a plain hit cuts out the vault and the censer in their windup.
- **M4:** the staff is drawn as a dashed line, and for one frame a second staff shows in his hands.
- **M5:** the drowned's splash happens off camera.
- **M6:** phase 1 runs up to 64 s, and the captain's phase is the shortest.

## Good
- The ringers stay at the rope 100% of the time.
- The refilling bar and the two pips after the mark.
- The vault's tell no longer lies.

---

# Pass 4 (feel-critic, 2026-12-06): PASS

## Rubric
| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability of threats | 4 |
| Weight of hits | 4 |
| Parry satisfaction | 4 |
| Cause-and-effect clarity | 4 |
| Want-another-run | 4 |

## Earlier findings
- Fixed: B1/N5 (one ringer hauls, with no hand-bell), M1 (the dead under the living), M2 (the script waits, then drops the blow), M3 (armour on the censer and the vault).
- Partly fixed (minor):
  - M4: the staff on the rise is a thin light line.
  - M5: the splash is small, and the drowned man comes up at the frame's edge.
  - M6: the expert bot loops in phase 1 on seeds 2 and 6.
  - N4: three blows in the second life only for the skilled bot.

## New, minor
- m1: the captain's body is covered by the hero at his death.
- m2: the lone drowned man's splash.
- m3: the staff should be 2 px in the sprite's colours.
- m4: in the down pull the rope misses the hauler's hands.
- m5: a 2 s pause while the scripted vault waits.
- m6: the expert bot's loop.
- The waiting test checks only the end state.

## Resolution (lead, D101)
m1, m2, m3, m5 and the test gap are fixed before marking.
- m4 (the rope's end in the down pull) and m6 (the bot loop) are left for g7.expert-bot and the art pass.
