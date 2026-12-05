# G4 order gate (40 skilled-bot fights per row)

The same five pieces in two orders that are not rotations of one loop. Two bots: the skilled bot as it fights any chain (plain), and the same bot fencing at the reach of its next blow (reads). Per fight: what the sweep did (trips, guards cracked), and the same for all blows; the distance at which the hero opened a string and at which his first blow landed (information: the plain bot opens from about the same place with either chain); blows thrown facing away; the blows that landed most (shot: the pistol, finisher: the deathblow).

| bot | foe | chain | win | time to kill | sweep trips | sweep cracks guard | all trips | all guard breaks | opens from | first blow lands at | swings facing away | blows that landed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| plain | duelist | A: long lunge sweep lead pommel | 98% | 3.7s | 0.88 | 0.05 | 0.88 | 0.05 | 25.4 px | 23.3 px | 0 | lunge 51, sweep 47, pommel 35 |
| plain | duelist | B: lead pommel lunge long sweep | 100% | 4.1s | 0.00 | 0.23 | 0.00 | 0.42 | 25.8 px | 23.9 px | 0 | pommel 39, lunge 31, shot 6 |
| plain | merchant-guard | A: long lunge sweep lead pommel | 100% | 3.8s | 0.97 | 0.10 | 0.97 | 0.10 | 25.6 px | 24.2 px | 0 | lunge 51, sweep 44, pommel 39 |
| plain | merchant-guard | B: lead pommel lunge long sweep | 100% | 3.9s | 0.07 | 0.72 | 0.07 | 0.78 | 24.8 px | 24.8 px | 0 | pommel 45, lunge 42, shot 6 |
| reads | duelist | A: long lunge sweep lead pommel | 100% | 4.1s | 0.53 | 0.00 | 0.53 | 0.05 | 35.2 px | 23.2 px | 0 | lunge 60, sweep 41, pommel 21 |
| reads | duelist | B: lead pommel lunge long sweep | 100% | 3.9s | 0.03 | 0.28 | 0.03 | 0.65 | 22.6 px | 23.0 px | 0 | pommel 41, lunge 39, heavy 6 |
| reads | merchant-guard | A: long lunge sweep lead pommel | 100% | 4.4s | 0.70 | 0.03 | 0.70 | 0.05 | 42.5 px | 29.6 px | 0 | lunge 67, sweep 40, pommel 28 |
| reads | merchant-guard | B: lead pommel lunge long sweep | 100% | 3.8s | 0.07 | 0.75 | 0.07 | 0.85 | 23.8 px | 24.2 px | 0 | pommel 40, lunge 40, shot 6 |

Bar (each bot, each foe): no swing facing away; the sweep trips at least twice as often in A as in B, and cracks a raised guard at least twice as often in B as in A. In A the sweep follows the long lunge and catches a man still reeling, so it takes his feet; in B it comes last, after the leaded pommel has driven him behind his guard, so it breaks the guard instead.
- plain bot, duelist: the sweep trips 0.88 vs 0.00, cracks a guard 0.05 vs 0.23: holds
- plain bot, merchant-guard: the sweep trips 0.97 vs 0.07, cracks a guard 0.10 vs 0.72: holds
- reads bot, duelist: the sweep trips 0.53 vs 0.03, cracks a guard 0.00 vs 0.28: holds
- reads bot, merchant-guard: the sweep trips 0.70 vs 0.07, cracks a guard 0.03 vs 0.75: holds
