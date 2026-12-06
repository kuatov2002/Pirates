# Newcomer playtest 2 (2026-12-07): a fresh-context subagent, no code access, the built-in browser, the stage-two build

Conditions the reader must weigh: the tester could only tap keys (no holds) and saw the screen every 1-2 s; the dev server reloaded the page several times while the lead edited source during the session (each reload with ?first is a fresh first launch: the articles again, the log cleared); the browser pane was at times in the background, where the page's frame loop is throttled (the 'frozen picture' and the hearts gone 'between two looks').

I played for about 34 minutes: three attempts and three deaths, with one win, and I spent a long stretch stuck below deck. I could only tap keys, never hold them, and about 1 to 2 seconds passed between looks at the screen. So movement felt slower and parrying harder than it would with a real keyboard. I've marked below where that probably changed what I saw.

## 1. Timeline (approximate)
- **0:00** – The page opened on a cream panel over a sea map. It had rows of icons with key labels (arrows/WASD, SPACE, J Z ENTER LMB, K X, L SHIFT C RMB, I U, O E, K+W, K+S), gamepad buttons, four rows of yellow squares (volume-like sliders) and a row of red diamonds. There was no text. Escape closed it.
- **0:30** – Map screen: a sea between green coasts, nodes joined by dotted lines, a small boat with a red flag, barrels on the routes. Enter did nothing. Clicking the highlighted node started a fight.
- **1:00–3:30** – First fight, on a ship deck against an armored halberd man. I swung and parried constantly and lost half a heart at a time. His bar over his head kept emptying and refilling. My hearts went white, my character knelt, and the screen darkened.
- **~4:30** – Death screen: the map, dimmed. My boat sank at the node, and a small card plus a row of red diamonds appeared at the bottom (4 lit, 2 dark). Arrow keys and J did nothing; Space continued.
- **~5:00** – A different ship: my pirate crouched on a mast top, a bronze figure holding a green-tipped staff on the left (it never attacked), and a lectern on the right. The picture froze completely. A click sent me to a new map with a different layout, a red-flag node and islands.
- **~6:00** – Pressing S on the map started the boat sailing, and soon a fight loaded. The player was missing and there was no HUD. A grey statue-like figure sat where I would appear, and the camera drifted around for several seconds. Pressing Space dropped my pirate in at the statue's spot.
- **~7:00–8:00** – Second fight against the same kind of halberd man. I died within about a minute; the hearts went from 3 to empty between two screenshots.
- **~8:30** – The same dark death map, now with 7 diamonds. Space continued.
- **~9:00–20:00** – Back on the ship with the lectern:
  - Standing at the lectern opened a book of 10 small icon cards, mostly dark.
  - I fell through a hatch into the hold and hit a chest there. It opened a red panel with two icon cards and no descriptions; I picked one and saw nothing change.
  - Then I could not climb back up to the deck for about 10 minutes and reloaded the page.
- **~21:00** – After the reload the controls panel opened again, over yet another map. W/S moved the highlight between the two next nodes and Space confirmed. The boat picked up a barrel on the way.
- **~23:00–25:00** – Third fight, against a halberd man again. I used the pistol (U fired; I did not), mashed attacks, landed one parry, and his bar turned white. A heavy attack gave a big white flash, and then the game went straight back to the map. That was my **only win**. Nothing marked it: no reward screen, no message.
- **~25:30** – On the map my hearts were back to 3, and the coin pips and barrel count had gone up.
- **~26:30–31:00** – Fourth fight: a halberd man plus a man with a musket on a bigger ship. My pistol shot coincided with the mast's top platform and its crate disappearing. Both enemies crowded me on the raised bow, and the picture kept freezing for seconds at a time. My hearts went from 3 to 0 between two screenshots.
- **~31:30–34:00** – Death screen again, then the lectern ship again. A small box on the deck blocked me, and even after jumping onto it I could not get any closer to the bronze figure. I stopped there.

## 2. Deaths
1. **~3.5 min in.** The halberd man wore me down half a heart at a time. I understood roughly why: I was trading hits and missing parries. But I could never tell whether a parry worked, or whether his bar was health or something else.
2. **~8 min in (about 1 minute into the attempt).** The same enemy type, and I did not see the killing hits. I had 3 hearts in one look and 0 in the next. I did not understand it when it happened.
3. **~31 min in (about 8 minutes into the attempt).** Two enemies, the halberd man and the musket man. Again 3 hearts in one look and 0 in the next. I did not see what hit me, and I did not understand it.

