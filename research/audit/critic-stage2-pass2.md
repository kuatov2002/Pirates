# Critic review: «Солёная сталь», current build (the owner's four facts)

**Method.** I played on the dev server at 960x540 in headless Chromium, driving keys through `__salt.hold`. Two scripted newcomer profiles played from `?first`, both with human reaction times (14–34 frames) and mistakes: mistimed and early parries, parrying unparryable blows, missed windups. I also ran a bot voyage, captured every ship type, sea, harbour, chart, leg, hub and death screen, and built frame-by-frame sequences of hits and parries. All captures are in `C:/Users/chann/AppData/Local/Temp/claude/s/068594007666/scratchpad/critic3/out/` (called `out/` below).

**Timing caveat.** Times are game time at 60 Hz. My scripted player spent 4 s on the controls card and about 2 s on each chart. A real newcomer reads longer, so real clock times are longer than mine.

## Fact 1: "Newcomers die in under a minute" — **mostly no longer holds** (one close call)

| Profile / attempt | First death (game s from launch or home) | Where | Killing blow |
|---|---|---|---|
| Mid-skill h1 (effectively no parries) | none in 136 s; cleared 4 boardings to the harbour | — | — |
| Mid-skill h2, h3, h4 | none in 105–142 s; reached the harbour or flagship | — | — |
| Weak n2, attempt 1 | **158 s** | Baltic flagship, flooded hold | merchant-guard cleave |
| Weak n2, attempt 2 | **157 s** | flagship again | deckhand poke |
| Weak n2, attempt 3 | **76 s** (69 s aboard, 4th boarding) | ordinary boarding | musketeer shot (unparryable) |

- Log: `out/n2.txt`. Death frames: `out/n2/404_death0.png` to `410_death_300.png`. Contact sheet: `out/n2_death_sheet.png`.
- **None of 9 attempts died inside 60 s.** The closest was 76 s, on a weak player's third try.
- First-sea hits cost half a heart (8 hp, 1 per hit), and a heart comes back after each ship. Expect roughly 8 mistakes per life.
- The auxiliary script agrees: `first-minute --col 1` gives 20% deaths, `--col 2` gives 26%, with p10 time alive of 19–21 s. Some deaths in the first minute still happen, but they are a tail, not the rule.

**Is each death understandable?**
- **The blow itself: yes.** Being hit gives a 7-frame freeze, a red screen wash, the hero flashed white and a heart flying off (`out/sheet_hurt_17_32.png`). The fall is darkened and he slumps before the fade (`out/death/sheet.png`).
- **The screen after death: only partly.**
  - It shows the dimmed chart, the killer's portrait with his weapon, and a row of red diamonds, 4 of 6 lit with a gold arrow (`out/death/d600_2x.png`).
  - You learn **who** killed you, not **which blow** or what the answer was.
  - The diamonds don't match the hearts used everywhere else.
  - The HUD hearts on that screen are dark on dark and almost invisible.
- Unparryable blows made 13 of the 52 hits my newcomers took. Weak attempt 3 took `merchant-guard:spike` three times in a row while trying to parry it. Nothing teaches that a red glow means "don't parry".

**Side finding.** h1's windup detection was broken, so it parried 3 times in 5 fights and still cleared all four first-sea boardings by mashing light attacks. In the first sea the parry is **optional**. Fewer deaths is what the owner asked for, but it puts the valued parry combat at risk.

## Fact 2: "UI too minimal, important information almost invisible" — **partly holds**

What now reads at 1x:
- **Hearts.** Dark outline at 10:1 against the sky; half-hearts are split cleanly (`out/hearts_states.png`).
- **Pistol and chain.** A loaded-pistol icon, and a chain row whose current slot is highlighted (`out/crop_hud_low.png`).
- **Foe bars.** A posture bar with a centre tick over a hit-point bar (`out/crop_bar.png`).
- **Damage and low health.** Boss bar, low-health red vignette, full-screen hit wash.
- **Unparryable windup.** Red body pulse every 6 frames, a red column above the foe, and a red line along the deck for the low sweep (`out/sheet_unparry_0_30.png`).

What is still weak:
1. **Full vs empty heart** is red (210,60,60) against maroon (142,36,52), a **1.8:1** contrast. In grayscale they nearly merge (`out/ships/merchant_deck_gray2x.png`). Foe hit-point fill is hue only and turns into a dark bar in grayscale.
2. **Crowded hold fights.** Foe bars stack and overlap, and four bodies tangle in about 100 px. The musketeer's aim line is 1 px wide (`out/crop_193_fight.png`, `out/h2_sheet_musket.png`). The musket shot hit 4 times in a row in h2 (78–89 s).
3. **Chart.**
   - Every boarding node uses the same grey ship icon, so merchant, cog, ghost and rival can't be told apart.
   - Future nodes have **1.6:1** contrast against the water.
   - The hero's own marker is a 3–4 px flag at the left edge (`out/ships/chart_2x.png`, `out/chart_gray2x.png`).
