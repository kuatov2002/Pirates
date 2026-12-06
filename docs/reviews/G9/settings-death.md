# G9: the ship's articles (settings) and the death screen, critic review

## Pass 1 (feel-critic, 2026-12-06)

The critic drove headless Chromium with the project's Playwright against the dev server, using real held keys (90 ms) and a fake `getGamepads`, and read `captures/settings` and `captures/death` frame by frame.

| Feature | Verdict |
|---|---|
| g9.settings-rebind-kb | FAIL (B1) |
| g9.settings-rebind-pad | FAIL (B1) |
| g9.settings-shake-flash | PASS (minors), measured: the levels reach the presenter and survive a reload |
| g9.controls-in-settings | PASS |
| g9.death-screen | FAIL (B2, M4, M5, M6, M7) |

Settings rubric: Responsiveness 2, Readability 3, Cause-and-effect 2, Want-another-run 3. Death screen: Responsiveness 3, Readability 2, Weight 3, Cause-and-effect 3, Want-another-run 3.

Findings:
- **B1 (blocker):** the key just bound, still held, reads as a fresh menu press under its new binding. It re-arms the wait, binds the next key, or resets heavy (heavy cannot be rebound at all). The same happens on the pad, and the result is saved.
- **M1:** a second bind pushes the line's alternate out of every line.
- **M2:** the line that loses a key gets no cue, and binding sounds like starting to wait.
- **M3:** resetting a line can put one key on two lines or leave a line with none.
- Settings minors: kept lines not validated on load; browser keys (F5, Tab) can be bound; numpad names truncated; no preview for shake or flash; the strongest flash ignores the flash level; pad players start on the key column; a test pins source text; no test of the prefs reaching the presenter.
- **B2 (blocker):** the hero lit in the dark is drawn without the camera offset: two heroes on screen.
- **M4:** the tap that leaves the death chart also rings the bell at home, skipping the log and the chest.
- **M5:** pause on any chart opens a chain menu that is not drawn and takes all input.
- **M6:** the sinking boat is crude art blown up 3x; no splash; a waterline bar stays behind.
- **M7:** hard cuts between the fall, the chart and home.
- Death minors: the "dark" is a 55% wash; D113 lists less HUD than the chart shows; a duplicate `death` capture key hid the G1 capture; the test does not reach the real code.

## Resolution (lead, D115, D116)
All blockers and majors are fixed, and most minors. Left: no test of applyPrefs reaching the presenter (main.ts cannot load outside a browser; the critic measured it); the text-pinning test stays beside the new behaviour tests.

## Pass 2 (feel-critic, 2026-12-06)

Real held keys (40–700 ms) and a fake pad against the dev server; the music bus measured through an analyser.

| Feature | Verdict |
|---|---|
| g9.settings-rebind-kb | PASS |
| g9.settings-rebind-pad | PASS |
| g9.settings-volume | PASS |
| g9.settings-shake-flash | PASS |
| g9.controls-in-settings | PASS |
| g9.death-screen | PASS |
| g9.menu | FAIL (M1) |
| g9.ui-bans | PASS |

Every pass-1 finding is fixed (B1 on keys and pad, M1–M7, B2).

New:
- **M1 (major):** with a voyage kept from an earlier session, the chest hands over an heirloom and the kept voyage then drops it.
- m1: songs rendered on the main thread freeze frames in the first seconds.
- m2: the sinking ship sits under its node's icon and starts going down while the chart is still black.
- m3: heavy resets a line on a single tap; only a line's first slot can be rebound.
- m4: the chart draws stores and coins differently from the quay.
- m5: the music plays on through his fall.
- m6: on the pad, A brings him home but does not ring the bell.
- m7: some tests read source text or skip the real path.

## Resolution (lead, D119)
The seven features that passed are marked. M1 and m1, m2, m3 (the hold), m4, m5 and m6 are fixed; g9.menu goes back for review. Left: rebinding a line's second slot; tests that read source text where main.ts cannot run outside a browser.

## Pass 3, g9.menu (feel-critic, 2026-12-06): FAIL

Every pass-2 fix works (M1 the chest, m1–m6). Rubric: Responsiveness 4, Readability 4, Cause-and-effect 3, Want-another-run 4.

- **M1 (major):** the barred chest gives no reason: it clangs like a locked hold chest that needs more blows and never opens; nothing on deck shows a voyage is kept.
- m1: the log sounds like a menu. m2: no hitstop on the hub chest. m3: the death capture films the bot's second voyage. m4: tests skip the real save path. m5: after a loss the quickest restart passes the chest by. m6: the jump-ring's spark is in the air above the bell. m7: a test reads source text.

## Resolution (lead, D121)
M1: the barred chest has its own event and sound (a dull knock, no spark), an iron band and a padlock, its lid lifts a pixel; his little chart boat hangs on the bell's bracket while a voyage is kept. m1 (a page sound at the lectern), m2, m3, m4 (a test through saveVoyage and loadVoyage) and m5 (after a loss the heirlooms are laid out as he comes home) fixed. New capture `hub-kept`. m6 and m7 left.

## Pass 4, g9.menu (feel-critic, 2026-12-06): FAIL

Every D121 item works: the kept voyage reproduced live (barred chest, dull knock with hitstop, the bell carries on the kept voyage).

- **M1 (major, from the pass-3 m5 fix):** home after a loss was a black screen with the heirloom table: the fade-in from black counts down only when the world steps, and the table stopped it. This also broke the passed death screen's homecoming.
- m1: the chart boat on the bell's bracket read as more bracket. m2: the `hub-kept` capture sets the flag rather than a real save.

Rubric: Responsiveness 4, Readability 3, Cause-and-effect 4, Want-another-run 3.

## Resolution (lead, D122)
M1: the heirlooms laid out at home after a loss are taken back (the pass-3 m5 fix is withdrawn); home after a loss is again stood by the bell, out of the black, one swing from the next voyage, the chest still his in the hold. m1: his chart boat hangs on a line beside the bell, sky round it.

## Pass 5, g9.menu (feel-critic, 2026-12-06): FAIL

D122's fixes work: home after a loss steps the world from the first frame and fades up out of the dark by the bell; the real saved voyage bars the chest; the boat beside the bell reads against sky.

- **M1 (major, a D123 regression):** the new non-threat sparks were drawn with the camera offset twice: the bell's spark appeared 130 px from the bell (and coin, charm and read icons moved likewise on wide ships).
- m1: the boat can merge with horizon ships in some framings. m2: the death capture was stale. m3: the one-jump restart passes the chest by (accepted). m4: the hub-kept caption said three blows, two land. m5: the press that closes the first-launch articles also swings.

## Resolution (lead)
M1: the sparks are drawn in the already-moved context (captures/hub 0661: the spark on the bell). m2: refilmed. m4: caption corrected. m5: the closing press is held for the world. m1 left. Back for review.

## Pass 6, g9.menu (feel-critic, 2026-12-07): PASS

Every non-threat spark and icon sits on its source (0 px off at camera offsets to −280): the bell rung at the start and after a loss, the chest, coins on a wide ship, a charm's icon over his head. The press that closes the first-launch articles never swings (seven ways checked). The kept voyage through a real save works. Rubric: Responsiveness 4, Readability 4, Cause-and-effect 4, Want-another-run 4.

Minors, fixed before marking: the boat now hangs on the mast's open side; the heirloom table opens 14 frames after the chest bursts, so the hit and its spark play first.