## 3. Controls
- **Figured out:**
  - Left and right moved me (taps moved only a few pixels).
  - Space jumped. It also confirmed on the map and on the death screen, and it made my pirate appear at the statue's spot.
  - J and left-click did a light attack; K did a heavier swing.
  - L seemed to parry: once my hearts did not drop during the enemy's overhead swing.
  - U fired the pistol. The gun icon in the HUD went dark after a shot.
  - Escape opened and closed panels: the controls panel, and in the hub a four-slot panel (sword, dagger, pistol, empty).
  - W/S changed the selected node on the map; A/D changed the selected card at the chest.
- **Did nothing that I could see:** I, Enter on the map, arrow keys on the death screen, F5, O/E (the hook), and Escape the first time I pressed it in the hub.
- **Stayed a mystery:**
  - What the hook does or where it attaches. I saw anchor icons in yellow brackets above masts but never used one.
  - K+W and K+S. Once K+W seemed to give a little extra height.
  - How to get out of the hold.
  - How to leave the lectern ship on purpose.
  - What the death-screen diamonds mean.
  - What the chest cards do.

## 4. Information
- **Readable at a glance:** my hearts (with half hearts), the gun icon (lit or used), the combo strip of three or four weapon icons, enemy bars over their heads, and the coin pips and barrels on the map.
- **Missed or saw too late:**
  - Each enemy bar changed between red, yellow, black and white, emptied and refilled, and I never learned what it measured. One enemy had no bar at all.
  - I couldn't spot any sign that a parry worked.
  - In two of the three deaths I saw no damage happen; the hearts were simply gone.
  - The map icons are tiny, so I didn't know what a node held before entering.
  - Nothing at the chest said what the cards were.
  - There was no "win" moment after a fight.
  - The small yellow bar that sometimes showed under my pirate was unexplained.

## 5. Look
- Ships, characters, sea and sky are detailed pixel art in a consistent style: warm wooden decks and holds, muted blue silhouettes of ships behind, a pale sky, and readable characters (the red-hatted pirate, armored halberd men, the musket man).
- The map is a top-down pixel coastline with forests and shallows. Its palette fits the fights.
- Together it looks like one coherent style.
- Things that looked like placeholders or odd:
  - The flat grey statue-like silhouette that stands in for the player before you appear.
  - The plain cream controls panel with tiny glyphs.
  - The chest choice: a flat red rectangle with two dark squares.
  - The very small map node icons.

## 6. Structure
It felt more like a series of separate fights than a voyage. Between fights, the boat sails a short dotted line on the map and maybe picks up a barrel; a fight then loads with no transition beyond the map. The lectern ship, with its book, chest and bronze figure, came between attempts and felt like a home base, but I couldn't tell what to do there or how to leave it. After my one win the game cut straight back to the map with no reward or message.

## 7. Feelings
I'd try another attempt for the art and the ship-deck fights. I won't pretend I'm keen, though. I never understood the enemy bars or my parries, two of my three deaths happened without my seeing why, and 10 minutes stuck in a hold drained my patience. If I knew whether a parry worked and what hit me, I'd want to keep playing.

## 8. Bugs
- **Stuck in the hold.** On the lectern ship, walk left from the lectern and drop through the hatch near the mast. A short jump peaks just below deck level. I could not get back up with jumps, wall presses, the hook or K+W, and I had to reload the page. This may only happen when the jump key is tapped rather than held.
- **Frozen picture.** Several times the screen stayed identical for 2 to 5 seconds while keys were pressed: on the lectern ship, and in the middle of fights 3 and 4. The pane was showing the whole time.
- **Fight starts with no player.** The scene loads with no HUD while the camera drifts, and nothing happens until you press Space. Nothing on screen says the game is waiting for you.
- **Settings panel on every load.** The controls/settings panel opens on top of the map each time the page loads, including after a reload.
- **Invisible damage.** Hearts went from 3 to 0 between two looks about a second apart, with no hit I could see (deaths 2 and 3).
- **Shot and mast top.** After I fired the pistol, the mast's top platform and its crate disappeared. It may be intended, but nothing explained it.
- **Blocked on deck.** In the hub, a small box on the deck blocks walking. After jumping onto it, I still could not get any closer to the bronze figure.
