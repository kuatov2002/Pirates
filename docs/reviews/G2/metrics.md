# G2 metrics (60 fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
| duelist | 23% / 11.7s / 29% | 87% / 7.0s / 64% | 98% / 6.1s / 87% |
| musketeer | 7% / 9.5s / 0% | 83% / 4.3s / 44% | 87% / 4.2s / 81% |
| merchant-guard | 18% / 9.2s / 36% | 63% / 8.0s / 48% | 95% / 6.9s / 85% |
| cook | 8% / 8.8s / 3% | 95% / 6.0s / 61% | 90% / 5.0s / 69% |
| grenadier | 10% / 8.5s / 2% | 88% / 5.5s / 65% | 98% / 5.5s / 83% |
| novice-flail | 32% / 11.7s / 18% | 93% / 6.9s / 28% | 98% / 5.8s / 43% |
| marine-officer | 23% / 11.6s / 30% | 100% / 5.8s / 76% | 100% / 5.6s / 81% |
| monk-bell | 0% / - / 3% | 93% / 7.2s / 66% | 100% / 7.2s / 86% |
| fog-shade | 20% / 6.7s / 4% | 73% / 5.8s / 35% | 88% / 5.2s / 46% |
| storm-witch | 0% / - / 22% | 43% / 10.6s / 26% | 40% / 11.6s / 26% |
| iron-marine | 15% / 9.6s / 41% | 70% / 9.2s / 69% | 97% / 7.4s / 90% |
| chainshot-gunner | 0% / - / 0% | 70% / 7.8s / 69% | 55% / 6.6s / 83% |
| deckhand | 12% / 9.5s / 26% | 92% / 7.1s / 62% | 95% / 6.5s / 66% |
| deckhand,musketeer | 3% / 12.3s / 4% | 42% / 10.6s / 50% | 60% / 11.2s / 58% |
| cook,merchant-guard,deckhand | 0% / - / 12% | 0% / - / 21% | 0% / - / 29% |
| monk-bell,fog-shade,novice-flail | 0% / - / 4% | 0% / - / 18% | 0% / - / 21% |
| marine-officer,grenadier,iron-marine | 0% / - / 18% | 15% / 11.4s / 44% | 32% / 14.1s / 51% |

Newbie (mashes parry, slow reactions) overall win rate: **10.1%** (gate: under 25%).
