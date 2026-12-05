# G2 feel review, pass 1 (feel-critic)

Verdict: FAIL. Responsiveness 4, Readability of threats 3, Weight of hits 4, Parry satisfaction 4, Cause-and-effect clarity 3, Want-another-run 3 (no G1 allowance).

Silent read test: 32/32 forced attacks named correctly from silhouette and windup (hidden-code sheets). Caveats: novice whirl and slam close in silhouette (told apart by tint); shade backstab windup outside the crop.
Unparryable flash: pass (glint, 14-frame tint, hot point; no HUD icon). Enemies use systems: barrel shot, rope cut, cannon shots work; overboard by enemies never happens in play. Newbie bot 9.9%: pass. Metrics vs recordings: fail (group deaths are not only a bot limitation).

Blockers
- B1: the finisher locks the hero while other foes keep attacking (trio 452-519, dies at 517); probe: 15/56 skilled and 15/45 expert deaths within 70 frames of the hero's own finisher in the officer/grenadier/iron-marine group. Fix: invulnerable from finisher start through slow-mo; foes start no attack until finisher end + 12.
- B2: kettle spam in groups with no landing marker: 107/192 skilled-bot hits against cook/guard/deckhand are kettle splashes; something is thrown every 60-70 frames in the five-foe group. Fix: landing shadow from release (also grenades), group ranged cooldown >= 90 frames, no ranged start in the last 20 frames of a melee windup.

Major
- M1: hero lost in a group (shares colours with deckhand/grenadier/duelist, overlapped from both sides). Fix: 1 px light rim on the hero, waiting foes keep their side.
- M2: the deck gun detonates its own barrel at x 372 (in the muzzle line); cannon tests hide it by clearing barrels. Fix: move it, test in the real layout.
- M3: rope-cut windups glint in the parry colour; parrying does nothing. Fix: tell on the sling knot, shadow from the first windup frame.
- M4: enemies never throw the hero overboard in play (0 in 60 witch fights, 197 gusts). Fix: capture, AI prefers gust near the rail.
- M5: bot answers every unparryable by jumping forward, so witch/gunner metrics mislead (expert worse than skilled). Fix: an `answer` field in attack data used by the bot.

Minor: whirl/slam silhouettes; grenade windup close to idle; gun never elevates; shade dark on the bulwark; toll wave thin; hex bolt draws a musket tracer.

# G2 feel review, pass 2

Verdict: FAIL. Responsiveness 4, Readability 3, Weight 4, Parry 4, Cause-and-effect 3, Want-another-run 3.
Closed: B1 (0 hits/deaths within 70 f of 236 hero finishers), M3 (knot glint, unparryable), M5 (answer field; witch 40% to 88%). Ranged pacing holds (min and p10 gap 90 f). Hero rim visible.
Blocker B3: threats with different answers land on the same frames: the windup guard checks ranged starts, not arrivals. Marine trio 29/51 ranged/blast hits with a melee impact within 12 f; monk trio toll wave and backstab both reach the hero at t391 (seed 1). Fix: a group scheduler that books every attack's impact frame (melee landing, kettle landing, wave arrival at the hero, grenade blast) and refuses starts within 24 f of a booked impact; test over 60 seeds per trio.
Major: kettle aims at the chest, shadow marks the floor past the hero (12 px off at 140 px); marker is 2 px dark on dark planks. Major: overboard never happens in play (witch always blows inward; 0 in 480 fights). Major: roundshot rolls the deck and blows the main-deck barrel at x110 in 47% of gunner fights. Major: the gust shows danger red but the answer is the parry button (brace), and the brace has no event, sound or spark.
Minor: foes still stack into one mass (14 px spacing vs 30 px sprites; both sides of the hero 40% of frames); the group bot only answers the nearest attacker; monk trio 0% for every bot level.

# G2 feel review, pass 3

