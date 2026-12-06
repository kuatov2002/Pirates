# Critic review, stage 2: «Солёная сталь», judged against the owner's four facts

The game was played on http://localhost:5173 through `window.__salt` (`hold()` with real KeyboardEvent codes, `step`, `loadScenario`, `voyage`) in headless Chromium at 960x540 (2x). All "1x" images are exact 2x-to-1x nearest-neighbour downscales. Frames are in scratch folder `S = C:/Users/chann/AppData/Local/Temp/claude/s/068594007666/scratchpad/critic2/`.

## Verdicts

| Fact | Verdict |
|---|---|
| 1. Newcomers die in under a minute | **Partly holds.** The first ship is now safe. The run still ends after about 40-60 s of fighting, in fight 3 or 4. |
| 2. UI too minimal, key information almost invisible | **Partly holds.** Combat information is now readable. Low health, money, stores, cause of death and what wares do are still close to invisible or unexplained. |
| 3. Ships, levels and backdrops are primitive shapes that don't match the characters | **Still holds for hulls, sea and backdrops.** Props and characters are fine. |
| 4. A sequence of fights, not a pirate adventure | **Holds.** 92.5% of voyage time is spent aboard. Each leg between fights lasts 1.1 s. |

---

## Fact 1: newcomer survival

**How I tested it.** I opened `/?first`, which shows the key and settings panel (`S/f1/t0.png`). I closed it and played four attempts with `hold()` key presses:
- **"masher" (two attempts):** mashes J every 9±3 f, occasional K and Space, random L presses.
- **"learner" (two attempts):** reacts to windups it sees in their first 6 frames, after 17±5 f. It tries to parry with L at startup−(5±5) f. For about 55% of unparryable attacks it backs off instead.

Decisions are made every 3-12 frames. These are scripts, not human hands.

| Attempt | Fight 1 | Fight 2 | Fight 3 | Fight 4 | Combat time to death | Killing blow |
|---|---|---|---|---|---|---|
| masher seed 3 (`S/h_masher1/`) | won, 1 hit | won, 4 hits | won, 5 hits | died at 617 f | ≈60 s | deckhand sweep (unparryable) |
| masher seed 99 (`S/h_masher2/`) | won, 1 hit | won, 3 hits | died at 1039 f | — | ≈41 s | deckhand sweep |
| learner seed 11 (`S/h_learner1/`) | won, 0 hits | won, 2 hits | died at 1377 f | — | ≈43 s | deckhand poke (7 pokes in a row) |
| learner seed 23 (`S/h_learner2/`) | won, 0 hits | won, 1 hit | died at 1268 f | — | ≈41 s | deckhand poke (7 in a row) |

- Including legs (3 × 66 f) and real chart reading, a human would reach their first death at roughly 50-75 s of wall time.
- In the voyage every hit took **1 hp (half a heart)**. The same attacks forced in `duel` scenes take 2 hp (poke, slash) and 4 hp (cleave). So the first sea is already softened.
- Each won fight returns about +1 heart (hp 7 → 8, 4 → 6, 1 → 3 at the next boarding).

**Headless numbers (auxiliary only):**
- `first-minute.ts --col 0`: 0 of 100 first boardings died, ship taken in a median 8 s.
- `--col 1`: 11 of 100 died, p10 lifetime 25 s.
- Top heart-takers: `deckhand:poke` 110 and 118 blows, `merchant-guard:cleave` 87 and 98, `cook:chop` 134 (col 1).
- `run-bot --runs 10 --policy naive`: **10 of 10 dead in sea 1**, median 0.9 min, three runs at 0.5-0.6 min, after 2-4 fights.

