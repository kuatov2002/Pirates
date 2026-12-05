# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 28% / 10.1s / 34% | 98% / 5.5s / 76% | 100% / 4.9s / 90% |
| musketeer | 27% / 23.2s / 6% | 93% / 5.0s / 71% | 97% / 4.8s / 82% |
| merchant-guard | 52% / 9.5s / 49% | 90% / 6.9s / 57% | 100% / 5.0s / 93% |
| cook | 52% / 8.8s / 16% | 97% / 5.0s / 59% | 100% / 4.6s / 54% |
| grenadier | 50% / 32.2s / 14% | 95% / 5.3s / 41% | 100% / 2.8s / 20% |
| novice-flail | 27% / 8.9s / 13% | 92% / 6.1s / 20% | 100% / 5.9s / 34% |
| marine-officer | 28% / 9.8s / 34% | 100% / 5.0s / 85% | 100% / 4.8s / 89% |
| monk-bell | 20% / 15.5s / 25% | 90% / 6.3s / 76% | 97% / 5.3s / 88% |
| fog-shade | 42% / 6.1s / 20% | 100% / 4.3s / 62% | 100% / 4.1s / 80% |
| storm-witch | 2% / 12.3s / 21% | 82% / 8.8s / 28% | 85% / 10.3s / 21% |
| iron-marine | 27% / 11.8s / 44% | 98% / 6.1s / 79% | 100% / 5.4s / 96% |
| chainshot-gunner | 5% / 7.6s / 22% | 98% / 5.8s / 66% | 100% / 5.8s / 75% |
| deckhand | 28% / 10.7s / 27% | 97% / 6.5s / 66% | 100% / 6.0s / 78% |
| deckhand,musketeer | 3% / 16.4s / 20% | 67% / 12.0s / 49% | 85% / 11.1s / 60% |
| cook,merchant-guard,deckhand | 2% / 11.7s / 22% | 37% / 19.3s / 46% | 67% / 18.7s / 59% |
| monk-bell,fog-shade,novice-flail | 5% / 20.1s / 34% | 37% / 23.4s / 55% | 85% / 21.7s / 77% |
| marine-officer,grenadier,iron-marine | 7% / 19.0s / 30% | 85% / 16.1s / 73% | 98% / 14.6s / 85% |

Newbie (mashes parry, slow reactions) overall win rate: **23.7%** (gate: under 25%).
