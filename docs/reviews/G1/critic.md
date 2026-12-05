# G1 feel review, pass 1 (feel-critic, HEAD 6d88276)

Verdict: FAIL. Responsiveness 4, Readability of threats 3, Weight of hits 3, Parry satisfaction 3, Cause-and-effect clarity 3, Want-another-run 2.

## Blockers
1. Perfect parry: blades never meet. The duellist switches to `parried` on the impact frame, so his strike pose is never drawn; during the 9-frame freeze his rapier is raised behind his head and the clash star floats in air (parry-perfect 0028-0038). A plain block shows crossed blades (parry-block 0029), so a block reads as more contact than a perfect parry. Fix: hold the strike pose at the clash point through the freeze, then snap to a recoil with a 2-3 px shove.
2. The finisher's crit-hit burst covers both fighters for the whole 14+2 frame stop (finisher 0059-0074); the dead duellist ends up hidden behind the hero and never visibly hits the deck. STYLE.md and D011 claim effects no longer hide poses, which is false for the finisher. Fix: compact star plus slice line, keep the ink inversion, knock the body back 2.5-3 px/f, deck-impact dust and thud.
3. A perfect parry guarantees a 3-hit string: `parried` → `hurt` → `hurt`, each hit refreshes hurt and the duellist never returns to guard (ai-duel 0092/0111/0127/0145, repeated). In 900 bot duels every win had exactly one stagger; HP never decided a fight; the mash-read (D014) never fires for skilled/expert bots. Fix: let him escape after the 2nd hit (guard or backstep), aim for 2-3 parry exchanges per kill.

## Major
- Slash and overhead windups share a pose from windup frame 7 (overhead 0017-0040 vs slash 0014-0028); impact timings differ by 12 frames, the whole perfect window. Hold a vertical, on-toes overhead pose.
- Thrust danger cue visible only 14 of 32 windup frames (0010-0023). Keep a steady danger glint until active.
- Slash crescent (radius 34-36) lasts about 15 frames and covers hurt poses through hitstop (parry-late 0029-0040, combo 0011-0025); light 1/2/3 share one arc.
- One flash colour (gold3) for both "you parried" and "you were hit".
- Reserved danger colour reused for posture >75% and HUD heart highlights.
- Posture bars (25 px) overlap at duel distance (20-34 px) into one strip.
- light3 recovery 16 and hitstop 6 outside the CLAUDE.md ranges, with no DECISIONS entry.

## Minor
Hitstop off by one between attacker (5 f) and target (4 f); hardcoded 7 in stepPlayerInputOnly; stale vfx.ts header comment; flintlock in the left hand reads as a second blade during heavy windup; camera test only meaningful for wide worlds; frame-data test does not assert the design ranges; Vfx.block discards direction; finisher and shot at volume 2.0 risk clipping; parry clang has no noise in its onset; whoosh masked by the hit sound.

## What works
0-frame parry stance with its own press sound; 2-frame ink inversion on the finisher; duellist frozen on the hit frame with the hero; 7-frame buffer survives hitstop and slow-mo; instant restart; distinct block and parry sounds and effects.

# G1 feel review, pass 2 (HEAD 6495fea)

Verdict: FAIL. Responsiveness 4, Readability 4, Weight of hits 3, Parry satisfaction 4, Cause-and-effect 4, Want-another-run 3. All pass-1 blockers closed (clash pose holds parry-perfect 0029-0038; finisher readable from 0064, body lands 0116; ai-duel 0145 third hit blocked), all majors closed; danger orange still in the hero's hit sparks (warm/blood ramps).

Blocker: hyper armour has no upper bound (combat.ts `stateT > startup/2`), so hits in overhead/thrust recovery show no hurt pose: 15% of skilled-bot hits, 6% expert (ai-duel 0247, 0263, 0481). Fix: armour only `startup/2 < stateT < startup`, test.
Major: guard on the third punish hit snaps up on the impact frame (ai-duel 0144-0145), no warning. Raise it as soon as the 2nd hit's stun allows, 8+ frames before light3 lands.
Major: a block freeze shows the duellist's strike pose cutting under the cutlass to the shins (parry-block 0029-0032). Use a blocked/clash hold.
Major: fights always one shape, HP decorative: 1.0 stagger per win, ~5 hits (50/100 HP). Make HP a real kill path or drop the strip.
Minor: overhead parry reuses the slash clash pose; finisher landing dust weak and the thud is the footstep land SFX; finisher freeze about 16 frames (slow-mo starts with freeze1 still held); thrust hot point reads as a glowing eye; close-range body overlap; light3 hitstop now equals light1.

# G1 feel review, pass 3 (HEAD 9a5fa1f)

Verdict: PASS. Responsiveness 4, Readability of threats 4, Weight of hits 4, Parry satisfaction 4, Cause-and-effect clarity 4, Want-another-run 4 (under D022, accepted on condition that G2 re-scores it with no single-enemy allowance).
Evidence: probe of 1,200 bot duels, 0 of 4,225 hits in attack-past-startup without reaction; guard up 7-9 frames before the third hit over 489 punish strings; HP at 15-25 when guard breaks, HP opens the finisher in 6% skilled / 17% heavy-punisher wins; parry-perfect 0029-0038 clash hold; frame data exact.
Major (not blocking): blockedAt map never cleared, so after one block later unblocked slashes draw the clash pose during the hit (7.6% of hits on newbie). Major: after the block freeze the blade continues through the hero (parry-block 0033-0035). Minor: guard lead minimum 7 not 8; finisher landing dust hidden behind the body; body never lies flat; finisher still image 17 frames; mash read never triggered by bots.
