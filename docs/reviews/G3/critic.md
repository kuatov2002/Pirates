# G3 feel review, pass 1

Verdict: FAIL. Responsiveness 4, Readability 3, Weight 4 (carried), Parry 4 (carried), Cause-and-effect 2, Want-another-run 2.
Good: the yard drop reads (deckhand at the pin, sag ~57 f, fall); the flooded hold reads (jet, rising water, bubbles); trim after the magazine is legible (0.070 rad over ~2.5 s, pooling, drift); boarding confirms on the same frame; every sim event has a sound.
Blocker 1: overboard on a generated ship soft-locks the hero: overboard() returns him to left+40, floorY-60 = inside the solid bow hull; pushed out onto the sea at (36,282) forever (caps/ship-overboard f130-f260); 17/200 bot runs end stranded. Fix: haul him back to the nearest standable deck spot on that side.
Blocker 2: enemies cannot move around the ship: only 8/400 foes ever reach an idle hero at the boarding spot in 60 s (77/100 ships a refuge): foes stop at a 16 px crate, hop targets only platforms (bows, castles, crates are solids), foes spawned in a hold never leave it. Fix: hop/drop onto solid tops; the crate stair and hatch as a route; a foe-reachability pass in verify.
Major: the waterline sits under the keel (WATER 288 below the hold floor 282); the hold floods to ~208, 80 px above the drawn sea; bodies splash at seaY 262, 26 px above it. Fix: waterline ~mid-hold, one constant for sim and render, flood stops at the outside level plus trim.
Major: the distant ships are two flat rectangles scrolling 1:1. Fix: reuse the arena silhouette, vary per seed, ~0.2x parallax.
Major: rolling barrels have no sound and no animation. Fix: roll frames by distance, a rumble by |vx|, thuds on wall, drop, shove.
Major: ships do not create different decisions: every fireship is bow-waist-waist-stern 520 px with no mast (no yard entry, 60/60 bow-only); same roster order per type; the merchant yard entry is a trap (yard cut 69 f after boarding in 42/60). Fix: a fireship mast and a breach option, roster drawn by the PRNG, a post-board grace.
Minor: breach entry 23 px from a foe (hurt within 1 s in 13/45 warship, 7/55 ghost; keep it >= 60 px from spawns); a breach floods nothing (slow leak or call it a gunport); bow icon reads as a pencil, breach as a cannonball; ghost hero silhouette nearly invisible; idle drift on the trimmed deck plays footsteps (braced lean pose, scrape sound); on a ship the won phase respawns the crew (hold a victory state).

# G3 feel review, pass 2

Verdict: FAIL. Responsiveness 4 (carried), Readability 3, Weight 4 (carried), Parry 4 (carried), Cause-and-effect 3, Want-another-run 3. Two blockers.
Closed: overboard (0/200 bot runs end outside the hull); idle refuge at the boarding spot (hurt within 60 s on 94/100 ships); the waterline (one constant; flooding to 239.9 at the low end; a breach leaks); distant ships at 0.19x; rolling barrels (sound, turning hoops); decisions (fireship yard 47/60, breach 8/60; crews per seed; 0 hurt within 1 s of boarding; breach landing >= 62 px from foes); minors (icons, ghost outline, scrape, a taken ship holds).
Blocker 1 (new): the game freezes when storm-witch, fog-shade or marine-officer dodge a shot: their sprites have no `dodge` tag; frameAt throws inside frame() and the loop stops. Fix: map dodge to hop where missing; a verify test that every state maps to a tag the sprite has.
Blocker 2 (pass-1 blocker 2 not closed): foes fail to carry out routes the graph says exist: hop loops (warship 1: a 4 px deck stub beside the hatch zeroes vx; 12+ hops from one spot on many idle spots; ~50% of hops land below target; leaps across a 40 px hatch fall in); foes stuck inside the hull (a 6 px gap between bulkhead and stair; body separation pushes into solids); skilled bots clear 0/10 cogs; warship yards still refuges on 18/33 spots. Fix: re-aim vx after touching a wall or launch only where the body clears the lip, lift the leap vx cap; no deck stub or gap narrower than a body in shipgen; separation never pushes into a solid; a foe denied the ratlines takes the other, cuts, or shoots; verify every nav edge with a real foe body.
Minor: seaSplash drawn at floorY+10, below the sea; the hull below the waterline looks dry (tint it); the yard entry is still often a trap (cut 80 f after landing); foes land on top of the hero on a narrow yard.

