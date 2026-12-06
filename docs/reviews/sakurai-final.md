# G10: Sakurai review of the whole game

The checklist is the `sakurai` skill's 14 chapters (0–13). Principles are cited by chapter and video number (#NNN). Each finding has a number (S1…), so g10.fixes can track it.

## Pass 1 (feel-critic, 2026-12-06): FAIL

How it was checked:
- Headless Chromium against the dev server: a fresh session (the first screen, the keys a newcomer tries), a voyage on seed 41 (the chart, a leg, boarding, a fight with the newbie bot to death, the death beat and chart, home, the bell, the next chart).
- First-leg crews tallied over 500 seeds (1000 boardings) in Node.
- Captures: hub, hub-log, port, reward, chain-menu, settings, chart-strait, parry-perfect, death-screen, boss1-full, boss1-blast, boss3, voyage-end, voyage-end-unlock.
- Frame data, docs/balance/draft.md.
- Not heard: sound judged from data. No real gamepad. No boss played by hand.

### Rubric
| Item | Score | Evidence |
|---|---|---|
| Responsiveness | 3 | Good once the keys are known (light 6/3/12, parry 12 shrinking to 4, about 5.2 s from death to the next fight). But on the first screen Enter, Z, X, C, E, F and a mouse click do nothing. |
| Readability of threats | 3 | The telegraph glint also marks about ten things that are not threats. Crowds overlap. A third of first ships carry the second sea's crews. |
| Weight of hits | 4 | Hitstop 4/8/9/14, both actors freeze; heavy hurt poses; the blast goes flash → fire → splash. |
| Parry satisfaction | 3 | Every Baltic foe has an unparryable; the deckhand picks the unparryable sweep 60% of the time at close range. |
| Cause-and-effect clarity | 2 | Wares are icons with no preview; the chain is not in the fight HUD; a charm firing shows the generic glint; taking an offered trophy is a hidden 12-frame hold; death does not show what killed him. |
| Want-another-run | 3 | Retry is fast, but the log shows the reward and not the deed; bot wins 1.1%; the victory picture has no hero in it. |

### Findings