**Is each death understandable on screen?** Only partly.
- **Good:** the killing frame has a white flash and the killer standing over the fallen hero (`S/h_masher1/death_0_2.png`, `S/h_learner1/death_0_3.png`).
- **Bad, the incoming blow is hidden:** in the deckhand deaths the poke comes out of a clinch where both bodies overlap. The hero's own slash arc and white impact flash cover the deckhand's spear (`S/h_learner1/hit_00538.png`, `hit_01127.png`, `death_0.png`). A masher can't see what is hitting him.
- **Bad, the death screen doesn't say what killed you:** the dimmed chart shows the route, a two-slot card (axe icon, or a ship icon in another run) and six red diamonds with a cursor (`S/h_learner1/end_dead_7.png`, enlarged in `S/crop_deathcard.png`). Nothing names or shows the killer.
- **Partial recovery:** a red rival flag does appear on a node of the next voyage's chart (`S/after/next_2_chart.png`), but that link is never made at the moment of death.

**Parry tolerance, measured** (`S/win*`; tap = L held 3 f, hold = L held 40 f; poke, slash and cleave behave the same):
- Press 2-12 f before impact: **perfect parry** (11 frames, generous).
- Press 14-16 f before: block with chip damage.
- Tap 18+ f before: **full hit**.
- Hold from 18-22 f before: blocked. Hold from 24+ f before (poke only): hit, so the guard runs out after about 22 f.
- **Takeaway:** a newcomer who taps too early by about 0.3 s is punished as if he never pressed.

---

## Fact 2: UI readability

Frames, with 1x judged from downscales:
- Group fight: `S/sheet_grp_1x.png` (12 frames, 4-5 foes)
- Unparryable windup: `S/sheet_spike.png`
- Low health: `S/ui/low_0..5.png`
- Hit taken: `S/sheet_hit.png`
- Chart: `S/menu/m1.png`, `S/crop_chart2x.png`
- Port: `S/port2/pv_0.png`, `S/port/pp_*.png`
- Strongroom: `S/port2/rwp_1.png`
- Grayscale: `S/gray_sheet_1x.png`, `S/cmp_unparryable_gray.png`

**Readable at a glance (both 1x and 2x):**
- **Hearts:** 4 hearts, about 9x8 px at 1x, ink-outlined, with half hearts. Full vs empty fill contrast is **3.14:1**, and they separate in grayscale.
- **Enemy health and posture bars** over each foe.
- **Musket aim line** (yellow dotted) and the musketeer's red outline during windup (`S/ui/low_3.png`).
- **Unparryable windup:** a red pulsing silhouette, a red cross glint and a red danger line under the hero (`S/sheet_spike.png` f005-f017).
- **Taking a hit:** full-screen red tint plus a white hero silhouette (`S/sheet_hit.png` f029).
- **Boss bar:** top centre (`S/voy12/072_*`).

**Still weak:**
1. **Low health is a corner event.** At 1 hp the last half heart turns orange (255,90,50) and blinks white about every 10 frames (`S/ui/low_0..5`, pixel (20,20)). There is no vignette, no edge tint and no change to the hero; the screen-edge pixels don't change across those frames. The orange against the dusk sky is **1.2:1**, so only the ink outline carries it. In grayscale (`S/gray_sheet_1x.png`, second row left) the last heart barely differs from the empty ones.
2. **The unparryable cue is hue-only.** In grayscale the red glint becomes the same white cross as the parryable glint, and the red floor line goes mid-grey (`S/cmp_unparryable_gray.png`). There's also a colour-blindness (protan) risk. After about f019 the windup pose is static, so the cue is only the floor line.
3. **Money and stores are unlabeled pip rows.**
   - The coin row is 3 px squares (gold 248,210,74). On the port sky it is **1.26:1** and readable only by its outline.
   - The barrel row on the chart is **1.05:1** against the land behind it (`S/menu/m1.png`).
   - With about 30 coins the row is a 30-pip strip you have to count against price pips (`S/sheet_voy_b.png`, first frame).
   - The fight HUD doesn't show money at all.
