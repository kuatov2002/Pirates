# G1 self-assessment (lead), after critic pass 3 and the follow-up fixes

| Rubric | Score | Evidence |
|---|---|---|
| Responsiveness | 4 | Parry stance on the press frame (parry/parry-perfect-frames.txt 0024); light hits on frame 7 for startup 6 (frame-data.md); 7-frame buffer survives hitstop and slow-mo (tests/combat.test.ts); real-time loop 60.5 Hz with interpolation at any display rate (scripts/loop-check.mjs). Not 5: no animation cancel from run into attack frames tuned by hand yet. |
| Readability of threats | 4 | Three windup silhouettes (sprites/duelist silhouette sheet; slash horizontal back, overhead vertical on toes, thrust low); unparryable thrust: red-orange glint, tinted body, steady point on the rapier tip until active (captures/thrust-telegraph). Not 5: only one enemy to read. |
| Weight of hits | 4 | Equal hitstop on both actors (test), receiver jitter 2 px, hurt pose on the hit frame with a separate heavy reaction, directional shake, trails behind bodies. Not 5: light3 still shares light1's hitstop and sound. |
| Parry satisfaction | 4 | Locked blades through the 9-frame freeze, gold star at the contact, ring, falling sparks, gold flash, +18 posture, two-hit punish (parry/parry-perfect.png). Block reads differently: locked then rebound (parry/parry-block.png). |
| Cause-and-effect clarity | 4 | Posture over the foe's head, under the hero's feet; HP and posture both open the finisher; gold flash for success, red for a wound; danger colour reserved; guard visibly rises before the third punish hit. |
| Want-another-run | 4 (D022) | Instant restart on one press, 2-3 parry exchanges per kill, two kill paths, readable death, next duellist after a win. To be re-scored at G2 without allowance. |

Open in G1: g1.gamepad and g1.audio-zzfx need live checks (D024). Carry into G2: mash read (D014) never fires for skilled/expert bots; body cannot lie flat with the current rig (kneel-slump is the final pose); finisher still image is 17 frames (14 freeze + slow-mo onset), accepted.
