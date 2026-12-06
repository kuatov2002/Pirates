# Baseline: the first boarding, before any change (2026-12-07)

Measured with `node scripts/first-minute.ts --runs 200` on the very first ship of 200 voyages.

## Naive bot
The naive bot plays like a first-time player as near as a bot can:
- reacts in 18–32 frames;
- times parries 8 early to 26 late;
- misses 35% of windups;
- cannot tell an unparryable blow from another;
- mashes attack.

| policy | died | seconds aboard (p10 / median / p90) | killing blow unparryable |
|---|---|---|---|
| naive | 182 / 200 (91%) | 5 / **7** / 14 | 64 of 182 |
| newbie (old: knows unparryables, jumps them) | 176 / 200 (88%) | 7 / 12 / 120 | 71 of 176 |

## Blows that cost the naive player a heart

| hits | source |
|---|---|
| 122 | deckhand:poke |
| 90 | other (a thrown thing, a shot, a fall) |
| 85 | merchant-guard:spike (unparryable) |
| 77 | musketeer:shot (unparryable) |
| 71 | musketeer:butt |
| 67 | merchant-guard:cleave |
| 56 | cook:chop |
| 49 | deckhand:sweep (unparryable) |
| 4 | cook:kettle (unparryable) |
| 3 | deckhand:hookcut (unparryable) |

## Reading
The owner's fact 1 ("killed in under a minute, several runs in a row") is, if anything, generous. The naive bot loses four hearts in about seven seconds aboard. Every hit costs a whole heart; two men attack roughly every second each from the moment he lands; a third of the blows that kill cannot be parried, and nothing in a first-timer's hands tells them apart.

## After D127 (2026-12-07): same script, 150 seeds per ship, naive bot

| ship (first sea, column) | died | seconds aboard (p10 / median / p90) | taken |
|---|---|---|---|
| 1 (col 0, one man who throws only parryable blows) | 0% | 120 / 120 / 120 (cap) | 100%, median 8 s |
| 2 (col 1, two men) | 23% | 20 / 120 / 120 | 77%, median 15 s |
| 3 (col 2, two men: crews now grow every third column) | 17% | 20 / 120 / 120 | 82%, median 16 s |
| 4 (col 3, three men) | 63% | 17 / 24 / 120 | 37%, median 20 s |

Whole voyages (`npm run run-bot -- --runs 20`, the chart answered at once, legs hurried by presses: bot time is shorter than a person's):

| policy | at the last stage-one commit (b3f3ee9) | now |
|---|---|---|
| naive | dead in 0.5 min, on ship 2 or 3 (traced: 24 to 53 s) | dead on ship 3 or 4: 40 to 64 s aboard and sailing, median 0.7 min |
| newbie | - | median 1.0 min, ship 3 or 4 |
| skilled | dead on ship 1 or 2 in a median 0.3 min, 0 of 12 won | median 2.1 min, reaches the first flagship or the second sea, 0 of 12 won |

The bot does not learn between ships; a person does. The bot is a floor, not the judge. A fresh newcomer playtest checks the rest (research/audit/newcomer-playtest-*.md).