4. **Wares.** The animated preview window is a real gain (`S/port2/pv_0.png`). But the extra chain slot ware is an empty square with no preview (`S/port2/pv_3.png`, `S/port2/rwp_1.png`), which reads as a missing icon. After buying, the purse drops 9 → 5 (`S/port/pp_buy.png`), but the bought thing appears nowhere on the quay.
5. **Death screen** (see Fact 1): nothing explains the card or the diamonds, and the cause of death isn't shown.
6. **Board choice.** The HUD disappears and the options are a grey hero ghost plus a 6 px icon (`S/menu/m4.png`, `S/sheet_board2.png`).
7. **Chart nodes** are 12 px ship pictograms. Merchant, cog and warship aren't distinct at 1x. In grayscale the sea, nodes and land merge into mid-greys (`S/gray_sheet_1x.png`, third row left).
8. **Characters look alike:**
   - Warship marine officers share the hero's red cap and blue coat; only the hero's cyan rim separates them (`S/cmp_hero_marine.png`).
   - In the flooded flagship hold, hero and foe stack into one blob under the water overlay (`S/voy12/069_8695_aboard.png`).

---

## Fact 3: art of ships, levels and backdrops

Frames: `S/ships/ship_<sea>_<type>.png` (15 screens), `S/ships/full_<sea>_<type>.png` (whole levels), `S/sheet_types.png`, `S/sheet_seas.png` (with grayscale), `S/crop_hull3x.png`.

**Measured palette use** (`full_baltic_merchant.png`):

| Region | Colours |
|---|---|
| Bow hull side | **5** (one fill (140,92,52) covers 3463 of about 4200 px, plus a few dark grain ticks) |
| Sea | **3** flat bands |
| Sky | essentially 1 flat colour plus mint horizon bands |
| Characters | 4-5 step ramps per material, selective outline, cyan rim on the hero |

**Against the references:**
- **Clusters.** Hull sides are one large flat cluster with scattered 1x2 ticks. They have no plank strakes, wales, caulking lines or curvature. Dead Cells and Blasphemous wood has plank-scale clusters and a light-to-shadow ramp across every surface. Here the hold interiors have plank lines but the outer hull doesn't (`S/crop_hull3x.png`).
- **Value ramps and volume.** The hull has no top-lit or underside-shadow ramp and no ambient occlusion under the rail. The waterline is a single cyan line with no foam, wake or slap. Below the line, the same slab sits under a tinted overlay with a dead-straight keel. The deck line has no sheer.
- **Outlines.** Characters, barrels and crates are outlined. The hull has a dark edge only at the bow. Characters and props match each other; the hull doesn't match either.
- **Materials.** Every type reuses one hull:
  - **Ghost ship:** the same hull recoloured green, with no tattered sail, fog, glow, rot or barnacles (`S/ships/full_strait_ghost.png`).
  - **Fireship:** the same hull tarred black.
  - **Warship:** the same hull plus one yellow stripe and 4 px black gunport ticks.
  - **Cog:** gets stacked castles, the only real silhouette difference.
- **Atmospheric perspective.**
  - Baltic: one row of flat single-colour ship silhouettes on a mint band.
  - Skerries: one island with a castle and pines. This is the best backdrop and the only one with a sense of place.
  - Strait: flat horizontal cloud lozenges and stick-mast silhouettes.
  - None has more than one or two parallax layers, and the sky is flat. Hollow Knight, Owlboy and Dead Cells use three to five value-stepped layers.
- **Grayscale** (`S/sheet_seas.png`, bottom row). Actors read, thanks mainly to the hero's rim. The lower 40% of every screen is one mid-grey slab with a grid (the hold), which shows how little modelling it has.
- **Coherence.** The authored arena (`close-duel`: sun, clouds, rope ladders and shrouds, `S/feel/parry_perfect/f029.png`) is clearly a step above the generated hulls. The gap is generated-ship art, not the art direction.

**What still reads as a primitive shape:** the hull (a trapezoid slab), the below-waterline box, the hold grid of posts and beams, the flat-band sea, the flat skies and clouds, and the single-layer horizon silhouettes. The hero's own ship in the hub is the same slab and can't be told apart from an enemy merchant (`S/after/next_1_world.png`).

