# G2 metrics (100 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 27% / 9.7s / 32% | 98% / 5.5s / 74% | 100% / 5.1s / 83% |
| musketeer | 7% / 16.5s / 0% | 100% / 5.7s / 44% | 100% / 4.8s / 55% |
| merchant-guard | 37% / 9.0s / 43% | 88% / 6.9s / 55% | 99% / 5.0s / 90% |
| cook | 25% / 8.8s / 7% | 100% / 5.5s / 77% | 100% / 5.0s / 90% |
| grenadier | 8% / 19.4s / 6% | 100% / 6.7s / 76% | 100% / 5.1s / 92% |
| novice-flail | 62% / 10.1s / 25% | 94% / 6.1s / 29% | 99% / 5.9s / 36% |
| marine-officer | 29% / 9.8s / 34% | 99% / 5.0s / 82% | 100% / 4.6s / 89% |
| monk-bell | 27% / 15.2s / 17% | 100% / 5.4s / 73% | 100% / 5.1s / 85% |
| fog-shade | 53% / 6.4s / 21% | 99% / 4.3s / 58% | 100% / 4.1s / 77% |
| storm-witch | 24% / 8.7s / 25% | 88% / 8.8s / 29% | 92% / 8.7s / 23% |
| iron-marine | 21% / 11.0s / 42% | 95% / 6.3s / 74% | 100% / 5.5s / 92% |
| chainshot-gunner | 27% / 13.6s / 22% | 84% / 7.0s / 52% | 96% / 6.3s / 67% |
| deckhand | 36% / 9.8s / 24% | 100% / 5.3s / 74% | 100% / 5.2s / 87% |
| deckhand,musketeer | 9% / 14.7s / 15% | 92% / 13.5s / 66% | 92% / 13.0s / 65% |
| cook,merchant-guard,deckhand | 2% / 36.2s / 19% | 63% / 20.2s / 57% | 91% / 18.8s / 80% |
| monk-bell,fog-shade,novice-flail | 5% / 28.1s / 31% | 55% / 23.5s / 62% | 84% / 22.1s / 74% |
| marine-officer,grenadier,iron-marine | 2% / 19.4s / 30% | 83% / 16.4s / 72% | 95% / 14.8s / 85% |

Newbie (mashes parry, slow reactions) overall win rate: **23.6%** (gate: under 25%).
Same newbie with an early-biased jump (6-24 f before impact): 31.4% (the gate's margin); mean of the two models: 27.5%.
