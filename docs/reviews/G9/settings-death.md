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
