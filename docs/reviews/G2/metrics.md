# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 27% / 11.6s / 33% | 88% / 7.1s / 65% | 98% / 6.1s / 90% |
| musketeer | 13% / 12.7s / 6% | 88% / 4.4s / 79% | 90% / 4.4s / 86% |
| merchant-guard | 48% / 9.2s / 46% | 55% / 7.6s / 50% | 98% / 6.2s / 91% |
| cook | 25% / 12.5s / 7% | 98% / 6.4s / 71% | 100% / 5.4s / 88% |
| grenadier | 10% / 11.1s / 3% | 90% / 6.5s / 77% | 100% / 6.2s / 92% |
| novice-flail | 25% / 9.8s / 12% | 72% / 7.7s / 25% | 97% / 7.1s / 43% |
| marine-officer | 23% / 11.6s / 30% | 100% / 5.8s / 76% | 100% / 5.6s / 81% |
| monk-bell | 53% / 17.2s / 27% | 98% / 7.8s / 75% | 100% / 7.3s / 91% |
| fog-shade | 47% / 6.9s / 19% | 98% / 5.5s / 56% | 100% / 4.7s / 73% |
| storm-witch | 7% / 12.4s / 26% | 68% / 8.0s / 29% | 88% / 7.3s / 42% |
| iron-marine | 15% / 9.6s / 41% | 70% / 9.2s / 69% | 97% / 7.4s / 90% |
| chainshot-gunner | 0% / - / 0% | 75% / 7.8s / 72% | 73% / 6.8s / 83% |
| deckhand | 37% / 10.2s / 29% | 90% / 7.8s / 60% | 98% / 7.6s / 70% |
| deckhand,musketeer | 12% / 34.1s / 29% | 40% / 14.9s / 57% | 50% / 12.1s / 65% |
| cook,merchant-guard,deckhand | 0% / - / 20% | 3% / 19.4s / 34% | 8% / 27.0s / 59% |
| monk-bell,fog-shade,novice-flail | 0% / - / 20% | 0% / - / 31% | 0% / - / 44% |
| marine-officer,grenadier,iron-marine | 7% / 17.0s / 29% | 17% / 19.1s / 58% | 43% / 22.4s / 68% |

Newbie (mashes parry, slow reactions) overall win rate: **20.5%** (gate: under 25%).