**Ch. 0. Root idea.** Holds: the ship as a level-mechanism, taking a captain's blow by reading it, and the ordered chain are a mix none of the references has.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S1 | The hook reaches the player in the first minutes (#233) | The hub teaches guard, parry, finisher, climbing and the bell; the trophy read first shows at sea on an elite. The dummy's only attack, `pell`, has no signature. | Give the dummy a readable signature blow: a perfect parry reads it, the finisher takes it into a slot (dropped when the voyage starts, or kept as the keepsake). | important |
| S2 | Decide the target player (#146) | The GDD says what the game is, not who it is for. | One line in the GDD: the target player and how far they should get in runs 1–5. | minor |

**Ch. 1. Risk and return.** Holds: the parry window shrinks when spammed; the chest in a flooding hold.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S3 | The core risk/return action comes up often enough (#006, #191) | Every first-sea foe has an unparryable; 19 of 46 enemy attacks are unparryable; the deckhand at close range picks sweep 60%. | In sea 1, at least 65% of close-range picks parryable: deckhand sweep near 0.6 → 0.3, poke 0.4 → 0.7. Confirm with bots that a skilled bot's parries per ship go up. | important |
| S4 | A choice needs visible risk and return (#006, #236) | A leg shows only its provision cost; crew size grows with the column unseen; loot is the same on every ordinary ship. | Crew-size pips under each open ship node; loot gold +1 per man over crewBase. | important |

**Ch. 2. Difficulty, retry, rescue.** Holds: about 5.2 s from death to the next fight.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S5 | Never leave the player stuck; lower it more than you think (#211, #254, #127) | Bot wins 1.1%; newbie 0.12 ships a run; expert vs bosses 7–12% (D108); no assist, no difficulty option. | (1) A hearts line in the articles: 4/5/6, drawn as hearts, offered without shame. (2) 2 hearts back after each flagship's strongroom. (3) The first two columns of sea 1 at crewBase 1. (4) Retune further only after a human session (S33). | critical |
| S6 | The first sea gentle and itself (#240) | 33% of first-leg boardings are cogs with the second sea's monastery crews (seas.ts lists the cog in the Baltic; D095 fixed only the reverse). | In sea 1 a cog draws a Baltic crew, as D095 did for sea 2. | important |
| S7 | The first fight teaches the core (#240, #105) | 18% of first-leg crews are only musketeers and/or cooks, whose signatures are ranged and unparryable. | Column 0 always has one parryable melee foe near the boarding point. | important |
| S8 | Don't trap the player in a bad state (#211) | A kept voyage ends only by death or victory; a player on 1 heart and no stores must sail into a death to start fresh. | While a voyage is kept, a heavy blow at the bell scuttles it with its own toll, opens the chest and starts fresh. | minor |
| S9 | Keep death short (#116) | 2.7 s before a press works, every death. | Accept a press after 40 frames of the beat: straight to the chart. | minor |

**Ch. 3. Rewards and motivation.** Holds: the hero gets stronger within a run; the meta is horizontal.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S10 | Customisation shows its effect and can be tried (#180) | On the quay, in the strongroom and in the chest, a ware is a 9×9 icon; about 100 modifiers told apart by icon alone. Every modifier already has a testScenario. | When the cursor rests on a ware for 20 frames, loop its testScenario in a small framed window above it. | critical |
| S11 | Hang the goal in front of the player (#023) | The log draws only what each entry opens; the deed that earns it is never shown. | A pictogram of the deed in each undone cell; on the death chart the nearest undone entry glints. | important |
| S12 | The reward loop needs depth (#127) | 10 log entries against about 100 modifiers. | 20–30 more deeds tied to archetype actions, each opening existing modifiers; about 40% of the pool locked behind them. | important |
| S13 | Praise the player at the peak (#095) | The won voyage's last picture: icons, a stripe dawn, his ship a 20 px box; the hero not on screen. | His ship in the death screen's hull and sail art at 2×, the hero on the bow, sword up; gulls; sparks off the harbour bell. | important |

**Ch. 4. Introduction, time, tempo.** Holds: no logo or intro; the first frame is play.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S14 | No button that does nothing; playable without language (#104, #238) | A fresh player's Enter, Z, X, C, E, F and mouse click do nothing; key names are shown only in the articles. | Default secondary bindings (Z light, X heavy, C parry, V pistol, Enter light, mouse left light, mouse right parry); on the very first launch the articles open once over the hub, any action closes them. | critical |
| S15 | Complex controls need a way to be understood (#171) | Trophies fire with heavy + up/down; taking an offered one needs a 12-frame hold; neither is in the articles. | Two picture lines in the articles: heavy + up, heavy + down. Teach the first trophy at home (S1). | important |
| S16 | Cut waiting (#073, #244) | Each 70-frame leg cannot be skipped. | A press during the leg brings the boat in after 20 frames. | minor |

**Ch. 5. Controls and specs.** Holds: frame data matches CLAUDE.md; coyote time; edge-keeping.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S17 | One input, one meaning (#152, #104) | With an offer pending, heavy + direction swaps after a 12-frame hold but fires the old trophy under it. | While an offer is pending, any heavy + direction takes it into that slot. | minor |
| S18 | Key config allows duplicates (#195) | One key on two lines is forbidden. | Allow duplicates. Low priority: the swap works. | minor |

**Ch. 6. Motion.** Checked at G1; heavy hurt poses exist; silhouettes strong.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S19 | Show the character at the moments that matter (#106, #095) | No hero on the quay, in the strongroom, at the chest's choice, or at the voyage's end. | The hero at the stall with a short take pose; the voyage's end per S13. | minor |

**Ch. 7. Effects.** Holds: the blast's stages; a compact parry clash; a bigger red unparryable glint.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S20 | One sign, one meaning (#132) | The telegraph glint also marks a charm firing over the hero, recharge, read, guard up, the bells, the chest, coins, a flash and an appearance. | The glint for foe telegraphs only; a charm firing pops its own icon over his head; coins a gold twinkle; recharge a ring on the HUD slot. | important |

**Ch. 8. Graphics.** Holds: surfaces read clearly against a quiet sea.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S21 | Characters stand out by silhouette; the hitting thing stands out (#241, #035) | Hero, guard and cook stacked in about 40 px; the killing kettle came from behind the guard unseen. | With bodies overlapping, the hero drawn last with a 1 px ink outline, idle foes dimmed 15%; thrown things over all bodies. | important |
| S22 | People in places (#238) | The quay is three empty stalls. | A keeper at each stall who leans toward the cursor and nods on a buy. | minor |
| S23 | What matters readable at 1× (#145) | Chart ship icons 13×9, dim at 35%. | The open nodes drawn at 2×. | minor |

**Ch. 9. UI.** Holds: no text but key names; key config by pressing; levels felt where moved.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S24 | The HUD carries what makes play easier (#252) | The chain, the build's main axis, shows only in the pause menu. | A strip of chain cells under the hearts, the next slot lit, shown while a combo runs and fading out. | important |
| S25 | Show why you lost (#116) | The death beat lights only the hero; the killer fades with the rest. | Keep the killer lit, frozen in his attack pose, for the beat's first 20 frames. | important |
| S26 | The build where decisions are made (#118) | The chart shows hearts, coins and stores, not the chain or trophies. | A build strip on the chart under the stores. | minor |

**Ch. 10. Sound.** Holds: hit sounds start at attack 0; a limiter; a fast graded duck; hits 9 dB over the music; pan by screen position.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S27 | Listen on several setups, judge by ear (#054, #183) | No one has listened; the WAVs sit in captures/music. | A listening session on headphones and laptop speakers; log verdicts in DECISIONS; fix by ear. | important |
| S28 | Peak moments get their own sound (#009, #126) | A flagship plays the sea's song with the same battle layer as any boarding. | A flagship layer: the sea's tune moves into the battle layer an octave up with full drums, entering at the captain's phase. | important |
| S29 | BGM tempo fits the pace (#025) | A 72 BPM fight in the Skerries under 6-frame attacks. | Battle drums in double time over the same bars. | minor |
| S30 | One main theme, arranged; the KO sound on top (#126, #144, #032) | Each song its own tune; deathPlayer quieter than shot and finisher. | Build the sea tunes from the hub fiddle's opening motif; deathPlayer to 1.6. | minor |

**Ch. 11. Tuning and technical.** Holds, exemplary: data in src/data, measured frame data, deterministic sim, dev hook, sandbox scenes, bot sims.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S31 | One button applies a changed value to the running game (#046) | Data tables change only through an edit and reload. | A dev-only `__salt.tune(path, value)` into the data objects. | minor |
| S32 | Tests check behaviour | Some tests read source text where main.ts cannot run in Node. | Move the logic they pin into a module Node can load; test behaviour. | minor |

**Ch. 12. Team and judgment.** Mostly does not apply (one lead, agent reviewers). Holds: decisions on the spot, logged with alternatives.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S33 | Watch newcomers play (#246, #017) | Run length, the audio, the gamepad and difficulty judged by bots only. | Three people new to the game, 20 minutes each, observed in silence; before any balance change from S5. | important |
| S34 | Deferring is not a decision (#256) | D112 defers the plain ship to an art pass that no gate contains. | Make the art pass a feature with its capture, or cut the shot to what is drawn well (S13 covers it). | minor |

**Ch. 13. Planning, PR.** Barely applies: a static browser build shared by link.
| # | Violated principle | Evidence | Fix | Severity |
|---|---|---|---|---|
| S35 | Show the game screen first (#184, #141) | The README opens with prose; index.html has no description or image. | A GIF at the top of the README; `<meta name="description">` and `og:image`. | minor |
| S36 | The product image matches the contents (#101) | GDD: 35–45 min a run; bot median 11.3 min. | Re-measure with people (S33) and correct the GDD or the content. | minor |

### Summary
- critical: 3 (S5, S10, S14)
- important: 16 rows (S1, S3, S4, S6, S7, S11, S12, S13, S15, S20, S21, S24, S25, S27, S28, S33); the critic's own tally said 18, the rows hold 16
- minor: 17 rows (S2, S8, S9, S16, S17, S18, S19, S22, S23, S26, S29, S30, S31, S32, S34, S35, S36); the critic's tally said 21

### Top 5, in order
1. The controls answer the first press (S14).
2. An assist and a gentler sea 1 (S5, S6, S7), then newcomers watched (S33).
3. Preview every ware (S10).
4. The build and its effects in the fight (S24, S20, S25).
5. The trophy taught at home, the next deed in view (S1, S15, S11).

## Resolution (lead)
Pending: see DECISIONS from D120.

## Pass 2 (feel-critic, 2026-12-06): FAIL, one critical finding remains (S10)

Checked live (keys and mouse in real time, the first launch with webdriver masked, the hub, the quay and the strongroom, voyages to death and to a flagship), and in Node (every modifier's preview against a baseline, 1000 first-column boardings, 30 voyages each at 4 and 6 hearts).

### Rubric
| Item | Score |
|---|---|
| Responsiveness | 4 |
| Readability of threats | 4 |
| Weight of hits | 4 |
| Parry satisfaction | 4 |
| Cause-and-effect clarity | 3 |
| Want-another-run | 3 |

### Pass-1 findings
- Fixed: S1, S3, S4, S6, S7, S11, S14, S15, S21, S24, S25, S28.
- Partly: S5 (no longer critical: the assist is hard to find, the heal has no feedback), S13 (the hero at the end is a block, not his sprite), S19, S20 (three non-threats still on the glint).
- Not fixed, critical: **S10**: the preview played one generic duel for every ware; 84 of 102 came out identical to no modifier; chain wares sat in a slot the bot never reached; the test only checked that it ran.
- Deferred: S12 (its reason half sound: deeds that open already-free modifiers could ship now; no feature holds it), S27 and S33 (need people; S33 more urgent: the newbie bot cannot finish a voyage).
- Minors untouched: S2, S8, S9, S16, S18, S22, S23, S26, S29–S32, S34–S36.

### New
| # | Finding | Severity |
|---|---|---|
| P2-1 | The hearts assist cannot be found after the first launch. | important |
| P2-2 | Two hearts back after a flagship: no sound, no animation. | important |
| P2-3 | (S10's detail) the preview must play each modifier's own scene, and a test must check it differs from the no-modifier baseline. | critical |
| P2-4 | The press closing the first-launch articles also acts. | minor |
| P2-5 | «Маяк»'s flash, appear and guardUp still on the telegraph glint. | minor |
| P2-6 | The quay's HUD over the preview, the preview's own HUD under it. | minor |
| P2-7 | The preview stepped per frame drawn, not on the fixed step. | minor |
| P2-8 | The newbie bot never finishes a voyage: newbie balance numbers are void. | minor |

## Resolution (lead, D125)
S10/P2-3: the preview plays the modifier's own scene (src/ui/scene.ts, shared with the modifier tests), a 1× crop round the hero, no HUD of its own, on the fixed step; a test checks every modifier's scene comes out differently with it than without. P2-1: on the death chart of a first-sea loss on four hearts, six hearts with four lit and a gold arrow; up opens the articles at the hearts line. P2-2: the hearts given back fill one after the other in gold, with their own sound. P2-4 (fixed in D122's follow-up), P2-5 (flash and appear), P2-6, P2-7 fixed. P2-8 left.

## Pass 3 (feel-critic, 2026-12-07): PASS, no critical finding remains

How it was checked:
- **Build reviewed.** HEAD `b3f3ee9` (D125 plus D126). While I worked, the tree had uncommitted edits in progress in 17 files. On that tree the full suite failed: first 5 tests, then 531 with `ReferenceError: HEALTH is not defined`. So I exported HEAD with `git archive` to the scratchpad. There the suite passes (156 files, 695 tests) and `tests/preview.test.ts` passes 2/2. Every live check was run against `:5173` and then again on a server built from HEAD (`:5181`), with the same results.
- **The S10 gate, live.** Headless Chromium on the quay (`port:3`) and the strongroom (`reward:2`). The cursor was moved with presses and rested 200–230 steps on each kind of ware: a technique (dirk), a chain modifier (overboard-push), a charm (salt-pinch, dry-fuse), a voyage charm (needleless-compass) and a captain's blow.
- **The S10 gate, measured.** For all 96 modifiers that are sold or offered, I drew the preview exactly as `src/render/preview.ts` crops it (hero-centred 160×90, no HUD), once with the modifier and once without, and counted the pixels that differ inside the window. I did the same for the voyage charms' shrunk chart and quay. Ware frequencies come from Node over 500–1000 first ports and strongrooms.
- **P2-1 and P2-2, live.** A newbie bot sailed seed 41 to death. Then real key presses on the death chart: ArrowUp, ArrowRight, Escape, J. For the strongroom: `reward:2` with hp set to 3 and 2 hearts mended.
- **Not done.** Sound was not heard. No human played. D126's S9 and S16 were checked in code and tests, not replayed.

### Rubric
| Item | Score | Evidence |
|---|---|---|
| Responsiveness | 4 | A ware's preview opens 20 steps after the cursor rests on it (rew2/w0-f020). From step 40 of the death beat a press goes straight to the chart (`runflow.ts:266`). The first presses already answered in pass 2. |
| Readability of threats | 4 | The mint glint now marks only foe telegraphs, a foe's counter stance, the flagship horn and a gun being laid (`presenter.ts:203-205, 250, 266, 328`). A shade appearing is dust and spray (`:322`). |
| Weight of hits | 4 | Unchanged. Even the preview keeps it: the overboard-push window shows the hitstop, the man flying over the rail and the splash (s_w1z). |
| Parry satisfaction | 4 | Unchanged since pass 2. |
| Cause-and-effect clarity | 4 | The windows for 80 of 96 modifiers show the effect itself (cropdiff). It is not a 5: the tattoo, one ware in every port, has no window, and some other wares show nothing (P3-1). |
| Want-another-run | 3 | Fixed: the death chart now shows the next deed and the offer of more hearts, and it works live (death2h). Still open: 10 deeds against about 100 modifiers (S12), the hero about 4 px tall at the voyage's end (S13), and the newbie bot never finishes a voyage. |

### Status of findings open after passes 1–2
- **S10 / P2-3 (critical): resolved as critical.**
  - A ware's preview now plays its modifier's own scene.
  - Overboard-push: the hit, the man over the rail, the splash, then the loop restarts (scratchpad s_w1z.png).
  - Salt-pinch: the finisher, then the charm's pop and his posture bar emptying (s_w4z.png).
  - Disarm-hook and dry-fuse in the strongroom: the window sits clear above the three wares (rew2/w1-f060.png, s_rew.png).
  - Some wares still have no preview or a weak one. That is tracked as P3-1 (important).
- **S5: fixed.** The hearts offer is found where a stuck player looks (P2-1). The healed hearts have feedback (P2-2), with one flaw (P3-4). Retuning waits for S33.
- **S20: fixed.** «Маяк»'s flash and a shade's appearance are off the glint. `guardUp` keeps the glint, which is right: a foe's counter stance is a threat.
- **S2, S9, S16: fixed per D126.** Tests pass at HEAD; not replayed.
- **S35: partly fixed.** A meta description was added; there is still no README GIF and no `og:image`.
- **S13: partly fixed, unchanged since pass 2.** In captures/voyage-end/0200.png the hero on the bow is about 4 px tall.
- **S19: partly fixed, unchanged.**
- **S12, S27, S33: deferred, unchanged.** S33 remains the most urgent of the three.
- **S8, S18, S22, S23, S26, S29, S30, S31, S32, S34, S36: untouched (minor).**
- **P2-1: fixed, checked live.** After a first-sea death on 4 hearts, the chart shows six hearts with four lit and a gold arrow. Up opens the articles on the hearts line, right sets 5 (saved to prefs as `"hearts":5`), and the offer then goes away (death2h/01-up.png, 02-right.png, 03-esc.png).
- **P2-2: fixed, with a regression (P3-4).**
- **P2-4: fixed per D122's follow-up.** Not re-checked.
- **P2-5: fixed** (`presenter.ts:322`; the lighthouse flash has its own spark and sound).
- **P2-6: fixed.**
  - On the quay the window sits at x ≥ 104, clear of the purse and stores (port3/w0-f030.png).
  - The preview draws no HUD of its own.
- **P2-7: fixed.** `tickPreview` runs inside `liveStep` on the 60 Hz accumulator (`main.ts:217`). Measured live: the scene plays for its own number of steps (70 for dirk), holds 40, then restarts.
- **P2-8: open (minor).**

### New
| # | Finding | Evidence | Fix | Severity |
|---|---|---|---|---|
| P3-1 | **Some wares still show no effect when tried (#180).** (a) The tattoo, sold in every port, has no window. Its scenes exist (`mod-whale`, `mod-lighthouse`, …) but `modOfWare` returns null for a tattoo. (b) The chain modifiers keen, lead and long have no modifier record, so they get no window. One of them is on 11.5% of first quays and 7% of strongrooms, and keen is in the chest. (c) Some windows show nothing or almost nothing different. Shoal-chart and rum-bottle: 0 px. Needleless-compass: 2 px per frame, because the chart is shrunk 3× by nearest-neighbour and that drops 8 of every 9 pixels. Refund: 14 px per frame. (d) Some effects land in the HUD, which the preview does not draw. For scorched-palms and rope-knife the pistol is charged; for brass-earring and cursed-doll a heart comes back. Pistol and hearts are not drawn, and those windows differ by the same 1826 px: only the charm's pop icon. Whalebone, spyglass and shark-tooth also differ by only 1.7–2.7k px. (e) Some effects happen outside the hero-centred crop. Powder-horn's double blast happens off the window: only smoke at the edge. Dirk-throw's cut halyard is off it too: crates bob at the top edge, while a passive foe at the other edge points his sword at the hero for the whole loop. Taken together: at least one ware with a blank window or no window on about a quarter of first quays (15.7% blank, 11.5% none), on top of the tattoo on all of them. Only the charm's icon differs on 40.5%. | scratchpad cropdiff-head.json, pair-refund.png, pair-powder-horn.png, s_w0z.png (dirk), s_w3big.png (compass), freq.ts output | (a) One line in `modOfWare`: `if (w.kind === "tattoo") return Object.values(MODS).find((m) => m.ink === (w.ink ?? "whale"))?.id ?? null;`. (b) Give keen, lead and long modifier records and scenes. (c, d) Have the preview draw a small HUD strip with only what its scene changes: hearts, pistol, posture. (c) Voyage charms: crop the chart or quay at 1× around the node or stall the scene touches, instead of shrinking the whole screen. (e) Frame each scene once: run it headless and crop to the box around the hero and every event position, or put a `frame` rect in the capture definition. | important |
| P3-2 | **The preview test passes things the player cannot see.** For voyage charms, `outcome()` includes `s.fl.mods.length`, which always differs once the charm is given. Needleless-compass, hansa-medal, shoal-chart and rum-bottle pass only because of it. The test compares sim state, not the window, so effects off the crop or in the hidden HUD (P3-1 d, e) pass. It skips tattoos (`m.ink ? null`) and walks MODS, so keen, lead and long are never checked. | scratchpad hole.ts output; tests/preview.test.ts:16-35 | Drop `mods.length` from the outcome. Walk the stock pools (TECHS, CMODS, charms, TATTOO_IDS), not MODS. Add a Playwright check that compares pixels inside the window as the preview crops it, with and without the modifier, with a floor such as 1500 px over the loop that excludes the charm's pop icon. | important |
| P3-3 | **The mended hearts' fill overruns.** In `chart.ts:168` the gold flash is not limited to `i < run.hp`. When the hearts after the mend are below the maximum, an empty heart flashes gold too: with 3 of 4 after +2, three hearts flash for two given back. | scratchpad s_mend3h.png (frames 9–11: the 4th, empty heart goes gold, then dark) | `mending = mendAt >= 0 && i < run.hp && fl.mendT! > 0`. The working tree is rewriting this (`src/render/hearts.ts`), so carry the bound across. | minor |
| P3-4 | **A short hitch resets the preview.** `tickPreview` resets once 4 steps pass without a draw. A 70 ms hitch (GC, tab switch) restarts the 20-step rest and the scene. | preview.ts:37 | Reset only when a draw reports a different ware or none, not on missed steps. | minor |
| P3-5 | **The loop idles most of its length.** Overboard-push is over by step 40 of 80, then holds another 40: about 60% of the loop is a still deck (s_w1z). | s_w1z.png | End each scene's preview 20 steps after its last effect event and hold 20. | minor |

### Counts (open after pass 3)
- **Critical: 0.**
- **Important: 6.** New: P3-1, P3-2. Carried: S12, S13 (partly), S27, S33.
- **Minor: 17.** New: P3-3, P3-4, P3-5. Carried: P2-8, S8, S18, S19 (partly), S22, S23, S26, S29, S30, S31, S32, S34, S35 (partly), S36.

**No critical finding remains.** The pass-2 defect is gone: the generic duel came out the same as no modifier for 84 of 102 wares, and now 80 of 96 modifier windows show that modifier's own effect firing. What is left (P3-1) is a minority of wares, and a player meeting them is let down, not lost. The gate condition for g10.sakurai-pass2 is met. Fix P3-1 (a) and P3-2 first: both are a line or two, and the tattoo is on every quay.

---

- **Clean-tree caveat.** On the working tree (uncommitted edits in 17 files) the suite fails: 531 tests at one point, `HEALTH is not defined`. Run the full suite again before marking anything passed.
- **Not checked.** The sound of the previews and of the hearts filling (not heard), D126's S9 and S16 live, P2-4. Captures in `captures/` predate HEAD by minutes, so I judged from live runs, not from them.

Scratch evidence is in `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad`, most useful first:
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\cropdiff-head.json`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\s_w1z.png`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\s_w0z.png`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\s_w3big.png`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\pair-refund.png`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\pair-powder-horn.png`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\s_mend3h.png`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\s_d2h.png`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\s_rew.png`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\hole.ts`
- `C:\Users\chann\AppData\Local\Temp\claude\s\068594007666\scratchpad\freq.ts`