---

## Fact 4: is it a journey?

**Sturdy skilled-bot voyage, seed 12:** 35,888 frames, 17 fights, 21 legs, 3 quays, 2 strongrooms (`S/voy12/`, every phase change captured).

| Phase | Frames | Share |
|---|---|---|
| aboard (fighting) | 33,191 | **92.5%** |
| leg | 1,386 (21 × 66 f = **1.1 s each**) | 3.9% |
| chart | 975 | 2.7% (bot-fast; a human spends more) |
| quay | 242 | 0.7% |
| strongroom | 94 | 0.3% |

**What actually happens between fights:**
- **The leg:** an 8 px ship mark with a red flag slides a few pixels along a dotted line in about a second (`S/sheet_voy_a.png`, `S/voy12/005_86_leg.png`). Sometimes a barrel or coin is picked up on the way.
- **The approach:** none. It cuts straight from the chart to the enemy deck with a grey ghost of the hero at the chosen entry. There's no own ship alongside, no grapple and no swing (`S/sheet_board.png`).
- **After a win:** straight back to the chart.
- **The quay:** three stalls and a town skyline. No people, no hero, no harbour-master (`S/port2/pv_0.png`).
- **Moving between seas:** strongroom, then the new chart.
- **Narrative or events:** none. No encounters, choices, weather or time of day on the legs, no landfall, no crew.

**What does read as adventure:** the chart itself (coasts, home port with red roofs, islands, a different look per sea, `S/sheet_voy_b.png`), the flagship fight with heel and flooding (`S/voy12/069_8695_aboard.png`), storms, the rival flag, and the hub with its log lectern. These are good ingredients, but each sits between 30-90 s fights for a second or two.

---

## Feel rubric (judged from frame sequences, not stills)

| Item | Score | Evidence |
|---|---|---|
| Responsiveness | 4 | Light attack startup 6 f (`frame-data.ts`). Parry pressed 2 f before impact still perfect (`S/win`). Death → hub → new chart takes about 3 presses (`S/after/`). Not tested: the input buffer, and whether the hero can act during the finisher slow-motion (pose held f065-f110, `S/sheet_fin.png`). |
| Readability of threats | 3 | Strong red unparryable cue and aim line (`S/sheet_spike.png`, `S/ui/low_3.png`), but hue-only (`S/cmp_unparryable_gray.png`). The hero's own VFX hide incoming pokes (`S/h_learner1/hit_00538.png`). Marines look like the hero (`S/cmp_hero_marine.png`). |
| Weight of hits | 4 | Measured hitstops: light 5 f (`S/feel/light_hit` f11-15, foe frozen), hit taken 8 f with a red screen tint and white silhouette (`S/sheet_hit.png` f029-036). The finisher has a two-frame white silhouette, a burst and about 55 f of slow-motion (`S/sheet_fin.png`). Light hitstop is 1 f over the CLAUDE.md 3-4 f range. |
| Parry satisfaction | 4 | 10 f freeze with a flash frame and a star spark (f029-038), then the foe's blade knocked up and sparks (f039-046, `S/sheet_parry.png`). An 11 f perfect window. Sound not heard. |
| Cause-and-effect clarity | 2 | Cause of death never shown. Death card and diamonds unexplained. Coins and stores are uncounted pip rows. The slot ware is an empty box. The bought ware is invisible afterwards. |
| Want-another-run | 3 | Fast restart and a rival flag pull you back. But newcomers die in fight 3-4 to the same deckhand (`S/h_learner1`, `S/h_learner2`), and the trip between fights is 1 s of a moving dot. |

---

## Remaining problems, ranked

1. **blocker (Fact 4): no journey between fights.** Legs are 1.1 s and 92.5% of time is aboard.
   *Fix:* make legs a short playable or watchable sail on the hero's own ship (2-5 s, skippable): weather, the target ship growing on the horizon, a grapple-and-swing arrival. Add one non-fight node type per sea (wreck to search, island landfall, smuggler's cove, a parley) that uses the existing modules.
