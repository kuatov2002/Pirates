# Critic review: «Солёная сталь», current build (independent pass 4)

All frames are 1x canvas grabs (480x270) unless marked as zooms. They are in `C:/Users/chann/AppData/Local/Temp/claude/s/068594007666/scratchpad/critic4/out/`, and file names below are relative to that folder. The scripts that made them (`play.mjs`, `explore.mjs`, `feel.mjs`, `ships.mjs` and others) are in the parent folder `C:/Users/chann/AppData/Local/Temp/claude/s/068594007666/scratchpad/critic4/`.

## Verdicts

| # | Owner's fact | Verdict |
|---|---|---|
| 1 | Newcomers die in under a minute | **Mostly no longer holds.** A small tail is left, and the fix overshot: the first sea no longer asks for parries. |
| 2 | UI too minimal, important info nearly invisible | **Partly holds.** The basic HUD is fixed; the meaning of icons is still hidden. |
| 3 | Ships, levels and backdrops look like primitive shapes | **Partly holds.** Backdrops, the sailing scene and the quay are fine; every hull is still the same box. |
| 4 | Feels like a run of fights, not a pirate adventure | **Partly holds.** The voyage has structure now, but everything between fights is a menu or a 2.4 s cutscene. |

---

## Fact 1: newcomer deaths

**Method.** I ran 5 attempts from `?first` with a scripted newcomer (`play.mjs`). It walks straight at the nearest foe, mashes light attack 55% of steps when in reach, and reacts to windups:
- at "skill" s, a parry lands 12-19 frames into the windup;
- otherwise half the time it parries too early (4-9 frames in), and the rest of the time not at all;
- it adds random jumps and heavies.

| Run | Skill | Result | Ships taken | Ships 1-4 (s aboard) |
|---|---|---|---|---|
| a | 0.35 | **Died at frame 3370 = 56 s after launch**, on ship 3 | 2 | |
| b | 0.15 | Alive at 90 s | 4 | |
| c | 0.25 | Alive at 90 s | 4 | |
| d | 0.0 (never parries on time) | Alive at 100 s | 4 | 13 / 11 / 13.5 / 20.7 |
| e | 0.1 | Alive at 100 s, reached the harbour | 4 | |

**What did the damage.**
- In sea 1 almost every lost half-heart came from parryable blows: merchant-guard `cleave` and cook `chop` (b/c/d/e logs, e.g. `d_00578_hit_hp7.png`).
- Run a died to the **cook's kettle puddle**: hazard damage with no attacker swinging (`a_02570_hit_hp5.png`, `a_03370_death.png`).
- Two things make sea 1 forgiving: a lost hit costs half a heart there (in duels the same `poke` costs a full heart: `taken` log 8→6), and hearts come back between ships (d: 5→8, a: 4→6).

**Auxiliary sims (`first-minute.ts`, naive bot, full hearts).**

| Column | Deaths | Unparryable killing blows |
|---|---|---|
| col 0 | 0/100 | 0 |
| col 1 | 20/100, p10 survival 21 s | 0/20 |
| col 2 | 26/100 | 4/26 |

At col 2, "other (thrown thing)" cost 79 hearts. That is the kettle/grenade tail I also saw in run a.

**Is a death understandable?**
- **In the act: yes.** The kettle windup gives a full-body red flash and a red sparkle, the pot arcs, steam splashes on the deck, then a white hurt silhouette (`sheet_kettle.png`).
- **On the death screen: half.** The chart dims and your boat sinks. When a foe killed you, his full figure stands at a red flag with his weapons and the "more hearts" plate (`death_seq_100.png`, zoom `crop_death_killer.png`). That reads well.
- **The puddle death in run a showed no killer.** It showed one ~10 px white icon on a stick over a bone shape (`crop_dead_panel.png`), which I could not decode.
- **Nothing on the death screen shows the blow itself.**

**Residual risk.** Run d never landed a timed parry and still took 4 ships in 100 s. The original complaint is fixed, but sea 1 no longer teaches or demands the core verb. See problem 1 below.

---

## Fact 2: UI readability