Verdict: FAIL. Responsiveness 4, Readability 3, Weight 4, Parry 4, Cause-and-effect 4, Want-another-run 3. No open blocker: B3 closed (0 threats within 24 f of another foe's threat across 2256 arrivals in four group fights over 60 seeds), kettle consistent (lands at the feet; expert hit by 20/209), roundshot no longer blows barrels, brace has sound/dust/spark.
Major: foes still a blob (closest-two median 16-17 px; under 22 px in 82-91% of multi-foe frames): waiters stop where they stand when approached and bodies only part to ~16 px. Fix: step back into rank and guard; keep the 28 px gap; test median closest gap >= 24 px.
Major: kitchen trio unwinnable (expert 2%): 175 puddle bites, 23 spike, 20 kettle; three answers on 30 px of deck. Fix: puddle 60 f, half-width 10; cook lobs only from >= 60 px and not while another foe is in contact; bot steps out of puddles.
Major: the gust tell still draws the red point and plays the danger sound. Fix: wind-coloured pulse, no danger sound.
Major: overboard rare in normal fights (1/60 newbie vs witch). Target >= 10% of newbie witch fights.
Minor: whirl's later hits not booked (23 overlaps in 60 monk fights); gun top is a safe spot and a 0-HP gunner below can't be finished; kettle shadow hidden under the hero's feet; bot runs into its own cut cargo and never leaves puddles.

# G2 feel review, pass 4

Verdict: FAIL. Responsiveness 4, Readability 4, Weight 4, Parry 4, Cause-and-effect 3, Want-another-run 4. No blocker.
Closed: blob spacing (closest-two median 26.0 px, 0% frames under 22); kitchen trio (expert 63%, skilled 30%); D033 lone cook accepted (a back-step from frame 20-54 of the kettle always clears it; shadow visible from release); gust no red, no danger sound; overboard 17/60 newbie witch fights; whirl booking (2 within 24 f, 0 within 12 f in the monk trio); raised decks: 12/13 types reach a still hero in 1.6-9.9 s; hop 14 f with sound and dust; bell swing 2.
Major M1: cross-deck musket shot draws flash and tracer at musket height (y~195) while the ball flies at y=174 and hits the chest (musket-up f94-f99). Fix: send the ball's real y in the shot event, draw from muzzle to aim, or climb the ball from the muzzle.
Major M2: chainshot gunner can't hit a hero on a raised deck (0 hits from 181 shots); roundshot under, chainshot over; on the main deck x<198 untouchable (roundshot dies after 200 px). Fix: aim the barrel at the hero's deck height; when no shot can reach, leave the gun for the rammer; stalemate test.
Minor: bot answer timing (kettle answered at windup though aim locks at release; whirl back-off ends at first impact + 6; hazard check skipped while a plan is queued: 50 damage from own cut crates). Monk only tolls in a group (8 tolls, 0 swings in 900 f). The yard is a refuge from 11/13 types. Marine trio 7 threats within 24 f (maybe grenade landing vs blast). Shadow end ticks share the hero rim colour.

# G2 feel review, pass 5

Verdict: FAIL. Responsiveness 4, Readability 4, Weight 4, Parry 4, Cause-and-effect 3, Want-another-run 4. No blocker.
Closed: M1 musket line (flash, tracer and ball on one rising line, musket-up/0053-0057); marine trio scheduler (0/268 within 24 f); warm shadow ticks; bot hazards (0 damage from own cut crates, 0 from yards); M2 reach (forecastle 7.9 s, poop 2.3 s, far deck 3.5 s); monk toll spam reduced; lobs reach the yard (cook 1.7 s, grenadier 2.6 s).
Major M3 (regression, D035): the gunner abandons his gun from frame 1 (hero starts 270 px from it); 0 cannon shots in 80 skilled/expert fights; shuttles gun-hero 153 times vs newbie. Fix: leave only after the hero has been out of reach >= 90 f and is not approaching; return when the gun is nearer; test >= 1 cannon shot in >= 80% of skilled fights.
Major M4 (G3 hurting G2): the witch's halyard cut crushes the newbie in 18/20 fights; newbie 1/60 vs witch with yards, 6/60 without; overboard 20 -> 39. Fix: foe-cut yard sags 40 f; no yard pick while the hero is hurt or within 60 f of an overboard return; newbie >= 10% vs witch.
Major M5: the musket aim pose is always level; on a cross-deck shot it points at the forecastle wall, then the ball rises 22 px. Fix: tilt the barrel by the slope during the aim, or a faint aim line to aimY.
Minor: yard refuge (10/13 types never touch a hero on the yard; rope-cutters never drop him); damage-2 blows flagged light (no heavy feedback); bot whirl answer ends early (57/64 whirl hits are rehits); blade cuts the halyard anywhere, not only at the pin (17/320 skilled fights, also mid-air); chainshot ("stay") drops the yard on a hero who stays; monk still mostly tolls (513 tolls / 68 swings).

# G2 feel review, pass 6

Verdict: FAIL. Responsiveness 4, Readability 4, Weight 4, Parry 4, Cause-and-effect 4, Want-another-run 4. All 4, two majors open, no blocker.
Closed: M3 gunner (>= 1 cannon shot in 88% skilled fights, spawns at the breech; newbie 18 / skilled 73 / expert 97); M4 witch (newbie 6/60 with and without yards); M5 aim line (musket-up 0012-0054); halyard cuts (blade within 34 px of the pin only, no foe shot parts one, 0 crushed heroes in 640 fights); heavy feedback on damage-2 blows; monk trio (266 tolls / 83 swings, expert 85%, skilled 55%); scheduler 0 within 24 f; newbie 23.3%; whirl bot answer declined, reason accepted.
Major M6: the yard is still a refuge (10/13 types never touch a still hero on it in 20 s); the deckhand's yard drop never fires in play (he waits 112 px from the pin, cuts only within 64). Fix: a rope-cutter with the blade turn walks to the pin; test with no teleport: a still hero on the yard dropped within 6 s on >= 5/6 seeds.
Major M7: the cook's cleaver at 2 damage is unread (20 f windup, light trail, light telegraph volume) and D038 gives no reason; same mismatch for bell swing, backstab, rammer (22 f windups for 2 damage). Fix: chop back to 1, or every 2-damage blow gets >= 30 f windup, the heavy glint and 0.9 telegraph volume.
Minor: press-in dead air (gaps > 3 s with no foe strike 22 -> 70 in the monk trio; drop the promise when a foe stands between or after 90 f); gunner opening shot at a hero out of reach (start the leave timer at leaveAfter, fire only in reach); heavy hits on the hero change only the spark (heavier hurt sound, +2 f hitstop, shake 0.7); whirl "jump" answer does not work at the rail (rehits miss an airborne hero, or drop "jump").

# G2 feel review, pass 7

Verdict: FAIL. Responsiveness 4, Readability 4, Weight 4, Parry 4, Cause-and-effect 3, Want-another-run 4. No blocker.
Closed: M7 (all 2-damage blows are heavies >= 30 f; the four reverted to 1 at 20-22 f); deckhand drops a still hero off the yard at 3.8 s on 6/6 seeds, 11/13 types reach the yard in 1.7-7.3 s; climbing one at a time, no stuck climber in 78 probes; press-in dead air (no gap over 3 s); gunner opening shot; heavy hits on the hero; whirl at the rail; newbie jump model accepted as fair (old exact jump 28.4%, sloppy [-2,24] 19.1%, early-biased [6,24] 23.4%).
Major M8 (new): the head of the shrouds is a free kill: a hero tapping light at the yard end knocks every climber off, 0 hits taken, 7 types to 0 HP in 10-20 s; monk trio 0/0/0. Fix: climbers ring off light blows and top out with a vault strike, or no climb while the hero stands within 30 px of the head; test: a masher at the head cannot bring a lone duelist to 0 in 30 s unhit.
Major M9: the yard is still a refuge from ranged foes: the witch walks to the pin and freezes (hexcut has no `ranged`, yardTarget refuses); the musketeer's aim slope is capped at 0.4 so balls pass 50 px under the hero, then he idles under him; the grenadier idles after two fizzles. Fix: the pin branch takes only cutters yardTarget allows; a shooter who cannot reach the angle backs off; test: every type touches a still hero on the yard within 8 s on >= 5/6 seeds.
Minor: a foe finishes the climb after the hero left the yard (back down if the hero has been off it 20 f); shroud choice always picks shroud 0 (take the nearest foot); whirl wording (a straight-up jump is still hit; only over the foe clears); report the [6,24] newbie model next to 19.1%.

# G2 feel review, pass 8

Verdict: FAIL. Responsiveness 4, Readability 4, Weight 4, Parry 4, Cause-and-effect 3, Want-another-run 4. No blocker.
Closed: witch reaches the yard (18/18) and raised decks (10/10); climbing back down; shroud choice; whirl wording matches code; musket at 0.6 one rising line; shooters on raised decks; dummies fleeing a yard; newbie margin honestly met but thin (19.4% / 26.7%, gap larger than the margin).
Major M8 (open): the head of the shrouds is still a free kill: an adaptive masher (walks to the head being climbed, attacks every 4 f) kills 6/6 types with light, 8/8 with heavy, almost unhit. The vault strike is a normal attack with a full windup, stopped by a 6 f light. Fix: vault strike startup <= 10 f with armour against light blows; being torn loose costs posture, not HP, and no re-climb for 4 s; adaptive-masher test, light and heavy, 6 seeds.
Major M9 (partly open): the monk never touches a still hero at x 206/274 on the yard (toll waves only hurt on the main deck); the fog-shade's vanish puts him off the yard. Fix: toll weight 0 when the hero is not on the main deck, monk closes to swing; keep the teleport on the hero's plank; test x = 206, 240, 274.
Major M10 (new): the inner lip of a raised deck is a refuge (hero at x 89-100 or 380-391 never touched by any blade in 15 s): waiting under the hero stops within 8 px, the hop needs x <= 96. The gunner never hits a hero at x 400 beside the cannon. Fix: walk to the platform edge minus 6 before hopping; test every x on each raised deck.
Minor: yard-drop capture dummies now walk clear (move them to 240/250); report the mean of the two newbie models.

# G2 feel review, pass 9

Verdict: FAIL. Responsiveness 4, Readability 3, Weight 4, Parry 4, Cause-and-effect 3, Want-another-run 4. No blocker.
Closed: M8 (adaptive masher on 13 types x 6 seeds x light/heavy/mixed: 0 unhit kills of 78 each); M9 (every type reaches x 206/240/274 on the yard, 18/18); hops vs separation (no foe lands inside the hero); newbie numbers reproduced (19.5 / 27.1 / 23.3).
Major M11 (regression, D047): toll waves hit on the yard but are drawn on the main deck (presenter draws at floorY); a wave also runs 147 px each way, past the ends of an 84 px yard. Fix: draw at b.y, end a wave where groundBelow is not its own surface; test that a wave never exists over air.
Major M12 (vault strike): any blow, 8 f windup, no anticipation pose: 25/236 unparryable (flail whirl, guard spike, duelist thrust), 60 at 2 damage; a hero parrying before the top-out is hit by every unparryable one; breaks the 30 f heavy rule. Fix: only parryable blows, 1 damage, light feedback; a 2-3 f hand-on-the-yard pose; test the 30 x 8 sweep.
Major M10 (open): the lip is still a refuge: a still hero at x 96-100 / 380-384 is never touched (the hop goes outward with vx +0.8, peaks past the deck end, lands back on the main deck every ~38 f); the repo test never samples those x; the gunner never touches a hero at x 384-400 from the breech. Fix: hop toward the deck centre, test every integer x; the gunner leaves the gun when the hero stands behind the muzzle.
Minor: a heavy at the shroud head is a riskless stall (posture should not regenerate during the 4 s regrip, so a second tear staggers); vault impacts are booked at the base startup (set the flag before booking).

# G2 feel review, pass 10

Verdict: FAIL. Responsiveness 4, Readability 4, Weight 4, Parry 4, Cause-and-effect 4, Want-another-run 4. No blocker, two majors.
Closed: M12 (210 vaults from 7 types, all parryable plain blows, 1 damage, light; parry from 4 f before to 7 f after the top-out perfect 210/210; grip crouch then windup visible); M10 (every integer x on both raised decks vs all 13 types, slowest 7.7 s; gunner reaches x 380-410 in <= 1.3 s); M11 on the yard and raised decks (153 tolls, no wave over air, drawn on its planks); regressions clean (rammer rule, inboard hops, metrics unchanged).
Major M13 (new): vault strikes skip the group scheduler: 102/435 vaults land within 24 f of another foe's booked impact (70 within 12 f). Fix: hold the climber in the grip pose at the top until his vault clears the bookings; test the trios, 20 seeds, none within 24 f.
Major M14: "torn off twice, broken at the foot" never happens (0/42): regen resumes during the walk and the climb; the tear ignores addPosture's broken result. Fix: no regen from a tear until he stands on the yard; a tear that breaks him staggers him; test two heavy tears -> staggered and finishable, 7 types x 6 seeds.
Minor: toll waves run past the bulwark over the sea (16/80 duel waves, 32/446 in the monk trio). Fix: end a wave at level.left/right.

# G2 feel review, pass 11

Verdict: PASS. Responsiveness 4, Readability 4, Weight 4, Parry 4, Cause-and-effect 4, Want-another-run 4. No blocker or major open.
Closed: M13 (273 vaults in 5 trios x 20 seeds, 0 within 24 f of another booked impact); M14 (42/42 second tears stagger, 42/42 finishers land); toll waves at the rail (0 cross); vault sweep unchanged (210/210 perfect); raised decks every integer x (13/13 types); the yard at 206/240/274 (18/18); adaptive masher (0 unhit kills); gunner beside his gun (12/12); scheduler in four groups (0 under the gap); metrics stable (19.7 / 26.9 / 23.3); trio recording reads as a queue.
Minor 1: one tear freezes the foe's posture for the rest of the fight (torn cleared only on the yard). Fix: clear it when the regrip wait ends or when he lands on the deck.
Minor 2: a climber waiting for his vault turn climbs in place. Fix: a still grip pose while he holds.
Minor 3: climbers walk off the far end of the yard (monk trio at x 212: 105/157 back on deck within 2 s). Fix: stop 6 px short of the plank's end; no drop while the hero is on his plank.
Minor 4: the new routing is slower in places (gunner 1.3 -> 2.2 s; grenadier to raised decks 9.6 s). Fix: none now; add an 8 s ceiling to the every-x test.