2. **blocker (Facts 1 and 2): deaths aren't explained.** The killing blow is hidden by the hero's own VFX, and the death screen doesn't show the killer.
   *Fix:* on the death beat, replay the last 1-2 s from the killer's side with the hero's FX muted. Put the killer's portrait or sprite on the death chart, linked to the red rival flag.
3. **major (Fact 3): hull art.**
   *Fix:* redraw hull sides as plank strakes with a 4-5 step top-light ramp, a wale and a rub-rail, AO under the rails, a sheer curve, a curved bilge, foam and slap at the waterline, and a darker submerged ramp instead of an overlay. Give each ship type its own material set (the ghost needs rot, rags and fog, not a green swap). Add at least two more value-stepped backdrop layers per sea.
4. **major (Fact 1): the deckhand's poke and sweep are the main newcomer killers** (top blow in `first-minute`; 2 of 2 learner deaths).
   *Fix:* lengthen the poke windup or make its spear extension visible ahead of time, keep foe telegraphs drawn above the hero's own attack FX, and make an early parry tap fall back to a block rather than a full hit.
5. **major (Fact 2): low health is invisible.**
   *Fix:* add a screen-edge vignette or pulse at 1 hp, plus a hero-side cue such as breath or a limp.
6. **major (Fact 2): the economy is unreadable.**
   *Fix:* show coins and stores as icon plus digits, not pip strips, and show the purse in the fight HUD when coins drop.
7. **minor:** the unparryable cue is hue-only.
   *Fix:* add a shape or animation difference that survives grayscale, such as a distinct glint shape or a blinking ring.
8. **minor:** marine officers use the hero's palette.
   *Fix:* change cap or coat colour.
9. **minor:** the slot ware's empty square has no preview.
   *Fix:* give it a chain-with-new-link icon and a preview.
10. **minor:** the HUD disappears during the board choice.
11. **minor:** the hero's ship in the hub looks like an enemy merchant.

## What I could not verify

- **Sound:** not heard. No judgement of audio feedback for hits, parries, the low-health warning or ports.
- **Real hands:** keyboard timing came from scripted `hold()` calls with simulated reaction delays, not a person. Real-time frame pacing was not tested. The `?first` controls panel was read, not used by a learner.
- **Gamepad:** not tested.
- **Not reached:** the Skerries and Strait flagships as a newcomer, tattoos, and the old-chest heirloom flow.
- **Earlier builds:** not compared. The verdicts judge only the current build against the facts as stated.
- **Death-screen card and diamonds:** I didn't work out what they mean, which is itself the finding.

---

**Summary of findings.**
- **Fact 1 partly holds.** The first ship is safe (0 of 100 naive bots die there), but all four of my scripted newcomers died after 41-60 s of fighting, in fight 3 or 4, to the deckhand. The naive voyage bot died in sea 1 in 10 of 10 runs, median 0.9 min.
- **Fact 2 partly holds.** Combat cues are now readable. Low health (no vignette), money and stores (unlabeled pips, 1.05-1.26:1 contrast without the outline), the cause of death and the unparryable cue in grayscale are not.
- **Fact 3 still holds for hulls, sea and backdrops.** The bow hull side uses 5 colours with one fill covering most of it, the sea is 3 flat bands, and the ghost ship is a palette swap.
- **Fact 4 holds.** 92.5% of a voyage is spent aboard, and legs last 1.1 s.

Not checked: sound, real human hands, gamepad, later seas played as a newcomer. The scripted newcomer runs are stand-ins for a real playtest.

---
Note by the lead (not the critic): the critic's frames were taken between 00:56 and 01:10 while the lead kept committing (the unparryable ink ring and reach flicker, 01:03; the doubled first-launch articles, 01:04), so some frames predate those. Its hull finding exposed a bug: the plank seams follow a fractional sheer and vanished away from midships (fixed after this review).
