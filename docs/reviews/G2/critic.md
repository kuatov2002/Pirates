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
