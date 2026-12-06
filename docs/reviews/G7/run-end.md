# G7 / g7.run-end: the end of a won voyage

## Pass 1 (feel-critic, 2026-12-06): FAIL
Saved by the lead.

Good:
- No words, no tally.
- Each bell rings on the same frame as its emblem's flash.
- The emblems read at 3x.
- The sea turns gold with the dawn.
- A 40-frame pause before the first bell.

| Item | Score |
|---|---|
| Responsiveness | 3 |
| Readability | 3 |
| Weight of the reward beats | 3 |
| Cause-and-effect clarity | 3 |
| Want-another-run | 2 |

Findings:
1. **Blocker:** the ship stops mid-sea (x 236; the headland is at 420), and its pennant comes to rest over the blows' frames.
2. **Major:** the press opens before the ship is properly on screen, so it skips the homecoming. The test checks what the code does, not what the design asks.
3. **Major:** a winner carrying no blows still hears the clink.
4. **Major:** the win unlocks nothing in the journal, so the ending points nowhere.
5. **Major:** his blows come across as lesser than the captains' (smaller, with the provisions sound).
6. Minor: the dawn reads as moonrise.
7. Minor: three pixel sizes on one screen.
8. Minor: the three bells are one and the same.
9. Minor: a hard cut from the commodore's death to the dusk.

---

## Pass 2 (feel-critic, 2026-12-06): FAIL

Sources: captures/voyage-end (300 frames, stride 2), voyageend.ts, runflow.ts, journal.ts, tests/run-end.test.ts, sfx.ts, storm.ts, battery.ts.

| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability | 4 |
| Weight of reward beats | 3 |
| Cause-and-effect clarity | 3 |
| Want-another-run | 3 |

Pass-1 status:
- Fixed: 1 (the ship comes home), 2 (a press can't skip her arrival), 5 (his blows the same size), 6 (a sunrise, not a moon).
- Partly fixed: 3 (the stores clink still opens the win), 4 and 7 (the unlock is 1x and only «Штопор»), 8 (the commodore's voice is wrong), 9 (the fight cuts to black).

New:
- **A1 (major):** the commodore's cue is the storm's `farStrike`, which the code says is never his. His voice is `lightning`.
- **A2 (major):** "taken" rings and the icons show 24 frames before the glint from the captain's emblem reaches the frame; nothing marks its landing.
- **A3 (major):** the quay unlock is 1x, shows for 20 frames before the press opens, is silent, is hard-coded to «Штопор», and is neither tested nor filmed.
- **A4 (minor):** 4.5 s of silence while she sails in; the sail melts into the sun; the horizon band reads olive.

## Resolution (lead, D110)
All of A1–A4 and pass-1 items 3, 7 and 9 are addressed. New capture `voyage-end-unlock`.

---

## Pass 3 (feel-critic, 2026-12-06): FAIL

Sources: both captures, and the critic's own Playwright run of a real last flagship (seed 3, node 15) to check the fade.

| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability | 4 |
| Weight of reward beats | 3 |
| Cause-and-effect clarity | 3 |
| Want-another-run | 4 |

Pass-2 status: A1, A2 (for captains' blows), A3 (as asked), the sail against the sun, the olive band, the stores clink, the 1x unlock and the fade out of the last fight (checked in a real run) are fixed. The silence while she sails in is partly fixed.

New:
- **M1 (major):** every beat fades in from alpha 0, so its sound rings on an empty or faint frame (captains, a common blow, the unlocks).
- **M2 (major):** the unlock's sound is the tattooist's needle, the weakest sound in the scene.
- **M3 (major):** the unlocks come from nowhere and wear the carried blows' gold rim; the corkscrew reads as a third carried blow.
- m1: the commodore's lightning is loud and has no picture. m2: the corkscrew's twist is lost on navy, and the icon is not centred. m3: 4 s of silence during the sail-in. m4: the last fight's fade eats the trophy-offer window. m5: no test checks the picture on the sound frame. m6: the dawn reads as a banner, the light's answer is a grey bar, the ship is plain.

## Resolution (lead, D112)
M1, M2, M3, m1, m2, m4, m5, and from m6 the dawn and the light's answer are fixed. m3 (the sail-in) and the ship's art are left: see D112.

---

## Pass 4 (feel-critic, 2026-12-06): PASS, on condition that `voyage-end` is refilmed

The critic worked from captures, code and tests only (the browser was in use by another review).

| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability | 4 |
| Weight of reward beats | 4 |
| Cause-and-effect clarity | 4 |
| Want-another-run | 4 |

Pass-3 status: M1, M2, M3, m2, m4 and m5 are fixed. m1 is partly fixed (the bolt is a 1 px dashed thread). m3 (silence during the sail-in) is deferred to the G8 music. m6 is partly fixed (dawn stripes; the ship is for the art pass).

New:
- **N1 (major):** `captures/voyage-end` was filmed 24 s before the last change to voyageend.ts, so it shows a dawn the build no longer draws. Refilm before marking.
- m1: the bolt should be a 2 px core in a 1 px edge, jagging, held 5 frames.
- m2: the dawn still reads as a striped banner.
- m3: the lantern's glint crosses the carried censer, as if the censer opened it.
- m4: 8–9 s that cannot be skipped on every win.
- m5: with more than five unlocks the cells run into the sun and the ship.
- m6: the test name promises the sound frame but checks two frames later.

## Resolution (lead, D114)
N1: both captures refilmed after the last change. m1, m3, m4, m5 and m6 are fixed. m2 stays: full-width bands were the critic's own ask in pass 2, and the narrowing version read as land in pass 3; see D114.
