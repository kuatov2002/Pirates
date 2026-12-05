# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 28% / 10.1s / 34% | 98% / 5.5s / 76% | 100% / 4.9s / 90% |
| musketeer | 25% / 19.9s / 6% | 93% / 5.0s / 71% | 97% / 4.8s / 82% |
| merchant-guard | 52% / 9.5s / 49% | 90% / 6.9s / 57% | 100% / 5.0s / 93% |
| cook | 57% / 8.9s / 22% | 100% / 5.5s / 74% | 100% / 5.1s / 91% |
| grenadier | 43% / 47.0s / 14% | 100% / 6.8s / 77% | 100% / 5.1s / 92% |
| novice-flail | 27% / 8.9s / 13% | 92% / 6.1s / 20% | 100% / 5.9s / 34% |
| marine-officer | 28% / 9.8s / 34% | 100% / 5.0s / 85% | 100% / 4.8s / 89% |
| monk-bell | 20% / 15.5s / 25% | 90% / 6.3s / 76% | 97% / 5.3s / 88% |
| fog-shade | 32% / 5.5s / 21% | 93% / 4.3s / 61% | 98% / 4.1s / 80% |
| storm-witch | 2% / 12.3s / 21% | 92% / 9.8s / 30% | 90% / 10.3s / 19% |
| iron-marine | 27% / 11.8s / 44% | 98% / 6.1s / 79% | 100% / 5.4s / 96% |
| chainshot-gunner | 32% / 17.0s / 29% | 88% / 5.5s / 76% | 100% / 5.2s / 93% |
| deckhand | 28% / 10.7s / 27% | 98% / 6.5s / 68% | 100% / 6.0s / 81% |
| deckhand,musketeer | 3% / 16.4s / 20% | 97% / 12.6s / 68% | 98% / 11.2s / 72% |
| cook,merchant-guard,deckhand | 2% / 18.8s / 25% | 45% / 21.4s / 56% | 72% / 19.6s / 70% |
| monk-bell,fog-shade,novice-flail | 3% / 20.8s / 37% | 42% / 24.3s / 60% | 72% / 24.3s / 75% |
| marine-officer,grenadier,iron-marine | 7% / 19.0s / 32% | 83% / 16.8s / 72% | 95% / 14.8s / 87% |

Newbie (mashes parry, slow reactions) overall win rate: **24.4%** (gate: under 25%).
