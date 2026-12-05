# G4 order gate (40 skilled-bot fights per row)

The same five pieces in two orders that are not rotations of one loop. Two bots: the skilled bot as it fights any chain (plain), and the same bot fencing at the reach of its next blow (reads). Per fight: what the sweep did (trips, guards cracked), and the same for all blows; the distance at which the hero opened a string and at which his first blow landed (information: the plain bot opens from about the same place with either chain); blows thrown facing away; the blows that landed most (shot: the pistol, finisher: the deathblow).

| bot | foe | chain | win | time to kill | sweep trips | sweep cracks guard | all trips | all guard breaks | opens from | first blow lands at | swings facing away | blows that landed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| plain | duelist | A: long lunge sweep lead pommel | 98% | 4.2s | 0.90 | 0.05 | 0.90 | 0.05 | 25.2 px | 23.4 px | 0 | lunge 55, sweep 47, pommel 36 |
| plain | duelist | B: lead pommel lunge long sweep | 100% | 4.2s | 0.00 | 0.28 | 0.00 | 0.53 | 25.3 px | 23.4 px | 0 | pommel 40, lunge 32, shot 6 |
| plain | merchant-guard | A: long lunge sweep lead pommel | 100% | 3.8s | 0.97 | 0.10 | 0.97 | 0.10 | 25.5 px | 24.2 px | 0 | lunge 50, sweep 44, pommel 39 |
| plain | merchant-guard | B: lead pommel lunge long sweep | 100% | 3.9s | 0.07 | 0.72 | 0.07 | 0.80 | 24.8 px | 24.8 px | 0 | pommel 45, lunge 43, shot 6 |
| reads | duelist | A: long lunge sweep lead pommel | 100% | 6.5s | 0.70 | 0.00 | 0.70 | 0.15 | 38.3 px | 22.9 px | 0 | lunge 69, sweep 42, pommel 27 |
| reads | duelist | B: lead pommel lunge long sweep | 100% | 3.9s | 0.03 | 0.28 | 0.03 | 0.82 | 22.6 px | 23.0 px | 0 | pommel 40, lunge 39, shot 6 |
| reads | merchant-guard | A: long lunge sweep lead pommel | 95% | 4.6s | 0.85 | 0.03 | 0.85 | 0.03 | 42.9 px | 29.3 px | 0 | lunge 66, sweep 47, pommel 34 |
| reads | merchant-guard | B: lead pommel lunge long sweep | 98% | 3.8s | 0.07 | 0.75 | 0.07 | 0.85 | 23.8 px | 24.2 px | 0 | pommel 40, lunge 40, shot 6 |

Recordings (hand-picked bot seeds, the plain bot): order-a, the duelist, bot seed 2, the sweep takes his feet at f198; order-b, the merchant guard, bot seed 39, the sweep cracks his guard at f206. How often each shows in a fight is in the lines below.

Bar (each bot, each foe): no swing facing away; the sweep trips at least twice as often in A as in B, and cracks a raised guard at least twice as often in B as in A. In A the sweep follows the long lunge and catches a man still reeling, so it takes his feet; in B it comes last, after the leaded pommel has driven him behind his guard, so it breaks the guard instead.
- plain bot, duelist: the sweep trips 0.90 vs 0.00 a fight (in 36 of 40 fights with A), cracks a guard 0.05 vs 0.28 (in 11 of 40 fights with B): holds
- plain bot, merchant-guard: the sweep trips 0.97 vs 0.07 a fight (in 39 of 40 fights with A), cracks a guard 0.10 vs 0.72 (in 29 of 40 fights with B): holds
- reads bot, duelist: the sweep trips 0.70 vs 0.03 a fight (in 27 of 40 fights with A), cracks a guard 0.00 vs 0.28 (in 11 of 40 fights with B): holds
- reads bot, merchant-guard: the sweep trips 0.85 vs 0.07 a fight (in 34 of 40 fights with A), cracks a guard 0.03 vs 0.75 (in 30 of 40 fights with B): holds
