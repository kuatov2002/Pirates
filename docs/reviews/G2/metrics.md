# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 23% / 10.1s / 31% | 98% / 5.5s / 73% | 100% / 4.9s / 90% |
| musketeer | 2% / 11.0s / 0% | 93% / 6.0s / 35% | 95% / 4.5s / 42% |
| merchant-guard | 45% / 9.2s / 46% | 87% / 7.2s / 54% | 100% / 5.0s / 93% |
| cook | 42% / 9.1s / 15% | 100% / 5.5s / 76% | 100% / 5.0s / 90% |
| grenadier | 7% / 21.4s / 7% | 100% / 6.8s / 78% | 100% / 5.1s / 94% |
| novice-flail | 32% / 10.5s / 18% | 88% / 6.2s / 22% | 100% / 6.2s / 37% |
| marine-officer | 28% / 9.8s / 34% | 100% / 5.0s / 85% | 100% / 4.8s / 89% |
| monk-bell | 20% / 16.2s / 14% | 97% / 6.1s / 71% | 100% / 5.2s / 88% |
| fog-shade | 42% / 6.1s / 20% | 100% / 4.3s / 62% | 100% / 4.1s / 81% |
| storm-witch | 7% / 8.1s / 20% | 92% / 8.3s / 28% | 92% / 8.7s / 23% |
| iron-marine | 25% / 11.0s / 43% | 98% / 6.1s / 79% | 100% / 5.4s / 96% |
| chainshot-gunner | 23% / 16.6s / 18% | 83% / 7.2s / 50% | 95% / 6.9s / 65% |
| deckhand | 20% / 8.7s / 23% | 100% / 6.6s / 73% | 100% / 6.0s / 80% |
| deckhand,musketeer | 7% / 14.4s / 14% | 87% / 16.2s / 59% | 88% / 13.9s / 65% |
| cook,merchant-guard,deckhand | 2% / 21.7s / 20% | 62% / 20.1s / 59% | 97% / 18.8s / 80% |
| monk-bell,fog-shade,novice-flail | 0% / - / 33% | 58% / 25.4s / 63% | 80% / 24.9s / 74% |
| marine-officer,grenadier,iron-marine | 2% / 19.4s / 26% | 80% / 16.4s / 72% | 95% / 14.7s / 86% |

Newbie (mashes parry, slow reactions) overall win rate: **19.1%** (gate: under 25%).
