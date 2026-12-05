# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 27% / 11.6s / 33% | 88% / 7.1s / 65% | 98% / 6.1s / 90% |
| musketeer | 13% / 12.7s / 6% | 88% / 4.4s / 79% | 90% / 4.4s / 86% |
| merchant-guard | 48% / 9.2s / 46% | 57% / 7.7s / 50% | 98% / 6.2s / 91% |
| cook | 8% / 10.5s / 6% | 95% / 6.8s / 58% | 100% / 5.3s / 89% |
| grenadier | 10% / 11.1s / 3% | 90% / 6.5s / 77% | 100% / 6.2s / 92% |
| novice-flail | 25% / 9.8s / 12% | 72% / 7.7s / 25% | 97% / 7.1s / 43% |
| marine-officer | 23% / 11.6s / 30% | 100% / 5.8s / 76% | 100% / 5.6s / 81% |
| monk-bell | 53% / 17.2s / 27% | 98% / 7.8s / 75% | 100% / 7.3s / 91% |
| fog-shade | 47% / 6.9s / 19% | 98% / 5.5s / 56% | 100% / 4.7s / 73% |
| storm-witch | 10% / 15.8s / 23% | 65% / 7.8s / 31% | 88% / 7.3s / 42% |
| iron-marine | 15% / 9.6s / 41% | 70% / 9.2s / 69% | 97% / 7.4s / 90% |
| chainshot-gunner | 0% / - / 0% | 75% / 7.8s / 72% | 73% / 6.8s / 83% |
| deckhand | 37% / 10.2s / 29% | 90% / 7.8s / 60% | 98% / 7.6s / 70% |
| deckhand,musketeer | 12% / 20.6s / 27% | 37% / 13.9s / 51% | 58% / 13.0s / 65% |
| cook,merchant-guard,deckhand | 0% / - / 14% | 0% / - / 21% | 7% / 32.8s / 42% |
| monk-bell,fog-shade,novice-flail | 0% / - / 19% | 2% / 18.3s / 29% | 0% / - / 36% |
| marine-officer,grenadier,iron-marine | 2% / 17.0s / 24% | 27% / 19.9s / 59% | 43% / 20.4s / 69% |

Newbie (mashes parry, slow reactions) overall win rate: **19.4%** (gate: under 25%).
