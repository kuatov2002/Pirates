# G7 / g7.boss-phases-teach: does each boss phase teach its own lesson?

## Pass 1 (feel-critic, 2026-12-06): FAIL
Six of nine phases teach their lesson. Saved by the lead.

| Phase | Lesson | Result |
|---|---|---|
| B1 Baltic: the mortar | "The red bracket is where the shell lands: step off it. It blows up its own gunners too." | PASS (M3: the first shots come from off screen; nobody is seen serving the mortar) |
| B2 Baltic: blast and slope | intended "fight the slope", in fact "two more men" | FAIL: the blast is not drawn; nothing new (the Strait's phase 2 teaches the same, better) |
| B3 Baltic: the admiral | "back out of the anchor, parry the squall pass by pass, he gets up once" | PASS (M2: the draw beat is lost behind a comment) |
| S1 Skerries: the bell | "the bell swings back, then the wave: jump it; kill the ringers and it falls" | FAIL: on the current build the renderer crashes (`sprite has no tag haul`) |
| S2 Skerries: the drowned | "they come up behind me: turn around" | PASS |
| S3 Skerries: the abbot | "he vaults over me: turn and parry; the censer pass by pass" | PASS |
| T1 Strait: the battery | "barrel level: jump; barrel up: stay down" | PASS |
| T2 Strait: the loose gun | "the gun rolls with the heave: jump it" | PASS (m3: grey on grey) |
| T3 Strait: the commodore | "don't strike into the steel; parry the answer; when the blade is up, jump the arc" | PASS |

Rubric: Responsiveness 4, Readability of threats 3, Weight of hits 4, Parry satisfaction 4, Cause-and-effect clarity 2, Want-another-run 3.

Findings:
- **B1:** D105 marked the waiting captain with `rope`, so the hauling pose picked the abbot, whose sprite has no `haul` animation.
  - Fix: pick only from the ringers.
  - Add a check through the renderer (the sim tests cannot see it).
- **B2:** the Baltic powder blast draws nothing.
- **M1:** Baltic phase 2 needs a lesson of its own.
  - Either the sea takes the low end (high ground);
  - or the slope becomes a weapon (shove them downhill).
- **M2:** the admiral's `drawBeat` sits behind a `//` comment.
- **M3:** the mortar fires from off screen.
  - Show it with a camera look on the first shot.
  - Give it a muzzle flash that can be seen.
  - Show it being served.
- **Minor:**
  - m1: the first shell can hole the hold before the blast does.
  - m2: the three first phases share one shape.
  - m3: the loose gun needs an outline and dust.
  - m4: the admiral waits on a plank that looks like a floating shelf.
  - m5: re-record all three fights.

## Pass 2 (feel-critic, 2026-12-06): PASS
All nine phases teach their lesson. Both blockers are fixed: the Skerries renderer no longer crashes, and the Baltic blast is drawn.

The Baltic's second phase now has its own lesson, "the sea takes the low end: fight from the high side". In the water the wound rate is about twice that on dry deck.

| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability of threats | 4 |
| Weight of hits | 4 |
| Parry satisfaction | 4 |
| Cause-and-effect clarity | 4 |
| Want-another-run | 3 (all three first phases have one shape: kill the crew serving a hazard; this item is outside the feature) |

Effects are drawn where they happen along the whole length of all three ships, and do not drift with the camera. The render check is clean.

Findings:
- **M1:** a deckhand hacks at an iron yard pin 22 times over a minute (seed 10), which stalls phase 2.
- **M2:** the deck sea bites late (about 3 s to wading, 12 s to swimming), and the crew come up inside the flooded stretch.
- **M3:** the blast leaves no hole in the planks, and a mortar shell holes the hold before the blast does.
- Minor:
  - m1: the toll wave dies at the hatch;
  - m2: a shell's bracket can sit on a yard;
  - m3: the linstocks read as pikes;
  - m4: the admiral's plank;
  - m5: flooded holds are a 1 px line with no tint;
  - m6: the recording runs on after the win.

## Resolution (lead, D107)
- Fixed: M1, M2, M3 (the shells no longer hole the hold before the blast), m5 and m6.
- Left for G8–G10: m1–m4.