**Now reads at a glance (1x, and better at 2x):**
- **Hearts.** Clean full/half/empty states (`hearts_row.png`). Below 2 hearts they blink white; at 1 hp there is a red vignette (`a_03222_hit_hp1.png`, `hud_low_baltic.png`).
- **Pistol** loaded icon and the **chain row** (blade, dagger, pistol cells, 13 px each).
- **Foe bars** for HP and posture, with a yellow posture pip that jumps on a parry (`strip_parry.png`).
- **Chart and harbour:** purse and stores at a 2x-scale font (`crop_chart_tl.png`).
- **Harbour wares** each play a live preview of the item in a fight when the cursor rests on them (`sheet_port_rt.png`). This is the best cause-and-effect UI in the game.
- **Derelict choice:** two plates. The strongbox plate shows coins plus a heart (the cost); the stores plate shows barrels (`hulk_0.png`). It reads without text.
- **Unparryables:** a full red flash during the windup, then a red outline for the rest of it (`strip_spike.png`, `strip_dsweep.png`).

**Still close to invisible:**
1. **Chart node meaning.**
   - Each node is a ~12x8 px ship icon. Under some nodes there are 1-3 red ticks of 1x3 px; next to some there are barrel and plank stacks (`zoom_chart_start.png`).
   - Nothing tells a newcomer that the ticks are crew size or what the barrels mean.
   - At 1x, the ship type (merchant vs cog vs warship) is a 2-3 px difference in the icon.
2. **Overlapping foes merge their bars.** Two adjacent foes give one long double bar (`zoom_boss3_foes.png`, `sheet_board.png` go-frames), so posture pips can't be told apart.
3. **Contrast in the Strait (dark sea).**
   - Brown-coated foes stand against the brown rail and hull. Grayscale luminance: foe torso 47-54 against hull band 34 (`gray_sheet.png` bottom-right, `zoom_boss3_foes_g.png`).
   - The hero keeps a light rim (torso 107 against sky 135) and still reads; foes do not.
   - The flooded hold is worse: hero and foe sink into the water tint (`c_04560_t.png`).
4. **Boarding choice.** The options are a dark ghost of the hero plus a 6-8 px icon at each entry (an anchor on the yard). The HUD is hidden during the choice (`sheet_board.png`, `run5_board_choice.png`). It is readable only once you know to press left/right.
5. **Both unparryable answers share one red.**
   - Spike's answer is "step back"; sweep's is "jump". Both get the same red full-body flash; only the tell point differs (low vs mid).
   - The player learns "can't parry", not "what to do instead".
6. **Death screen** (covered under fact 1): no picture of the killing blow, and an undecodable icon when the killer was a hazard.
7. **Harbour.** Prices are 4 px coin pips (`crop_quay.png`). Wares without a preview (the stores barrel) have nothing to explain them.

---

## Fact 3: art of ships, levels and backdrops

**Good (one line each):**
- **Sea backdrops** have real atmospheric perspective:
  - Baltic: teal haze bands with blue ship silhouettes.
  - Skerries: island castle and pines, desaturated with distance.
  - Strait: dark cloud streaks, rain, mastheads.

  Evidence: `sheet_ship_merchant.png` and `sheet_ship_cog.png`, three seas each.
- **The leg's sailing ship** has full sails and a curved hull. It is the best vessel in the game (`ex_01234_legmid.png`).
- **The quay backdrop** (gabled town, spire, lighthouse, stone quay) is coherent at 1x (`ex_07118_quay_r4.png`).
- **The derelict** has a listing hull, a torn sail and a sagging sheer, and reads as a wreck (`hulk_0.png`).
- **The chart** looks like a painted map: dithered shoals, coast ramp (`ex_00000_chart.png`).

**Still a primitive shape (named):**
1. **Every boardable hull is one box.** Merchant, cog, warship, fireship, ghost, every flagship and the hero's own ship (`full_*.png`, `boss_*.png`, `full_hub.png`) all have:
   - a dead-straight deck line, with no sheer;
   - vertical or stair-stepped stern and bow made of stacked rectangles (`zoom_warship_stern.png`);
   - rectangular fore and after castles;
   - no tumblehome and no curved wale.
2. **Ship types are mostly palette swaps.**
   - The ghost is the same hull in green (`full_ghost.png`); the fireship is the same hull darker (`full_fireship.png`).
   - The warship differs by a 1 px gold line and 5x4 px port squares.
3. **The planks are laid like brickwork** (staggered vertical seams), not long strakes following the hull.
   - The texture is 2-4 px flecks of random value. At 1x it reads as noise, not material (`zoom_cog_hull.png`).
   - Compare Dead Cells or Blasphemous: large value clusters, a lit top plane, a dark underside and a rim. Here there is one flat mid-value field with speckle.
