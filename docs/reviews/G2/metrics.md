# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 28% / 10.1s / 34% | 98% / 5.5s / 76% | 100% / 4.9s / 90% |
| musketeer | 32% / 18.6s / 9% | 93% / 5.0s / 71% | 97% / 4.8s / 82% |
| merchant-guard | 52% / 9.5s / 49% | 90% / 6.9s / 57% | 100% / 5.0s / 93% |
| cook | 28% / 8.2s / 19% | 92% / 5.5s / 75% | 100% / 5.1s / 91% |
| grenadier | 43% / 47.0s / 14% | 100% / 6.8s / 77% | 100% / 5.1s / 92% |
| novice-flail | 27% / 8.9s / 13% | 92% / 6.1s / 20% | 100% / 5.9s / 34% |
| marine-officer | 28% / 9.8s / 34% | 100% / 5.0s / 85% | 100% / 4.8s / 89% |
| monk-bell | 20% / 15.5s / 25% | 90% / 6.3s / 76% | 97% / 5.3s / 88% |
| fog-shade | 32% / 5.5s / 21% | 93% / 4.3s / 61% | 100% / 4.1s / 81% |
| storm-witch | 10% / 8.9s / 22% | 87% / 8.2s / 28% | 93% / 8.7s / 23% |
| iron-marine | 27% / 11.8s / 44% | 98% / 6.1s / 79% | 100% / 5.4s / 96% |
| chainshot-gunner | 18% / 16.7s / 15% | 73% / 7.0s / 46% | 97% / 6.3s / 71% |
| deckhand | 28% / 10.7s / 27% | 98% / 6.5s / 68% | 100% / 6.0s / 81% |
| deckhand,musketeer | 7% / 21.0s / 14% | 90% / 14.5s / 63% | 100% / 14.3s / 75% |
| cook,merchant-guard,deckhand | 8% / 22.4s / 29% | 57% / 20.4s / 57% | 95% / 17.9s / 79% |
| monk-bell,fog-shade,novice-flail | 2% / 30.0s / 31% | 55% / 22.5s / 60% | 85% / 21.4s / 70% |
| marine-officer,grenadier,iron-marine | 7% / 19.4s / 31% | 85% / 16.1s / 74% | 97% / 14.8s / 86% |

Newbie (mashes parry, slow reactions) overall win rate: **23.3%** (gate: under 25%).
