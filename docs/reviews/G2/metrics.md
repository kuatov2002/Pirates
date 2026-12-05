# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 28% / 10.1s / 34% | 98% / 5.5s / 76% | 100% / 4.9s / 90% |
| musketeer | 32% / 18.6s / 9% | 93% / 5.0s / 71% | 97% / 4.8s / 82% |
| merchant-guard | 52% / 9.5s / 49% | 90% / 6.9s / 57% | 100% / 5.0s / 93% |
| cook | 52% / 8.8s / 16% | 97% / 5.0s / 59% | 100% / 4.6s / 54% |
| grenadier | 50% / 32.2s / 14% | 95% / 5.3s / 41% | 100% / 2.8s / 20% |
| novice-flail | 27% / 8.9s / 13% | 92% / 6.1s / 20% | 100% / 5.9s / 34% |
| marine-officer | 28% / 9.8s / 34% | 100% / 5.0s / 85% | 100% / 4.8s / 89% |
| monk-bell | 20% / 15.5s / 25% | 90% / 6.3s / 76% | 97% / 5.3s / 88% |
| fog-shade | 42% / 6.1s / 20% | 100% / 4.3s / 62% | 100% / 4.1s / 81% |
| storm-witch | 10% / 8.9s / 22% | 65% / 8.6s / 25% | 85% / 8.9s / 21% |
| iron-marine | 25% / 11.8s / 44% | 98% / 6.1s / 79% | 100% / 5.4s / 96% |
| chainshot-gunner | 5% / 7.6s / 22% | 98% / 5.8s / 66% | 100% / 5.8s / 75% |
| deckhand | 28% / 10.7s / 27% | 97% / 6.5s / 66% | 100% / 6.0s / 78% |
| deckhand,musketeer | 7% / 23.5s / 26% | 70% / 17.9s / 54% | 90% / 16.4s / 72% |
| cook,merchant-guard,deckhand | 0% / - / 23% | 30% / 19.3s / 46% | 63% / 18.8s / 59% |
| monk-bell,fog-shade,novice-flail | 2% / 51.2s / 35% | 15% / 30.0s / 57% | 53% / 31.1s / 74% |
| marine-officer,grenadier,iron-marine | 5% / 22.9s / 30% | 82% / 16.2s / 73% | 98% / 14.7s / 86% |

Newbie (mashes parry, slow reactions) overall win rate: **24.2%** (gate: under 25%).