4. **Aboard, ships have no sails.** There are only furled yard rolls (`full_merchant.png`). The leg shows a full-rigged ship; you then board a platform on poles, which breaks the fantasy.
5. **The underwater hull is a flat dark tint of the same rectangle** (`zoom_warship_stern.png`), with no refraction and no fade to depth.
6. **The hold cut-away** is a dark rectangle with evenly spaced posts and crates, the same in every ship type.
7. **Coherence with the characters.** Characters have a 1 px dark outline, a 3-4 step value ramp per material and a clear silhouette (`zoom_cog_hull.png`, the hero and the morning-star foe). The hull has no outline hierarchy and no light direction, so it reads as a different art pipeline. Owlboy and Hollow Knight keep both on one light model.

---

## Fact 4: adventure or a run of fights

**What happens between fights** (`explore.mjs`, seed 11, timeline `[chart 0, leg 86, aboard 254, chart 1076, …, quay 6958, chart 7238, leg 7320, aboard 7488, dead 9330, world 9590]`):

- **Chart.** Choose a course; an ~80-frame look at bot pace.
- **Leg.** A 168-frame (2.8 s) non-interactive sailing scene. A press shortens it. Half-way a find may come aboard (a barrel or a coin blinking in the purse).
- **Stops.** Each sea has exactly 1 port, 1 derelict, 1 storm, 1 flagship and **7-11 boardings** (seeds 1/5/11/23/42, from `chart.ts`). On a 6-node path you meet at most 2 non-fight stops.
- **Port.** Three stalls, 8 wares with live previews, a bell, the gangplank. No people on the quay, and the hero is not shown in town.
- **Derelict.** A binary choice: strongbox for a heart, or stores for free.
- **After a win.** A heart back in sea 1; coins and stores fly to the purse plate.
- **Flagship strongroom.** Pick 1 of 3, each with a preview (`strongroom_1.png`).
- **After a death.** The dimmed chart with your killer at a flag, the hearts offer, then home to the hub ship (`sheet_afterdeath.png`): a training dummy, a lectern and the bell.
- **Next voyage.** One swing at the bell.

**Time share.**

| Pace | Share aboard | Source |
|---|---|---|
| Scripted, fast (2 s per chart, 1.2 s boarding pick) | 63-70% | runs a-d (e.g. d: 4312 aboard vs 1890 other frames); 52% for e, which visited the harbour |
| Bot voyage | 78% | 7542 of 9620 frames aboard |
| Human, estimated | about 50% | per sea: 5 fights × ~17 s plus a ~40 s flagship ≈ 110-125 s aboard, vs ≈ 100 s between (6 charts × 6 s, 6 legs × 2.4 s, port ~45 s, derelict ~8 s) |

The "between" half is almost entirely menus and a fixed cutscene.

**Non-fight decisions per sea (seed 11):**
- 2-3 route forks (most nodes have one exit);
- 0-1 derelict choice;
- 1-4 harbour purchases;
- 1 strongroom pick;
- the hearts offer after a death.

That is **about 5-9**. The 4-5 boarding-entry picks are tactical combat choices and I don't count them.

**What is missing for "pirate adventure":** no crew, no ship of your own that changes (the hub ship is the enemy hull template), no gunnery or approach phase, no landfall or island, no people (port, derelict and chart are empty of characters), no events on legs beyond +1 barrel or coin. The rival who killed you waiting on the next voyage is the one genuinely piratical story thread.

---

## Rubric (1-5)

