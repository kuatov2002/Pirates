# Newcomer playtest 4 (2026-12-07): a fresh-context subagent, no code access, the built-in browser, build b87876f

Conditions (weigh before reading): in the first tab, inputs the tester did not make arrived (the browser reported key presses by the user in that page: the pane is shared with the person at the app); in the second tab the pane was hidden and the page's frame loop nearly stopped. Its third 'attempt' was the home ship after a death (the hold's chest is the heirloom chest), not a fight. No source was edited during the session.

I couldn't finish a fair session. I played about 30 minutes and roughly 170 actions, not the 300–400 asked for. I died once in a real way, and no attempt reached an end. Two things went wrong with the setup, not the game itself:

1. **Someone else was pressing keys in the first tab.** Things kept happening that I didn't do: map routes got chosen, the wreck's choice was made, and three shop items were bought (gold went 12 → 7 → 0) while I was only taking screenshots. The browser kept noting "the user pressed keys in this page" between my own inputs. Probably another session or person was using the same browser pane. After about 12 minutes I opened a second tab with the same URL and started over without reloading. I can't tell which parts of the first ~11 minutes were mine.
2. **The browser pane was hidden for most of the second tab.** Once I noticed, I selected the tab and asked the app to show the pane (that one call used a non-browser tool). It still reported "hidden". The game then nearly stopped: screenshots a second apart were identical and a tap of a movement key barely moved the character. The second-tab fight that killed me was played the same way, and the hero moved oddly there too, so it may have been slowed for the same reason. Movement and timing judgements are unreliable because of this.

**1. Timeline (approximate)**
- 0:00 – A controls card with key and gamepad icons and no words. Escape closed it.
- 0:30–1:30 – A sailing scene, then a short fight. A sea map appeared and a node was picked without my input.
- 1:30–3:30 – Fight 2 against a halberd soldier and a musketeer. I won, down to about 2½ hearts. Back on the map, a route was chosen on its own.
- ~4:00 – A drifting wreck offered two cards: a strongbox with a heart, or three barrels. One was taken before I could act.
- 4:30–8:00 – Fight 3 against three enemies, part of it in the ship's hold. I won on my last heart. A red vignette warned me I was low.
- ~9:00 – Sailed to a harbour market with three stalls of icon items. Purchases happened without me.
- ~11:00 – A new fight started on its own. I opened a second tab.
- 12:30 – Second tab: controls card, then the map. I chose the lower route myself (S to move, Enter to confirm), which used 1 barrel.
- ~14:00 – Boarded a ship with one halberd soldier. The hook pulled him to me.
- ~19:00 – Died to him. A death card appeared.
- 20:00 – Attempt 3 started straight on a ship, with no map. I fell into the hold, opened a small chest and chose one of two rewards. Then the game more or less froze (hidden pane). I stopped at about 30 minutes.

**2. Deaths**
- **Death 1 (second tab, about 5 minutes into the attempt and the fight):** one halberd soldier on the bow. I didn't really understand it at the time. My attacks seemed to barely shorten his health bar, and once I lost about 2½ hearts at almost the same moment as a water splash at the screen edge. I think I had been knocked overboard, but nothing said so clearly. The death card then showed his health as 4 of 6 hearts. If that's what it means, I had barely hurt him.

**3. Controls**
- **Worked:**
  - Light attack (J) chains into a combo.
  - Heavy attack (K) gives a big white flash.
  - Parry (L) worked once: a halberd soldier glowed yellow just before swinging, I parried, and he died at once.
  - The pistol (I) fired once in the first tab.
  - The hook (O) pulls an enemy to you. With no target it seemed to throw me upward.
  - On the map, S/Down moves the cursor and Enter confirms.
  - Escape closes the controls card.
- **Never seemed to do anything:**
  - The pistol in the second tab: the icon stayed lit, so it may need a reload or a cooldown.
  - The hook a second time with nothing to grab.
- **Mysteries:**
  - The four-slot bar (sword, dagger, pistol, empty) that appears during fights. The highlighted slot moves as I attack.
  - White hearts that showed briefly instead of red ones.
  - A small bird and an anchor marked with yellow corner brackets.
  - A book stand on the stern.
  - What the yellow chunk on enemy health bars means.

**4. Information at a glance**
- **Clear:**
  - Hearts, top left.
  - Enemy health bars above their heads.
  - The red low-health vignette.
  - The yellow glow before a parryable attack.
  - On the map: gold, barrels, and the barrel cost drawn on each route.
- **Missed or seen too late:**
  - What the map icons and shop items do, and what the wreck's cards cost. Everything is icon-only with no text, and I never learned what items do.
  - Gold and barrels are hidden during fights.
  - Falling overboard isn't clearly signalled.
  - Nothing tells you what's left to do in a fight or where to go next.

**5. Look**
- Detailed, consistent pixel art across characters, ships, sea, clouds, the map (green coast, dotted routes) and the harbour (striped awnings, houses, lighthouse). It reads as one style.
- Characters are readable, though in crowded fights the hero (red bandana, blue coat) is hard to pick out from enemies.
- Nothing looked like a crude placeholder. The emptiest-looking thing was a bare golden frame sold in the shop.

**6. Structure**
It feels like a voyage: sailing scenes, a branching sea map with barrels spent per leg, a wreck, a harbour market. Between fights there's sailing and a map choice. There were non-combat choices: the route, the wreck's strongbox or barrels, shop purchases, and a chest's two rewards. Most of the first ones were taken out of my hands, and attempt 3 skipped the map entirely.

**7. Would I play again?**
Yes, on a working setup. The art, the hits and the voyage loop look appealing. Against that, the halberd soldier felt too tough, I couldn't tell what items do, and I didn't understand why I died.

**8. Bugs and oddities (most may come from the setup)**
- **First tab acting on its own:** routes, choices and purchases happened with no input from me. Repeat: play while another session shares the browser pane. Likely not a game bug.
- **Near-frozen game while the pane is hidden:** keys barely register and frames stop changing. Repeat: open the game in a tab, then hide the pane.
- **Possible game issue:** a big health drop with a splash and no clear "overboard" signal. Repeat: get pushed to the bow edge by the halberd soldier.
- **Possible game issue:** after a death the next attempt starts straight in a fight with no map.
- **Possible game issue:** in the hold, I seemed blocked from walking left next to the small chest until I attacked it. That may also be the hidden pane.

Not checked: real-time feel, the cursed or other item effects, and anything beyond the first harbour. The second-tab fight and death may also have been slowed by the hidden pane, so treat timing and movement judgements from it with care.
