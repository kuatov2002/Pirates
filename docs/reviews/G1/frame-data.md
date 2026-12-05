# Frame data (measured from the sim, 60 Hz)

Columns: data / measured. Frame 1 of an attack is the press (player) or the first windup frame (duellist).

| who | attack | startup | active | recovery | parryable | check |
|---|---|---|---|---|---|---|
| player | light1 | 6 / 6 | 3 / 3 | 12 / 12 | yes | ok |
| player | light2 | 5 / 5 | 3 / 3 | 12 / 12 | yes | ok |
| player | light3 | 7 / 7 | 3 / 3 | 16 / 16 | yes | ok |
| player | heavy | 16 / 16 | 4 / 4 | 20 / 20 | yes | ok |
| duelist | slash | 20 / 20 | 3 / 3 | 18 / 18 | yes | ok |
| duelist | overhead | 32 / 32 | 4 / 4 | 24 / 24 | yes | ok |
| duelist | thrust | 32 / 32 | 6 / 6 | 30 / 30 | **no** | ok |

Perfect-parry window, fresh: **12 frames** before impact (data 12).
Perfect-parry window after three re-presses inside 30 frames: **4 frames** (data minimum 4).
