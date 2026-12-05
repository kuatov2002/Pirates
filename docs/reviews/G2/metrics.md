# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 23% / 9.9s / 31% | 98% / 5.5s / 73% | 100% / 4.9s / 90% |
| musketeer | 5% / 15.1s / 0% | 98% / 6.1s / 36% | 98% / 4.6s / 40% |
| merchant-guard | 45% / 9.2s / 46% | 87% / 7.2s / 54% | 100% / 5.0s / 93% |
| cook | 25% / 8.9s / 7% | 100% / 5.5s / 74% | 100% / 5.1s / 89% |
| grenadier | 3% / 20.2s / 7% | 98% / 6.7s / 75% | 100% / 5.1s / 94% |
| novice-flail | 52% / 10.8s / 22% | 90% / 6.2s / 24% | 100% / 6.2s / 38% |
| marine-officer | 28% / 9.8s / 34% | 100% / 5.0s / 85% | 100% / 4.8s / 89% |
| monk-bell | 20% / 16.2s / 14% | 97% / 6.0s / 71% | 100% / 5.2s / 88% |
| fog-shade | 40% / 6.4s / 20% | 100% / 4.3s / 62% | 100% / 4.1s / 81% |
| storm-witch | 12% / 8.6s / 21% | 93% / 9.4s / 29% | 92% / 8.7s / 23% |
| iron-marine | 25% / 11.0s / 43% | 98% / 6.1s / 79% | 100% / 5.4s / 96% |
| chainshot-gunner | 28% / 14.5s / 24% | 87% / 7.0s / 53% | 97% / 6.3s / 69% |
| deckhand | 20% / 9.8s / 23% | 100% / 6.7s / 73% | 100% / 5.8s / 80% |
| deckhand,musketeer | 7% / 15.0s / 17% | 83% / 15.4s / 60% | 85% / 15.2s / 63% |
| cook,merchant-guard,deckhand | 0% / - / 18% | 60% / 21.6s / 60% | 93% / 18.8s / 79% |
| monk-bell,fog-shade,novice-flail | 0% / - / 33% | 63% / 24.1s / 64% | 83% / 24.6s / 76% |
| marine-officer,grenadier,iron-marine | 2% / 19.4s / 25% | 82% / 16.4s / 72% | 95% / 14.7s / 86% |

Newbie (mashes parry, slow reactions) overall win rate: **19.7%** (gate: under 25%).
Same newbie with an early-biased jump (6-24 f before impact): 26.9% (the gate's margin); mean of the two models: 23.3%.