4. **Quay.**
   - Prices as yellow pips work well.
   - Wares are 7–9 px icons with no names, so their effect is only known if the preview is understood.
   - A voyage charm's preview is the whole chart shrunk into 160x90 (`out/quay/prev_2x.png`), which tells you nothing.
5. **Death screen.** Covered under fact 1: the blow isn't shown, the diamonds don't match the hearts, and the HUD is invisible.

## Fact 3: "Ships, levels and backdrops are primitive shapes" — **partly holds**

**What improved.** Decks and holds now have planking with joints, crates, a cutaway hold with beams, rigging lines and clouds. Up close (`out/ships/merchant_deck_2x.png`) the props sit reasonably well with the characters.

**What still reads as primitive geometry:**
- **Hull silhouettes.** All five types are a **rectangle with stepped ends**: no sheer, no tumblehome, no keel taper, no outline at the waterline (`out/ships/*_full.png`).
- **Ship types are recolours of one hull:**
  - The **ghost ship is the merchant hull tinted green**: no torn sails, no fog, no glow (`out/ships/ghost_deck_2x.png`).
  - The **fireship** is the same box hull, darker, plus a stack of barrels.
  - The **cog**'s "castles" are raised boxes.
  - The **warship** adds a 1 px yellow stripe and gunport dashes.
- **Strait backdrop warships.** A dark rectangle with dashes and three vertical lines carrying rectangular yards, no sails at all (`out/crop_bg.png`, top right). The strait sky is horizontal dark bars.
- **Baltic backdrop ships.** Flat one-value silhouettes with block sails. Acceptable as far haze, but there is no second value.
- **Harbour (`out/ships/port_2x.png`).**
  - **22 colours in the whole frame.**
  - The town is a row of identical box-and-triangle houses with no windows or doors.
  - Stalls are frames with striped awnings, with no shopkeepers and no hero on screen.
  - A flat stone-brick slab fills about 40% of the screen.
  - This is the most primitive scene in the game.
- **Hub (`out/ships/hub_full.png`).** The hero's own ship is the same box hull with one bare yard and no crew. The leg's ship (`out/misc/legsheet.png`) has a curved sheer and full sails, so his ship looks different in two places.
- **Hull planking.** It repeats a staggered "brick" stamp with tiny glyph marks, over a narrow value range.

**Against the references.**
- Dead Cells and Blasphemous build hulls and architecture from big shapes first, then a 3–4 step value ramp, with darker contact shadows under ledges.
- Here the characters have that (1 px outlines, rim light, about 4-step ramps). The hulls get their texture from repetition rather than form.
- Atmospheric perspective exists only as flat hue shifts, with no value compression between layers.

## Fact 4: "A sequence of fights, not a pirate adventure" — **still holds**

**Structure.** The node kinds in `src/sim/run.ts` are `boarding | storm | port | flagship`. Three of the four are fights; the harbour is the only non-fight node.

**Measured voyage.** A skilled bot with wounds undone, seed 4, won all three seas (`out/voy_skilled_4_s.json`):

| Segment | Time | Share |
|---|---|---|
| Fighting | 534.6 s | **87%** |
| "Ship taken" beat | 27.8 s | 4.5% |
| Legs (pressed through) | 23.1 s | 3.8% |
| Chart | 16.3 s | 2.7% |
| Harbours | 3.9 s | 0.6% |
| Strongrooms | 1.6 s | 0.3% |

17 fights in total, about 10 min.

**Human-paced estimate.** Assume about 8 s per chart, the full 2.5 s leg, about 60 s per harbour visit and about 10 s per strongroom. Then roughly **35–40% of time falls between fights**. Nearly all of it is a menu or a non-interactive 2.5 s sail. My h2 run: about 19% chart and leg, 18% boarding approach, 63% combat.

**Between fights, in order:**
- **Ship taken:** a 1.5 s beat.
- **Chart:** pick one of two or three identical icons.
- **Leg:** a 2.5 s cutscene in which his ship sails toward a growing silhouette. There is no crew and no hero on deck. The thing floating on the leg was absent on my seed.
- **Next deck.**
- **Harbour** (every 4–5 fights): a menu, not a place.
- **After death:** a portrait card, then home to the bell, one swing and the chart again. Death to the next boarding took **13 s including my 4 s wait** (n2, 325.3 s to 338.3 s). That is a good roguelite loop, but a loop of fights.
- **Adventure hooks that do exist:** the rival who killed you waits on the next voyage; provisions; the hold chest. All of them are told through icons on the chart.