# G3 feel review, pass 3

Verdict: FAIL. Responsiveness 4 (carried), Readability 3, Weight 4 (carried), Parry 4 (carried), Cause-and-effect 3, Want-another-run 3. Two blockers.
Closed: freeze on dodge (every sprite has every state's tag; forced dodges render); hop accuracy (57/5537 up-hops below the lip, 0/376 leaps short); bodies shoved into the hull (0 foe-frames in 120 idle-hero runs, 0 hero-frames in 276,849 bot frames); idle hero at the boarding spot (hurt within 60 s on 120/120 ships); pass-2 minors (seaSplash at the sea line, hull tint, no yard cut before 260 f in 110 yard entries, closest yard arrival 22.5 px). "Skilled bots clear 0/10 cogs" reclassified as crew balance (2/10 on the flat deck): G2/G5.
Blocker 1: foes reach their landing but cannot stay on it: 61/120 ships have a foe hopping 10+ times in 60 s against an idle hero at the bow; 2365/5922 landings followed by a fall within 30 f (1895 shoved off by separation, 1729 walk-offs). (a) bow hatch: the forecastle's only way up is a 20 px foot between castle face and hatch; the proven leap takeoff is the hatch lip, foe overshoots, lands beside a parked musketeer and is shoved back into the hatch every ~38 f (fireship 5000, merchant 5008). (b) forecastle crowd: the 4th foe's waiting slot lies past the castle end; the plank-end guard checks platforms only, not solid tops (warship 5005). The tests pass because a landing shoved off a frame later counts as success. Fix: hatch >= 40 px from a castle face or a crate step; shove() never moves a grounded body to an x without ground; waiting slot clamped to the hero's surface incl. solid tops; takeoffs >= 8 px in from a drop lip (or proven from a walk-in); no hop whose landing is within 26 px of a standing foe; test: 100 ships, idle hero at the bow, no foe > 6 hops in 60 s, < 5% of landings fall within 30 f.
Blocker 2: ratline flicker and creak spam under the upper yard: a deckhand at the foot of the lower ratlines flips climb/move every frame (1709 flips, 1711 climbStep sounds in 60 s, merchant 5015); 34/190 yards show it, 21 of the 32 refuge yards. Cause: heroUp only counts the yard at this ratline's head; climbLost not reset on a new climb; climbStep pushed on entry; a rope-cutter whose pin is not on his surface never routes to it. Fix: reset climbLost on a climb start; hero "up" when p.y <= the ratline head; noClimbUntil after a give-up; climbStep only on real progress; route a cutter to his pin; test: idle hero on every yard of 100 ships is hurt or dropped within 60 s, no foe flips more than twice a second.
Major: the fog-shade backstab teleports into the hull (5 incidents in 200 boardings on ghost ships, ~7 s inside a castle block). Fix: choose x only where the body clears solids and a surface exists at the hero's y; else the hero's other side; else cancel the vanish; test with fog-shade crews on ghost ships.
Minor: the tint below the waterline reads as grey fog (0.3 alpha sea2); use sea4 at ~0.45.

# G3 feel review, pass 4

Verdict: FAIL. Responsiveness 4 (carried), Readability 3, Weight 4 (carried), Parry 4 (carried), Cause-and-effect 2, Want-another-run 2. One blocker, caused by D059.
Closed: pass-3 blocker 1 as written (0/120 repeated hops by a stricter key; 1/6458 falls after landing; 0 shoved off, 0 unplanned walk-offs; bot falls within 0.5 s 3/789); ratline flicker (0/190 yards; creak ~5/s only while gaining height); fog-shade inside the hull (0 frames in 80 ghost boardings and 579,088 bot frames); hull tint; the loop bar is honest about loops.
Blocker: the crew stops coming. Rope-cutters and gunners stand at the first lip; the hold is a refuge. (1) A walk-off drop cannot be finished: past the takeoff by 1.5 px he is re-aimed back to it, and the edge rule stops him; the graph proves the drop by walking off at a steady 0.9 (older bug, the shoves used to finish it). Boardings with a foe 5 s+ at a lip 15 -> 37; idle hero untouched on 32/422 surfaces (21 before). (2) Shooters and lobbers with the hero in sight skip the route and now stop at the first edge (never attack and still 30 s+: storm-witch 37, grenadier 31, musketeer 24, cook 18). (3) Two foes heading for one takeoff hold each other off (cog 5014, 60 s, 24 px apart). Bot: 44/100 boardings time out (10 before), wins 15 -> 6; 1/50 aboard vs 12/50 on the flat deck. Fix: (a) fly the walk-off as proven: past the takeoff in its direction counts as at it, hold want = walkOff until airborne (cap ~20 f); (b) shooters/lobbers take the route whenever they cannot fire from where they stand; (c) a foe whose first move is another's takeoff gives way 26 px short; (d) test progress: idle hero on every surface of 100 ships hurt within 60 s, no foe still 20 s without attacking while a route exists, bot timeouts <= 10/100.
Major 1: yard refuges partly fixed (hurt/dropped on 185/190 yards); the cutter picks the wrong yard (yardOver ?? his own: an upper yard whose pin is out of reach); 409/753 pins sit over a hatch so the pin's deck resolves to the hold. Fix: pick the yard whose pin is in range; pin deck = any surface within cut range at pin height (or pins over solid deck).
Major 2: the loop test passes on a frozen crew; add the arrival checks.
Major 3: foes stack at lips (two within 8 px in 15.5% of bot frames, 0.7% before); keep <= 2% as a test threshold.
Minor: the shade's backstab comes from behind in 147/519 appearances, 154 in place (33 more than 60 px away): try the nearest fitting spot within 40 px, else cancel into recovery; the hull tint leaves a dark slab under the keel (stop at the hull outline); merchant-guards idle 52 s at 27 and 53 px from an idle hero (G2 attack conditions).

# G3 feel review, pass 5

Verdict: FAIL. Responsiveness 4 (carried), Readability 3, Weight 4 (carried), Parry 3, Cause-and-effect 3, Want-another-run 3. One blocker, caused by D063. (Measured at a git-archive snapshot of e0d7b18; the uncommitted G4 edits then in the tree raise hero-inside-foe frames from 3.9% to 9.9%.)
Closed: walk-off drops (0/100 boardings stuck 5 s+ at a lip); bot stalls (4/100 timeouts, 18 wins, 0 idle stints); idle hero at the bow (7/459, all in a lane behind the front man); yards (189/190 full crew, 190/190 lone deckhand); loops 0/120, falls 5/4811, hurt within 60 s on 120/120; ratline flicker 0/190; shade inside the hull 0 (in-place strikes median 17 px, 0/132 over 60 px); wet hull tint follows the bow outline.
Blocker: turn rotation deadlocks the crowd. A standing hero (hp kept): 60/100 boardings have a 10 s+ stretch with a foe ready in reach and nobody attacking (median longest 44.3 s; before D063 0/100); crowd attack rate 0.35/s (1.04 before); parry-only bot 31/100; hero pinned at the bow "dead air" 54.3% of frames (7.8%). Cause: the blade-turn rule counts any foe on the hero's level with cooldown 0 within ai.attackDist and an older lastMelee; for shooters attackDist is the gun range (musketeer 190, witch 160, gunner 999) and lastMelee is never, so after one swing they block every blade forever, and the shot-yield rule blocks their shots in turn. Fix: use the foe's own blade reach (a non-ranged, non-rope-cut attack, |dx| <= reach[1] + 6); same for the shot-yield rule; exclude a foe whose chooser would not pick a blade at his distance; a watchdog lifting both rules after 90 f with no attack start while a foe is ready; test: standing hero on 100 ships never sees a 5 s gap with a foe ready, crowd attacks >= 0.8/s.
Major 1: crushes and helpless shoves are silent, unanimated teleports that pile and jitter bodies (skilled bot: 128 in-control + 53 helpless edge pushes on 40/100 boardings, worst 65; standing hero: 610 sideways pops of 6+ px per minute vs 58; a parried shade flips 172<->197 every frame in the deathblow window, ghost 9016 f396-418); the +-4 px footing rule lets a foe on a crate step stand inside the hero (3.9% of frames). Fix: a crush is a sideways kick (~2 px/f over 6 f) with a stumble pose and a grunt/scrape, a crushed or helpless body is not shoved back for 20 f; hero and foe keep apart on any footing within 16 px when centres are under half a body apart; tests: hero inside a foe < 0.2% of frames, no foe pops 5 times within 1 s.
Major 2: the tests check stillness by definitions the frozen crowd passes (stacking counted only on the same footing: 2.2% in bot play by a 16 px measure; 10.1% with the hero pinned). Add the attack-rate test; count piles on any footing within 16 px.
Major 3: the deck gun does almost nothing aboard (27 skilled boardings with a gunner: 2 shots, 0 turns; hero in reach 560/38,741 gunner frames; warship guns at x80 facing the stern beside the bow boarding spot). Fix: guns >= 120 px from the boarding spot or facing it; a manned gun swings round; the queue rule does not pull a gunner off his gun while the hero is in its reach.
Major 4: aboard is lethal for a newbie (97/100 lost; skilled 78 lost); recheck crowd tokens or a first-boarding crew of 3 before G5 tunes runs.
Minor: 4/500 ships spawn 3 foes; 6 post pairs only 22 px apart; the shade comes out behind 184/555 (search 40 px both sides, prefer behind, before striking in place; 5 appearances on no planks); one hop loop from an off-graph spot (cog 5010); 7 foes wait 40 s+ in a lane behind the front man (step back to a rank on the other side or hop a crate); empty untracked refuge3b.ts and .claude/launch.json in the repo root.

# G3 feel review, pass 6

Verdict: FAIL. Responsiveness 4, Readability 3, Weight 3, Parry 4, Cause-and-effect 3, Want-another-run 3. One blocker, caused by the D065 crush change. (Measured at a snapshot of e4f1b09.)
Closed: the frozen crowd (standing hero: 10 s+ freezes 60 -> 1, attack rate 0.35 -> 0.96/s; defending bot 1.16/s); body pops (610 -> 10.4/min standing, 38.6 -> 1.2 in bot play, jitter 33 -> 0, bot edge pushes 187 -> 3); piles (hero inside a foe 9.9% -> 1.35%, two foes 15.9% -> 1.0%, stacked 2.2% -> 1.0%); posts (0 pairs under 26 px, nearest 91 px from boarding); all pass-5 regression checks (loops 0/120, falls 2/8372, idle hero at bow hurt 120/120, lips 0, yards 189/190 and 190/190, ratline flicker 0/190, shade in hull 0, shade behind 44%, bot timeouts 3/100).
Blocker: the crush "stumble" locks foes in a hurt pose and plays a scrape every frame. The pass runs every frame two grounded bodies are within 8 px; "edge at his back" probes groundBelow(m.x +- 12, m.y - 1), which reads a higher crate behind him as an edge, and the high bow rail stops the kick; the bodies stay inside each other and he re-enters hurt (stateT 0) with a scrape every frame. Skilled bot: 35 scrapes/min, 6/100 boardings with 20+ in 1 s (worst 101), foes held in fresh hurt 60+ f on 4 boardings (longest 4.8 s); standing hero: 459-646 scrapes/min, held up to 52-56 s on 15-16% of boardings. No voice limit: a buzz of up to 120 scrape voices a second. An exploit (back to the bow or a crate step and the crowd stops fighting) and it breaks the meaning of the hurt pose. Fix: crush only toward a real drop (probe from above the body, a dry run of shove; if blocked kick the other way or let them overlap); 30 f immunity after a stumble (no re-crush, no state reset, no scrape); one scrape per stumble; test over 100 standing-hero and 100 bot boardings: no foe in hurt with stateT <= 1 for 30+ frames, <= 2 scrapes/s, hero inside a foe < 0.5%.
M1: hero inside a foe 1.35% of skilled-bot frames; D065's explanation (single crate steps) is wrong: 1518/1530 frames are on the same footing, 419 with the foe held in the crush hurt, 222 within 40 px of a hull end. Fix: after the blocker, test bar 0.5%, same footing and steps reported separately.
M2: the gun rule deadlocks the crew: a manned gunner walking toward his gun against three men queued for the takeoff he stands on (warship 5006 and 5015: 0 attacks in 60 s, queueT 217 and 597 vs patience 45; the only 2 of 369 warship surfaces that are full refuges). Fix: a gunner whose way to the gun is blocked by men queued the other way gives up the gun until they pass (or they swap); test: idle hero on every surface within a gun's reach attacked within 20 s.
M3: the deck gun is still mostly scenery (skilled bot, 100 warships: 10 shots, 0 turns; hero in reach 1.6% of gunner frames). Does not block "ships as levels", but g3.tag-cannon promises "cannons rotate and fire". Fix: a forecastle or waist gun facing the bow 70-180 px from the boarding spot on at least half of warships; gate: >= 1 shot per 3 warship boardings, >= 1 turn per 10.
M4: newbie aboard 0/100 won, skilled 15/100. Not a G3 block; should be the entry bar for G5 (e.g. newbie wins >= 20% of first boardings, measured after the crush fix).
Minor: broken men never resolve (an unfinished man at 0 hp falls dead after ~300 f with his own fall and sound; a grenadier does not throw with the hero inside his own blast radius; a walking foe may pass a staggered body); one-pixel crate seams (module crates 13 px, stair/pit crates 14 px: 182 hop edges between footings 1 px apart on 60/500 ships; one crate-height constant); 4/462 foes idle at the bow; 4/500 ships with three-man crews; shade overhang 22/428 (cosmetic); merchant 5013 yard 345-405@50 still neither hurt nor cut; the crowd test copies readyBlade and the jitter test cannot see a man frozen in hurt (add the held-in-hurt check); .claude/launch.json untracked.

# G3 feel review, pass 7

Verdict: FAIL. Responsiveness 4, Readability 3, Weight 4, Parry 4, Cause-and-effect 3, Want-another-run 3. One blocker, caused by D068's deep push (DEEP 13, PUSH_DEEP 4); two majors also from D068. (Measured at a snapshot of 95faf98, with A/B copies.)
Closed: the pass-6 crush blocker (scrapes 35 -> 5.7/min bot, standing 459 -> 4.3; worst second 101 -> 4; foes held in fresh hurt 60+ f 0 over 400 boardings; the stumble reads as one stumble); the frozen crowd with broken men (standing hero 10 s+ stretches 12 -> 0, attack rate 0.95/s standing, 1.14/s defending; whole-crew freezes in bot play 3 -> 0); M2 gunner deadlock (warship 5006/5015 hurt at f437/f81); g3.tag-cannon judged met (per 100 bot warships shots 10 -> 18, turns 0 -> 6, hits on the hero 4; a hero staying at the boarding spot takes 947 shots, first at median 1.6 s; the gun now does a job: it punishes staying at the boarding spot); crate seams (0/100 ships); pass-6 regression checks hold (posts, lips 0, hop loops 1/120, falls 4/7942, yards 189/190 and 190/190, ratline flicker 0, shade in hull 0, shade behind 257/512, bot timeouts 0/100). Newbie aboard (M4) deferred to G5: acceptable, but write a G5 entry bar into PROGRESS (e.g. skilled bot >= 35% of first-node boardings, newbie under 25%).
Blocker: the deep push makes bodies, the hero included, snap and swap sides. A/B (pass 6 / now / PUSH_DEEP 2): hero ground jumps >= 6 px bot 0.2 / 13.1 / 0.5 per min, standing 3.9 / 17.6 / 1.9; hero/foe flip-flop runs bot 0 / 9 / 0, standing 56 / 83 / 0; foe pops bot 1.2 / 13.7 / 2.4, standing 10.4 / 64 / 17.3; foe jitter bot 0/5/0, standing 58/130/58; in-control foes pushed off an edge bot 2 / 32 / 2; idle hero on the bow platform never hurt 3 / 8 / 4 of 91. What it bought: hero inside a foe 1.54% -> 0.98% (the lead's 0.5% does not reproduce). Fix: separation never flips a pair (cap the push to the remaining gap on each body's own side); against a wall or rail move only the free body 2 px, never double-push the hero; resolve deep overlap after a hop in the hop (land beside); tests over 100 bot boardings: hero ground snaps <= 1/min, foe pops <= 3/min, flip-flops 0, inside <= 1%; the 30-boarding jitter bar back to <= 1 and counting the hero too. Assert the overlap and pop bars together (one can be bought with the other); put the 100-boarding probe in verify.
Major 1: the grenadier standoff (no throw inside his own blast): between 40 and 54 px he only picks the grenade, the clause refuses it, idealDist [50,110] keeps him still: 10 s+ stretches on 13/67 boardings, worst 40.5 s; whole crew frozen 5 s+ on 9/100 standing-hero boardings. Fix: idealDist [58,110] (he backs out of his own blast), the hanger inside 40 px; test: no grenadier still and not attacking 40-56 px from a standing hero for 2 s+.
Major 2: new bow standoffs. (a) The chaser's crew place (232) sits on the queue's line to the hatch takeoff (202) (warship 5007: 1 attack in 60 s); queueStuck needs a waiter at 45+ but queueT cycles around 36. Fix: keep the chaser and its crew place out of takeoff queue spans, or use the peak queueT over the last second. (b) The bow platform (50-90 @ 136): idle hero never hurt in 60 s on 8/91 ships; the crew lines up 24-25 px apart, each with goingTo set and blocked by his neighbour; nobody hops. Fix: a foe blocked on the way to his takeoff by a man not going to the same takeoff swaps places or takes the next takeoff, or a melee foe swings up at a hero one hop above; test: idle hero on every bow platform of 100 ships hurt within 20 s.
Minor: the "laid round" gun branch never fires (0/97); the chaser always lands at start+164 (165/200 warships): pick its x with the seeded RNG; a barrel 14 px before the muzzle on 43/191 warships is blown by the first shot (keep powder out of the gun's line, or make it read as the crew's mistake); state the definition next to every pile/pop number; bot frames per 100 boardings 113k -> 91k and dead air 9.2% -> 15.2% (watch); carry-overs (4/500 three-man crews, merchant 5013 yard, shade on no planks 33/512, two guards idle 45-51 s at 34 px, .claude/launch.json untracked).

# G3 feel review, pass 8

Verdict: PASS. Responsiveness 4, Readability 4, Weight 4 (carried), Parry 4 (carried), Cause-and-effect 4, Want-another-run 4.
- The pass-7 blocker and both majors are closed. One new major (a gunner frozen as a statue on about 4% of warships); no new blocker.
- Measured at a copy of 01103fb. My probes (p5g3, p6g3, p7g3) reproduce every line of the lead's p8g3/final.txt. tests/aboard.test.ts 13/13; check-ships 1000/1000 both ways.

Scores:
- Responsiveness 4. Separation no longer moves the hero.
  - Standing hero: of 150 grounded 6 px+ jumps, 107 are overboard returns and 43 are hurt slides; none come from separation. At pass 7 the same probe found 1582 move-to-move snaps.
  - Bot: 0.4 jumps a minute (was 13.1). The hero is moved at most PUSH_MAX a frame.
- Readability 4.
  - Hero inside a foe 0.55% (was 0.98%); only 1 such frame is within 40 px of a hull end (was 402).
  - Flip-flop runs 0/0 (was 9/83). Foe pops bot 0.6/min, standing 0.3/min (was 13.7 and 64). Jitter 0/0 (was 5/130).
  - The grenadier's hanger windup reads as a raised cleaver held 18 f or more before the strike.
  - Held back from 5: piles of foes on foes on the hold stair (minor 1).
- Weight 4, Parry 4: carried; 01103fb touches no player, attack or hit-feedback code.
- Cause-and-effect 4. The grenadier backs out of his blast or draws his hanger (worst still stretch 1.1 s standing, was 40.5 s). A gunner gives way to a stuck queue. The bow platform is climbed. Minus: a silent, motionless gunner on 8/200 warships.
- Want-another-run 4. No safe corner left; the stern castle gives cogs a second high ground the crew climbs.
  - Idle hero hurt within 60 s on 120/120 ships (seeds 5000) and 118/120 (seeds 7000).
  - Bow platform hurt on 91/91, median 3.2 s. Warship boarding spot hurt on 100/100 (5000) and 100/100 (6000).
  - Skilled bot wins 16/100 aboard, median 23.1 s, 0 timeouts.

Closed: pass 7 → now, same probes, same seeds.

| Measure | Pass 7 | Now |
|---|---|---|
| Hero 6 px+ jumps, bot | 13.1/min | 0.4/min |
| Hero 6 px+ jumps, standing | 17.6/min | 1.5/min, none from separation |
| Flip-flop runs, bot / standing | 9 / 83 | 0 / 0 |
| Foe pops, bot / standing | 13.7 / 64 per min | 0.6 / 0.3 per min |
| In-control foes pushed off an edge, bot / standing | 32 / 6 | 2 / 1 |
| Hero inside a foe | 0.98% | 0.55% |
| Crush jumps of 11 px+, bot | 38 | 0 |

- Major 1 (grenadier): 2 s+ stretches 15 → 0, 10 s+ 13 → 0. Whole crew frozen 5 s+ 9 → 4, all false positives (three broken men in stagger, one grenadier mid-attack).
- Major 2: (a) warship boarding spot never hurt 0/100 and 0/100; (b) bow platform never hurt 0/91 (was 8/91).
- Minors: the dead gun branch is removed; the chaser has seven seeded spots; a barrel in front of the gun on 2/200 (was 43/191); definitions sit next to D071's numbers; the G5 entry bar is in PROGRESS.
- Regressions checked:
  - hop loops 0/120 (seeds 5000) and 2/120 (7000);
  - falls after landing 1 and 0;
  - crew idling: standing 0.98 starts a second, worst 5.1 s; defending worst 4.3 s (was 2.9), a small drift to watch;
  - refuges: 1 yard (merchant 5013, carried over);
  - no fresh hurt held 60 f+ in 300 boardings;
  - cogs after the stern mirror: 1000/1000 pathable, the stern castle meets the stern hull with no gutter.

Major: a gunner stands as a statue 7 px short of his place, and the gun never fires.
- Evidence: with the chaser at x146, the gunner's place is x162, past the deck's end (solid 40-160@200, stair hole 160-202). The lip rule stops him at 155.1, which is 6.9 px off; atGun needs < 6.
- Count: 8/200 warships (all with the gun at x146). loops2 "stalled 20 s+": 0+0 → 1+3, all chainshot-gunners at (155,200). gunq stuck 3 s+: 1 → 4.
- Cause: the chaser spots check standable at the gun, not at the gunner's place, and exclude hatches but not holes.
- Fix: filter the spots by standable(x - facing*16) and keep them off holes, or put the place on the deck side. Test over 200 warships: the place is standable, and with an idle hero no man stands still 20 s within 12 px of it while the gun is silent.

Minors:
1. Foe-on-foe stacks after a crush stumble: 1.01% → 1.73% of bot frames (1034 of 1532 frames within 15 f of a stumble). Fix: skip only the stumbling man's shove; his free partner still gives way at PUSH_MAX. Bar ≤ 1.0%.
2. Crush scrapes up in bot play, 5.7 → 8.4/min; worst second 4 → 8. Fix: a global scrape voice limit, one per 8-10 f.
3. Hop-backs onto a crowded bow: ghost 7003 and 7012, a deckhand pushed off the bow step hops back 4-5 times in 60 s. Watch it.
4. The barrel rule measures from the gun's centre, not the muzzle (gun.x + facing*22): warships 9131 and 9161 still have a barrel 28 px in front of the muzzle.
5. The gun fires less at a hero waiting at the boarding spot (947 → 589 shots standing, likely the 600 f yield); bot play is up (18 → 21). Watch it.
6. D071's numbers: exclude overboard returns from "hero jumps, standing"; the test comment says inside 0.27% and the table 0.55%: name which definition each uses.
7. Newbie aboard 4/100 → 0/100 (skilled 15 → 16): falls under the G5 entry bar.
8. Carried over:
   - 4/500 three-man crews;
   - merchant 5013 yard;
   - two merchant-guards idle 45-51 s at 34 px;
   - shade on no planks 8/481;
   - .claude/launch.json and scripts/run-bot.ts untracked.