| Item | Score | Evidence |
|---|---|---|
| Responsiveness | 4 | The light attack is live on frame 7 (`swing` log: foe hurt at step 7). A buffered second press chains into light2 (frame 18) and lands at 23. A parry pressed at frame 15 against a 22-frame poke deflects at 22 (`parry` log). Real-time input latency was not measured. |
| Readability of threats | 3 | One foe: excellent red windup (`strip_spike.png`). Crowds: merged bars and low contrast in the Strait (34 vs 47-54 luminance). Unparryable answers share one colour. |
| Weight of hits | 4 | Light hit: 4-frame hitstop, crescent arc, white target flash, debris (`strip_swing.png`). Hit taken: 7-frame freeze, full white silhouette, red cross mark, knockback streaks (`strip_taken.png`). The streaks read a little like a projectile. |
| Parry satisfaction | 4 | 9-frame freeze, a one-frame screen veil, a star burst held at the blade, a yellow posture pip, a clear foe recoil from frame 31 (`strip_parry.png`). Sound not heard. |
| Cause-and-effect clarity | 3 | Previews in the harbour and strongroom are exemplary (`sheet_port_rt.png`). Chart ticks and barrels, the hazard-death icon and the puddle source stay unexplained. |
| Want-another-run | 3 | Death to new voyage is fast (death to hub in ~4 s, then one swing at the bell), and the rival is a hook. The hub is a bare deck, and every ship is the same box, so voyage 2 looks like voyage 1. |

---

## Remaining problems, ranked

1. **major: sea 1 is beaten without parrying.**
   - Evidence: run d (skill 0) took 4 ships in 100 s. Damage is halved and hearts return per ship.
   - Fix: keep the forgiveness, but make the first deckhand stop advancing until one parry lands (no text: its windup repeats slower, and it gets a posture break only from a parry). Give a parry-kill a visible bonus coin burst, so the verb is learnt and rewarded rather than optional.
2. **major: every hull is the same box.**
   - Evidence: `full_*.png`.
   - Fix: give the hull generator a sheer curve (deck y rises 6-10 px toward bow and stern), a curved bow stem and a raked transom instead of stair steps, and strakes that follow the curve. Add a lit top plank row, a dark bottom ramp and a 1 px outline on the outer silhouette.
   - Make each type a silhouette, not a tint: cog = high round castles and one mast; warship = two gun decks of ports with lids; ghost = holed hull with see-through ribs; fireship = charred black hull with ember cracks.
   - Show set or half-furled sails aboard, matching the leg ship.
3. **major: there is little to do between fights.**
   - Fix 1: a third stop kind with a decision and characters, e.g. a fishing boat or navy patrol hailing you: pay, run (costs stores) or fight harder.
   - Fix 2: let the hub ship change (a figurehead, a cannon, a crew member from a taken ship) so voyages leave a mark.
   - Fix 3: put a person in the harbour (a stall-keeper behind each stall reacting to the cursor).
4. **major: crowd readability.**
   - Fix: stack overlapping foe bars vertically, or show only the one under attack in full.
   - Add a 1 px light rim or back-light to foes on dark seas, as the hero already has; aim for at least 30 luminance points between foe and hull in the Strait.
5. **major: chart node information.**
   - Fix: on cursor rest, open a preview window like the harbour's: the ship type's deck at a small scale with its crew standing on it, and the stores reward flying from it. That replaces the unexplained 1x3 px ticks and barrel stacks without adding text.
6. **minor: unparryable answers share one red.**
   - Fix: keep the red flash, and add an answer-shaped tell: a low ground sweep line for "jump", a forward thrust streak for "back", drawn during the windup.
7. **minor: the death screen doesn't show the blow.**
   - Fix: show the last 40 frames before death in the plate's frame (the same window tech as the ware preview). For hazard deaths, show the hazard's source (the cook with his kettle), not a bare icon.
8. **minor: the boarding choice is a ghost plus a tiny icon.**
   - Fix: animate each entry (the bow vault, a swing on the line, a breach) in a small preview, and keep the hearts visible during the choice.
9. **minor: the underwater hull and the hold.**
   - Fix: fade the hull to the sea colour with depth plus a waterline caustic band; vary hold contents per ship type (cargo for the merchant, powder for the warship, bones for the ghost).

---

## Could not verify

- **Sound.** Headless Chromium, so no audio for hits, parries, the harbour bell or music. Whether every feature has sound is unchecked.
- **Real human play.** My newcomers are scripted, with exact reaction windows; a person may be slower to find jump or hook, or slower on the chart.
- **Real-time feel at 60 fps** (frame pacing, input latency) and the gamepad. I stepped the sim, except for short real-time checks of the harbour and derelict.
- **Seas 2 and 3** fights and flagships on a real voyage, and the won ending. I saw only their backdrops and boss decks from load scenes.
- **The derelict choice's outcome.** I forced the stop open via `set`, so the pick errored ("reading 'kind'"). The error was caused by my state injection, not normal play.

---
Saved by the lead. Build reviewed: b87876f.
