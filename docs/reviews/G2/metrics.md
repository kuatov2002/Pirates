# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 28% / 11.6s / 32% | 97% / 5.5s / 74% | 100% / 4.9s / 88% |
| musketeer | 10% / 43.5s / 7% | 82% / 4.9s / 70% | 95% / 4.8s / 82% |
| merchant-guard | 53% / 9.6s / 47% | 90% / 6.9s / 57% | 100% / 5.0s / 93% |
| cook | 32% / 7.7s / 5% | 97% / 5.6s / 48% | 100% / 5.1s / 41% |
| grenadier | 48% / 32.8s / 14% | 93% / 5.3s / 41% | 100% / 2.8s / 20% |
| novice-flail | 35% / 9.0s / 17% | 92% / 6.1s / 20% | 100% / 5.9s / 34% |
| marine-officer | 33% / 9.3s / 35% | 100% / 5.0s / 85% | 100% / 4.8s / 89% |
| monk-bell | 60% / 19.4s / 31% | 100% / 6.8s / 76% | 100% / 5.3s / 87% |
| fog-shade | 40% / 6.4s / 20% | 100% / 4.3s / 58% | 100% / 4.4s / 61% |
| storm-witch | 5% / 9.8s / 20% | 67% / 9.4s / 27% | 85% / 8.9s / 20% |
| iron-marine | 22% / 9.4s / 41% | 98% / 6.1s / 79% | 100% / 5.4s / 96% |
| chainshot-gunner | 2% / 4.9s / 30% | 77% / 6.0s / 66% | 73% / 5.9s / 75% |
| deckhand | 25% / 11.4s / 29% | 97% / 6.5s / 67% | 100% / 6.0s / 78% |
| deckhand,musketeer | 8% / 20.0s / 17% | 45% / 14.0s / 47% | 52% / 14.8s / 54% |
| cook,merchant-guard,deckhand | 0% / - / 7% | 2% / 28.6s / 18% | 2% / 16.6s / 18% |
| monk-bell,fog-shade,novice-flail | 2% / 29.1s / 29% | 3% / 36.7s / 47% | 13% / 28.7s / 56% |
| marine-officer,grenadier,iron-marine | 2% / 19.9s / 26% | 38% / 13.7s / 59% | 83% / 13.2s / 74% |

Newbie (mashes parry, slow reactions) overall win rate: **23.8%** (gate: under 25%).