## Feel rubric (frame-sequence evidence)

| Item | Score | Evidence |
|---|---|---|
| Responsiveness | 4 | Light strike lands on frame 6 after the press; heavy on frame 16; the foe is in hurt state on the contact frame (`out/feel.txt`). |
| Readability of threats | 3 | The unparryable tell is clear one-on-one (`out/sheet_unparry_0_30.png`). In crowds it gets lost: overlapping bars and a 1 px musket line (`out/crop_193_fight.png`). 13 of 52 newcomer hits were unparryable. |
| Weight of hits | 4 | Light: 4-frame freeze, arc smear, knockback (`out/sheet_light_2_17.png`). Heavy: 8-frame freeze. Hit taken: 7-frame freeze, red wash, white silhouette, heart flies off. |
| Parry satisfaction | 4 | Press 7 frames before impact gives a 9-frame freeze for both actors, a one-frame full-screen flash, white rims and posture jumping to 18 (`out/sheet_parry_17_32.png`). The spark is about the same size as a light-hit spark, so the parry should out-shine it. |
| Cause-and-effect clarity | 3 | The death card names the killer, not the blow. Quay voyage-charm preview is unreadable. Chart nodes are all the same icon. |
| Want-another-run | 3 | Restart is fast (13 s death to next boarding) and the rival is a hook, but there is little between fights to look forward to. |

## Remaining problems, ranked, with fixes

1. **major: the voyage is fights joined by menus (fact 4).**
   - Add 2–3 non-combat node kinds with a one-screen choice and a visible consequence: a drifting wreck (salvage against flooding), a smuggler's cove (pay or rob in provisions or coins), a castaway (a heart or a charm, at a cost).
   - Make the leg's floating find a choice (haul it or hold course).
   - Put crew on the hero's ship in both the leg and the hub.
2. **major: hull silhouettes are rectangles, and ship types are recolours (fact 3).**
   - Redraw each hull as a profile sprite with sheer, tumblehome, a keel line and a waterline outline.
   - Give each type its own feature: crenellated castles on the cog, torn glowing sails and fog on the ghost, tar and fire-pots on the fireship, wales and real gunports on the warship.
   - Repaint backdrop ships with sails and a 2-value ramp; drop the line-art masts.
3. **major: the harbour is the most primitive scene (facts 3 and 4).**
   - Varied houses with windows and doors, depth layers, shopkeepers at the stalls.
   - The hero walks the quay instead of a cursor jumping between stalls.
   - Cut the stone slab to about 20% of the screen height.
4. **major: unparryable blows punish newcomers who were never taught the answer.**
   - Reuse the existing preview window on the death card: replay the last ~60 frames of the killing blow, then the right answer (jump or step away) played by the hero.
   - This stays within the no-text rule.
5. **major: the death card is incomplete.**
   - Replace the diamonds with the game's hearts.
   - Draw the HUD hearts on a plate so they show on the dark chart.
6. **minor: crowded fights.**
   - Offset stacked foe bars vertically, or show bars only for foes that are hurt or engaging.
   - Make the musket aim line 2 px and pulsing.
7. **minor: the chart.**
   - One icon per ship type, and the rival under his pennant.
   - Raise future-node contrast from 1.6:1 to at least 3:1.
   - Enlarge the hero's marker.
8. **minor: hearts in grayscale.** Darken empty hearts toward ink or give them a hollow centre, to get past 3:1 against full ones.
9. **minor: the parry is optional in the first sea.**
   - Don't raise lethality.
   - Make the parry pay visibly more there, for example a first-sea perfect parry restores half a heart, or posture breaks sooner.
   - That way a masher learns it is the better way rather than being forced into it.
10. **minor: the quay's voyage-charm preview** is a 160x90 shrunken chart. Crop to the part of the chart it changes.

## What I could not verify

- **Sound.** Headless run, nothing heard. Sound on hits, parries and UI is unchecked.
- **Real human timing and judgement.** My newcomers are scripted, with perfect knowledge of where foes are. They got stuck on yards and in the flooded flagship hold (n1, h4), which a human would climb out of.
- **The 2-damage "projectile" hits.** Some hits for a whole heart (8→6) came from a thrown or fired thing my script could not attribute, including one 3 s into a boarding (n2, 341.7 s). It is possibly the cook's kettle or the flagship's mortar; I did not confirm which.
- **The voyage-win screen.** My bot pressed through it in 1.4 s.
- **Strongroom previews, and the storm and second/third flagships in human play.** Only stills (`out/misc/`).
- **Gamepad, and the real-time frame pacing of `?first`** (the dev hook steps the sim).

---
Saved by the lead. Build reviewed: cca5dab (the arrival figure in colour and the spoils' flight came after it).
