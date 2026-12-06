# G8: sound and music, critic review

## Pass 1 (feel-critic, 2026-12-06): FAIL on every feature

Judged from code, data and Node measurements only (nothing heard; the browser was in use by another review).

Rubric (the sound's share): Weight of hits 3, Cause-and-effect 3, Want-another-run 3, Responsiveness 3.

Findings:
- **M1:** sounds panned by world x, not screen x: on wide ships everything sits hard right.
- **M2:** no limiter; stacked heavy sounds reach 1.03–1.28 at the output.
- **M3:** the loudness gate compared a hit's peak with the whole loop's RMS (silences included), ignored the pan law, and left out hurt and block. Measured fairly, a hit stood 6.5 dB over battle music, block 3.6.
- **M4:** held notes stop after 0.3–0.9 s however long they are written; 15–36% of each song near-silent.
- **M5:** the battle layer is one generic bar for all seas, its pulse rubs against the harmony, and its kick is the loudest thing in the music.
- **M6:** loops of 16–27 s, repeating about 40–50 times a sea.
- **M7:** songs rendered on the main thread: 60–70 ms stalls in the first seconds.
- **M8:** the duck reaches depth only after the hit's transient; one depth for every hitstop; blasts never duck.
- Minors: guardbreak and deathFoe start with a fade-in; the ui bus copies the sfx bus; the log opens silently; the "crossfade" is a cut-in; D117 misstates the fade times; the sound test checks text; a low semitone in the Skerries song.

## Resolution (lead, D118)
All majors and the minors but m6 (the sound test still reads the presenter's cases as text) are fixed.
