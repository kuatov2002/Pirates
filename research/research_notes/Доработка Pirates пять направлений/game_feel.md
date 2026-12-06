# Game feel of melee hits and parries in 2D action games (for «Солёная сталь»)

Scope note: every source cited below was actually opened (WebFetch). Items seen only in search-result snippets are marked **[snippet only, unverified]** and are kept in Gaps or flagged inline. Frame numbers assume 60 Hz unless stated.

## 1. Jan Willem Nijman (Vlambeer), "The Art of Screenshake": the ~30 changes, their order and contribution

### Takeaway
The talk (INDIGO Classes 2013) starts from a dull side-scrolling shooter and adds ~30 small tweaks in a fixed order: animation and sound first, then pacing (enemy HP, fire rate), projectile readability, impact (hit animation, knockback, permanence), camera (lerp, framing, shake), player knockback, then "sleep" (hit pause), weapon kick, bass, explosions, and only at the end meaning (death) and balance. Hit pause comes after impact visuals and camera, not first. No primary transcript was available; the ordered list comes from a viewer's timestamped notes.

### Cited Findings
- The talk demonstrates "30 minor tweaks" to a "fairly dull side-scrolling shooter". Examples given: the screen shakes "slightly in the opposite direction of the player's gunfire", and "a 33% chance of enemies exploding harmlessly on death" — [Game Developer, "Vlambeer co-founder shares advice on building better action games"](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games)
- Ordered list with video timestamps (from a viewer comment by "The Cozy Design Space", not the speaker; wording paraphrased) — [theengineeringofconsciousexperience.com notes on the talk](https://theengineeringofconsciousexperience.com/jan-willem-nijman-vlambeer-the-art-of-screenshake/):
  1. 7:24 crude prototype
  2. 8:28 basic animations and sound
  3. 9:03 lower enemy HP
  4. 9:28 higher fire rate
  5. 9:45 more enemies
  6. 10:13 bigger bullets
  7. 10:39 muzzle flash
  8. 10:58 faster bullets
  9. 11:19 less accuracy (spread)
  10. 11:46 impact effect where bullets hit a surface
  11. 12:10 hit animation (enemy)
  12. 12:42 enemy knockback
  13. 13:18 permanence (lingering traces: corpses, casings, debris)
  14. 14:49 camera lerp (smoothed follow)
  15. 15:27 camera position (look-ahead/framing)
  16. 16:36 screen shake
  17. 17:15 player knockback (recoil)
  18. 18:06 "sleep" (brief freeze when hitting an enemy)
  19. 19:52 gun delay (animation)
  20. 20:01 gun kickback (animation)
  21. 20:23 strafing
  22. 20:36 shell casings
  23. 21:43 more bass
  24. 23:16 super machine gun
  25. 23:54 random explosion
  26. 23:59 faster enemies
  27. 24:40 more enemies
  28. 25:09 even higher fire rate + camera kick opposite to the shot direction
  29. 26:47 bigger explosions
  30. 27:54 more permanence (smoke from explosions)
  31. 29:04 meaning (player can die) + death animation
  32. 31:00 balancing
- The ordering, as reconstructed by a third party who rebuilt the demo, groups the same items: baseline/animation, time-to-kill and fire rate, bullet size/muzzle flash/speed, accuracy, impact (hit reaction, knockback, permanence), camera lerp, screenshake + player knockback, hit pause, recoil and random explosion — [search-result summary of DK Liao's itch.io devlog; the devlog page itself returned 403] **[snippet only, unverified]**

### Inferences
- What each step contributes (inferred grouping, not the speaker's words): steps 2-5 = pacing/"density" of feedback; 6-9 = readability and energy of the projectile itself; 10-13 = the world visibly receives the hit (cause → effect is legible and persistent); 14-17 = the camera and player body react, which communicates force; 18 = time emphasis (sleep) on contact; 19-23 = attacker-side weight (anticipation delay, kickback, bass); 24-30 = escalation and spectacle; 31-32 = stakes and tuning. The order mirrors the project's own "weak hit checklist" except that Nijman places hit pause after camera/shake, whereas CLAUDE.md puts hitstop first. Both orders are defensible; Sakurai treats hitstop as the primary impact signal (see section 2).
- Directly transferable to a melee pirate game: impact effect at the contact point, enemy hit animation + knockback, permanence (blood/splinters/dropped hats staying on deck), camera kick opposite the swing, player recoil on heavy hits, a brief "sleep", attacker anticipation delay, low-frequency layer in SFX, and stakes (death animation).

### Gaps
- No official transcript or slides were found; the step list is a viewer's paraphrase with timestamps. Exact frame counts for "sleep" or shake amplitudes in the talk were not found in any opened source. The YouTube video itself (https://www.youtube.com/watch?v=AJdEqssNZ-U) was not opened.

## 2. Hitstop / hit-pause: durations, who freezes, shaking the struck sprite, interaction with input

### Takeaway
Sakurai's rule: both attacker and victim freeze for the same duration; the victim shakes (horizontal on ground, vertical in air) with amplitude decaying over the freeze; the attacker shakes slightly and keeps creeping forward; the victim blends into the hurt pose over 4 frames inside the freeze; there is a hard cap. Smash's formulas give concrete scale: Ultimate ≈ 0.65 × damage + 6 frames, capped at 30 (20 in Melee), with ×1.5 for electric hits. A useful asymmetry: on a Smash perfect shield only the attacker freezes.

### Cited Findings
- Hitstop "emphasizes the power of impact"; it suits 2D more than 3D fighters and is kept shorter in games with many actors so freezes don't stall play — [Source Gaming translation of Sakurai's Famitsu column vol. 490](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/)
- Both characters freeze for the same length of time; stronger attacks generally get longer freezes but duration is set per attack (Marth's sword tip gets more than the blade edge); projectiles get less; electric attacks get a multiplier; there is a maximum regardless of damage — [Source Gaming / Sakurai vol. 490](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/)
- The struck character vibrates to suggest shock: side-to-side when grounded, up-and-down when airborne; amplitude starts large and shrinks over the freeze based on total freeze frames; hurtboxes stay in place (only the sprite shakes); vibration is scaled for camera distance — [Source Gaming / Sakurai vol. 490](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/)
- After the first flinch frame, the victim transitions smoothly into the hurt pose over 4 frames during hitstop. The attacker also vibrates slightly and keeps moving at a tiny speed during the freeze (disabled for some moves) — [Source Gaming / Sakurai vol. 490](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/)
- Smash hitlag formulas (frames, d = damage %): Smash 64 ⌊d/3+4⌋ (JP); Melee ⌊d/3+3⌋; Brawl/Smash 4 ⌊(d×0.3846+5)×h⌋; Ultimate ⌊(d×0.65+6)×h⌋ (with further multipliers). Electric ×1.5; crouch-cancel ×0.67; shielding ×0.67; per-hitbox multiplier h (0 = no hitlag) — [SmashWiki, Hitlag](https://www.ssbwiki.com/Hitlag)
- Caps: Melee 20 frames; Brawl onward 30 frames (20 for a crouch-cancelling victim); Smash 64 uncapped but rarely above ~19 — [SmashWiki, Hitlag](https://www.ssbwiki.com/Hitlag)
- Both usually freeze; attacker freezes on the hit frame, victim on the first flinch frame and shakes. Exceptions: no knockback → target gets no hitlag; **perfect shield → attacker gets hitlag, defender gets none**. Victims can SDI (nudge position) during hitlag; attack hitboxes stay active during hitlag — [SmashWiki, Hitlag](https://www.ssbwiki.com/Hitlag)
- The Pichlmair & Johansen survey of 200+ game-feel sources calls hit stop "maybe the best researched phenomenon in the area of impact feedback visualisations", though the cited work is mostly practitioner material, not experiments — [Pichlmair & Johansen, "Designing Game Feel. A Survey" (arXiv 2011.09201)](https://ar5iv.arxiv.org/html/2011.09201)
- Practitioner framing: games "pause the animation for a few frames on a strong hit", and "larger attacks can stretch the freeze and the sound together" — [eXputer, "What Makes Combat Hits Feel Heavy in Action Games?" (journalist piece, no numbers)](https://exputer.com/?p=449225)
- Epic of Kings uses a "slight" hit pause and zero cross-fade into hit animations to avoid floatiness (no duration given) — [Massoudi, "The Role of Animations in Hit Effects", Game Developer](https://www.gamedeveloper.com/programming/the-role-of-animations-in-hit-effects)

### Inferences
- Applying Ultimate's formula as a scale reference: a 5 % jab → 9 f, 10 % → 12 f, 20 % → 19 f. Smash's values are longer than the project's light 3-4 f / heavy 6-8 f; that is consistent with Sakurai's note that more actors on screen → shorter freezes. For a 1-vs-crowd pirate deck fight, the project's shorter values are reasonable; the finisher 12+ f sits in Smash's normal range.
- Concrete per-hit recipe consistent with the sources: freeze both actors; offset only the struck sprite (not its hurtbox) by ±1-2 px at 480x270, horizontal on deck and vertical if airborne, amplitude decaying linearly to 0 over the freeze; attacker sprite ±0-1 px; victim reaches hurt pose by frame 4 (CLAUDE.md already says ~4 f, matching Sakurai). Keep a hard cap on total hitstop per second when several hits land together.
- Perfect parry asymmetry: Smash's perfect shield freezes only the attacker. For «Солёная сталь» this suggests freezing the enemy for the full 8-10 f while letting the player's freeze end earlier (or letting buffered input fire on the first unfrozen frame), so the parry reads as "the enemy got stopped" rather than "the game paused me". This is an inference to A/B test, not a sourced rule for parries.
- Input: none of the opened sources specify buffering during hitstop. The project rule (sample input every step, fire buffered input after the freeze) is the standard approach but is not sourced here.

### Gaps
- Hollow Knight, Dead Cells and Sekiro hitstop frame counts: no reliable source found (search results only had unsourced fan pages; one site even contradicted the wiki on whether Hollow Knight has parries). Not reported.
- Sakurai's YouTube video "Eight hit stop techniques" was only seen via search snippets (techniques reportedly: control duration, interpolate into damage pose, keep attacker moving slightly, shake more on the victim, keep hitbox in place, horizontal vs vertical shake, scale shake by camera distance) **[snippet only, unverified]**; it matches the Famitsu column above. Part 2 of the Famitsu column (vol. 491) was not opened.
- Fighting-game (Street Fighter) hitstop tables were not opened.

## 3. Perfect parry / deflect feedback (Sekiro, Hollow Knight, Nine Sols, Blasphemous 2, Hi-Fi Rush, Lies of P, Ghost of Tsushima)

### Takeaway
Sekiro's deflect window is 12 frames (0.2 s) and shrinks to as little as 4 frames with repeated presses, resetting after 30 frames or a successful deflect — exactly the values in CLAUDE.md. Developer statements on what makes the parry an event emphasise (a) a whole-game freeze including sound and music (ULTRAKILL), (b) a strict window so a parry still "feels like a parry", (c) tangible reward that resets resources or opens a counter (Nine Sols, Steel Carnelian), and (d) a graded outcome (perfect vs. imprecise). Per-game sensory specifics (clang layering, spark colour, slow-mo durations) for the named titles were not found in opened sources.

### Cited Findings
- Sekiro deflect window: "12 frames by default (0.2 seconds before the attack hits)"; recent Guard presses shrink it to "as little as 4 frames, even 0 frames if you spam it too fast"; the penalty clears after 30 frames and immediately after a successful deflect; too-early press just guards — [Fextralife Sekiro wiki, Deflection](https://sekiroshadowsdietwice.wiki.fextralife.com/Deflection) (community wiki, not official)
- Each deflect builds enemy posture "by a significant amount"; posture damage per deflect increases when several are chained in a short period; most enemies are briefly staggered after a deflect, opening a small counter window — [Fextralife Sekiro wiki, Deflection](https://sekiroshadowsdietwice.wiki.fextralife.com/Deflection)
- ULTRAKILL (Arsi "Hakita" Patala): "The entire game, including all sound and music, freezes for a moment on a successful parry"; a parry accepted "a full second too early ... no longer feels like a parry"; projectiles wait "a few frames" after touching the player before dealing damage, giving a grace window; "The whole appeal is putting yourself at high risk for a high reward based purely on your own skill" — [Game Developer, "What goes into a good parry system?"](https://www.gamedeveloper.com/design/what-goes-into-a-good-parry-system-)
- Nine Sols (Shihwei "Vincen" Yang, Red Candle): a precise parry negates the attack and opens a counter; a slightly imprecise parry still interrupts but deals temporary (recoverable) damage to the player; the held "unbounded counter" stops powerful attacks but exposes the player while held; "That arc, from struggle to mastery, is the satisfaction" — [Game Developer, parry systems](https://www.gamedeveloper.com/design/what-goes-into-a-good-parry-system-)
- Steel Carnelian (Ben Safford, Catbird Soft): "The worst kind of parry is one that's too good"; parrying "puts ammo back in the player's clip, refills their boost gauge, and increases their score multiplier"; reflected projectiles go back at enemies — [Game Developer, parry systems](https://www.gamedeveloper.com/design/what-goes-into-a-good-parry-system-)
- Tails of Iron (Jack Bennett, Odd Bug): attacks are colour-coded — red attacks can only be dodged, long-range white attacks must be blocked; mistimed parries are meant to be felt as real hits — [Game Developer, parry systems](https://www.gamedeveloper.com/design/what-goes-into-a-good-parry-system-)
- ULTRAKILL also notes "parries are not at all required for good combat" if other defensive options exist — [Game Developer, parry systems](https://www.gamedeveloper.com/design/what-goes-into-a-good-parry-system-)

### Inferences
- "Event vs routine" levers that the sources support: (1) scarcity/strictness of the window (12 f with spam shrink → each success is earned); (2) a global, not local, freeze — ULTRAKILL stops music and all SFX, so the parry is the only sound in that instant; (3) a graded result (perfect vs. imprecise in Nine Sols) so the perfect one is visibly better; (4) reward that changes the fight state immediately (stagger window, resource refill, posture jump; Sekiro's chain bonus makes consecutive parries escalate).
- For «Солёная сталь»: on perfect parry, duck or cut music and ambient for the hitstop duration (8-10 f), play a distinct bright metallic clang that never plays elsewhere, spawn sparks at the blade-contact point, give the enemy a visible stagger pose and a posture-bar jump, and escalate (pitch up a step, bigger spark, more trauma) for the 2nd/3rd consecutive parry, mirroring Sekiro's escalating posture damage. Keep the normal block sound duller and lower so the two are distinguishable by ear alone.
- The unparryable colour flash in CLAUDE.md matches Tails of Iron's colour coding.

### Gaps
- Sekiro sound design (clang layering, pitch), spark/flash details, and the visual difference between perfect and non-perfect deflect: not found in opened sources. A Game Informer interview where Miyazaki reportedly links the constant clanging to tension was only seen as a snippet **[snippet only, unverified]**. A "DSAnimStudio" datamine reportedly confirming frames 1-12 deflect / 13-36 block was seen only as a snippet **[unverified]**.
- Hollow Knight nail clash, Blasphemous 2, Hi-Fi Rush, Lies of P, Ghost of Tsushima: no opened source gave concrete feedback details or numbers. A GamesRadar article says Clair Obscur: Expedition 33's developers "had to turn to sound to fix" parrying, but the body did not load (headline only).
- No source gave slow-motion durations after a parry.

## 4. Hit reactions: flinch/knockback, damage numbers, flash frames, squash/stretch, anticipation/follow-through

### Takeaway
Opened sources support: start the reaction from an already-damaged pose (energy transferred in the attack direction), zero blend time into hit animations, fast start / slow end of the reaction, direction-specific reactions, additive shakes for enemies in uninterruptible animations, and enemy knockback plus permanence (Nijman). Concrete frame counts for anticipation/follow-through and research on damage numbers or white flash were not found in opened sources.

### Cited Findings
- Hit animations should start from a damaged pose because the hit transfers kinetic energy, pushing the victim in the attack direction; the reaction should start quickly and end slowly; cross-fade into the hit animation should be zero to avoid floatiness; reactions can be directional or depend on the victim's current state — [Massoudi, "The Role of Animations in Hit Effects"](https://www.gamedeveloper.com/programming/the-role-of-animations-in-hit-effects)
- Enemies in long, non-cancellable attack animations still get visible reactions via additive "shake" layers on top of the attack — [Massoudi](https://www.gamedeveloper.com/programming/the-role-of-animations-in-hit-effects)
- Sparks and blasts at contact help hits feel stronger; heavier attacks get more camera shake amplitude and frequency — [Massoudi](https://www.gamedeveloper.com/programming/the-role-of-animations-in-hit-effects)
- Victim reaches hurt pose over 4 frames inside hitstop — [Source Gaming / Sakurai vol. 490](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/)
- Nijman's sequence adds hit animation, then enemy knockback, then permanence, then a death animation once there are stakes — [talk notes](https://theengineeringofconsciousexperience.com/jan-willem-nijman-vlambeer-the-art-of-screenshake/)
- Juice amount matters: in Kao's study (cited by the survey), "medium and high levels of juiciness outperformed extreme levels and the absence of juiciness" on player experience, intrinsic motivation, play time and performance — [Pichlmair & Johansen survey](https://ar5iv.arxiv.org/html/2011.09201). Sample size N = 3018 and the four conditions (none/medium/high/extreme) come from search snippets of Kao 2020, *Entertainment Computing* **[N snippet only, unverified]**
- A follow-up (Kao, Ballou, Gerling, Breitsohl, Deterding, "How does juicy game feedback motivate?") reportedly found that feedback tied to success raised motivation while pure amplification reduced it, possibly by impeding agency **[snippet only, unverified]**

### Inferences
- For 480x270 pixel art: make frame 1 of the hurt reaction already displaced 1-2 px in the hit direction with a strong pose (no in-between), hold during hitstop with Sakurai-style shake, then ease out slowly. Heavy enemies mid-windup should get an additive sprite jolt/flash rather than an interrupt, so the hit is acknowledged without cancelling the telegraph.
- The Kao result argues for juice that is contingent on player success (parry, finisher) rather than uniform amplification on every hit — keep light hits modest and reserve the biggest effects for perfect parries and finishers.

### Gaps
- "Juice it or lose it" (Jonasson & Purho) was not found by search and not opened; no content from it is reported.
- No opened source gave anticipation/follow-through frame counts for weighty attacks, white flash frame counts, or squash/stretch amounts. No source on damage numbers vs. none.

## 5. Sound: layering, pitch variation, ducking, role of sound in perceived weight

### Takeaway
Practitioner guidance converges on transient (bright click, >1 kHz) + body (mid metallic/drum) + sub (30-60 Hz falling over 200-400 ms) + short tail, all on the same frame as the visual contact, with tails kept to a few hundred ms in games because impacts repeat. Weight comes mainly from the low end; sharpness from the first milliseconds; any audio lag after the visual contact makes a hit feel disconnected. Dropping background audio before/at a big hit (and ULTRAKILL's full audio freeze on parry) makes the impact louder by contrast. No controlled studies on sound and perceived weight were opened.

### Cited Findings
- Layer structure: transient — short bright click/crack mostly above 1 kHz; body — mid-range weight (tom, kick, metallic resonance); sub — sine ~30-60 Hz falling in pitch over ~200-400 ms; tail — dark reverb on the body, sub kept dry; all layers on the same downbeat; high-pass around 25 Hz — [Violet Recording, "How to Make Impact and Hit Sounds"](https://violetrecording.com/how-to-make-impact-sounds/)
- For games, shorten everything: impacts fire many times and long tails fatigue; trim the body, keep the transient crisp, reduce the sub so it doesn't mask other sounds; game impacts are "a few hundred milliseconds" vs 800 ms+ for trailer hits — [Violet Recording](https://violetrecording.com/how-to-make-impact-sounds/)
- "Weight comes from the low end of the sound," sharpness from the first few milliseconds; "A sound that arrives even slightly after the visual connection makes a hit feel disconnected"; some games lower background audio during a boss wind-up so the hit lands against quiet, and the "jump from near silence to a full impact sound" makes a blow feel larger — [eXputer](https://exputer.com/?p=449225) (journalist, no named developer sources)
- ULTRAKILL freezes all sound and music on a successful parry — [Game Developer, parry systems](https://www.gamedeveloper.com/design/what-goes-into-a-good-parry-system-)
- Nijman's "more bass" step (21:43) is a distinct improvement in the sequence — [talk notes](https://theengineeringofconsciousexperience.com/jan-willem-nijman-vlambeer-the-art-of-screenshake/)

### Inferences
- ZzFX mapping (each ZzFX call is one synthesized voice, so layer by firing 2-3 calls on the same sim frame): (1) transient = very short noise burst, high frequency, ~10-30 ms; (2) body = metallic tone (square/saw with slight bend) ~80-150 ms; (3) sub = sine 40-60 Hz with negative pitch slide ~200 ms, only on heavy hits/finishers/parries. Trigger SFX on the contact frame (first hitstop frame), never after the freeze ends.
- Pitch variation: randomise pitch per hit by a small amount using the seeded sim PRNG (or a render-side seeded RNG) to avoid machine-gun repetition; use deliberate upward steps for consecutive perfect parries so they escalate. The ±range is not sourced.
- Ducking: dip music on heavy hits for the hitstop duration; cut it entirely (ULTRAKILL-style) on perfect parry and finisher.

### Gaps
- No academic studies on sound and perceived impact weight were opened (a TU/e paper "That sounds juicy" appeared only in search results). No source gave pitch randomisation ranges in semitones or ducking dB/time constants.

## 6. Camera: trauma model, directional kick, zoom punch, flashes; comfort/accessibility limits

### Takeaway
Eiserloh's trauma model as implemented in Bevy's official example: trauma in [0,1], added per event and clamped, decays linearly (0.5/s → 2 s from full), shake = trauma², offsets = Perlin noise × shake × max (separate noise channels for x, y, rotation). Nijman adds a directional camera kick opposite the shot. Accessibility guidance (Xbox XAG 117) says avoid camera shake or let players turn it off, ideally with a 0-100 % slider (Halo Infinite).

### Cited Findings
- Bevy's 2D screen-shake example follows Eiserloh's GDC talk "Math for Game Programmers: Juicing Your Cameras With Math": `TRAUMA_DECAY_PER_SECOND = 0.5` (linear), `TRAUMA_EXPONENT = 2.0`, `MAX_ANGLE = 10°`, `MAX_TRANSLATION = 20 px`, `NOISE_SPEED = 20`, `TRAUMA_PER_PRESS = 0.4` (clamped to [0,1]); offsets = 1D Perlin noise in [-1,1] × trauma² × max, with input offsets +0/+100/+200 for rotation/x/y; the original transform is restored each frame — [Bevy example "2D screen shake"](https://bevy.org/examples/camera/2d-screen-shake/)
- Heavier attacks get more shake amplitude and frequency; FOV narrowing heightens danger but distracts in multi-enemy fights — [Massoudi](https://www.gamedeveloper.com/programming/the-role-of-animations-in-hit-effects)
- Camera kick opposite to firing direction; camera lerp and camera position precede screenshake in Nijman's sequence — [Game Developer on Nijman](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games); [talk notes](https://theengineeringofconsciousexperience.com/jan-willem-nijman-vlambeer-the-art-of-screenshake/)
- XAG 117: "Avoid the use of camera shake, camera bobbing effects, motion blur ... or provide an option to turn off these behaviors"; avoid repetitive side-to-side or up-and-down motion except core gameplay; Halo Infinite offers per-effect sliders 0-100 % for screen shake, radial blur, full-screen effects and speed lines; Cyberpunk 2077 scales "additive camera motions" — [Xbox Accessibility Guideline 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)
- Reported effect of juice level on experience (extreme < high/medium) — see section 4 — [Pichlmair & Johansen survey](https://ar5iv.arxiv.org/html/2011.09201)

### Inferences
- Scale check: Bevy's 20 px max on a typical HD window is ~1-2 % of screen width; the project's 4 px on 480 px width is ~0.8 %, i.e. already conservative. With trauma², a light hit adding 0.3 trauma gives 0.09 × 4 = 0.36 px → rounds to 0 with integer camera (no subpixel). So at 480x270 light hits will produce no visible shake unless trauma per light hit is ≥ ~0.5 (0.25 × 4 = 1 px). This is a real constraint for the project: either accept that light hits rely on hitstop + sprite shake only (arguably correct), or use the directional kick (a fixed 1 px offset for 1-2 frames) for light hits.
- Rotation shake is unsuitable at 480x270 pixel-perfect (rotating the camera breaks pixel grid); use translation only.
- Directional kick: offset the camera 1-2 px along the hit direction for 1-2 frames, then let trauma noise take over — Nijman's opposite-to-shot kick translated to melee.
- Zoom punch: an integer-upscaled 480x270 canvas cannot zoom smoothly without breaking pixel crispness; a 1-frame white/colour flash or vignette is the safer "punch" for this renderer (inference).
- Add a shake-intensity setting (0-100 %) and a flash-reduction toggle to satisfy XAG 117.

### Gaps
- Eiserloh's talk/slides were not opened directly; parameters above come from Bevy's implementation that cites it. No source for chromatic-aberration flashes. Flash-frequency limits for photosensitivity (e.g. "3 flashes per second") were not in the opened XAG 117 page.

## 7. How to evaluate feel dynamically, and known pitfalls

### Takeaway
The evidence base for evaluation is mostly practitioner method: Nijman's and Sakurai's with/without comparisons (A/B toggles of single effects), and Kao's large between-subjects comparison of juice levels showing an inverted-U (none and extreme both worse). Pitfalls supported by sources: too much juice (Kao), freezes that are too long when many actors are on screen (Sakurai), motion sickness from shake (XAG 117), parries that are "too good" or too lenient (Safford, Hakita), and audio arriving after visual contact.

### Cited Findings
- Nijman demonstrates each of ~30 tweaks one at a time on the same build — an incremental A/B method — [Game Developer on Nijman](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games); a recreation exposes toggles for camera lerp and hit pause **[snippet only, unverified]**
- Sakurai keeps hitstop shorter in multi-character games to avoid giving a third party free hits and slowing play; a cap applies regardless of damage — [Source Gaming / Sakurai vol. 490](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/)
- Medium/high juice beat none and extreme on experience, motivation, play time and performance — [Pichlmair & Johansen survey citing Kao](https://ar5iv.arxiv.org/html/2011.09201)
- "The worst kind of parry is one that's too good"; a too-early-accepted parry "no longer feels like a parry" — [Game Developer, parry systems](https://www.gamedeveloper.com/design/what-goes-into-a-good-parry-system-)
- Audio lagging the visual contact makes a hit feel disconnected — [eXputer](https://exputer.com/?p=449225)
- Camera shake and repetitive motion cause motion sickness; provide off switch / slider — [XAG 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)

### Inferences
Evaluation protocol for «Солёная сталь» (synthesised from the above; not a sourced standard):
- Frame-step review with the existing `npm run capture` scenarios: for each hit type, verify on the captured frames (a) contact frame = first hitstop frame = SFX trigger frame = spark spawn frame; (b) victim in hurt pose by frame ≤4; (c) struck-sprite shake decays to 0 by the last hitstop frame; (d) camera offset is an integer and ≤4 px; (e) buffered input fires on the first post-freeze frame.
- Single-effect A/B: toggle one layer at a time (hitstop, sprite shake, sparks, shake, SFX sub layer, music duck) on an identical seeded scenario and compare videos side by side, Nijman-style; also test "all off" and "all doubled" to find the inverted-U plateau (Kao).
- Distinguishability test: with eyes closed (audio only) a tester should tell light hit / heavy hit / block / perfect parry apart; with sound muted they should tell them apart visually.
- Responsiveness check: measure input-to-first-visible-response frames with hitstop on; the player's own freeze should never delay a buffered parry/attack beyond the freeze end. Cap total hitstop per second during multi-hits (Sakurai cap).
- Playtest questions: Which hit felt strongest and why? Did any parry feel like luck? When did the screen motion bother you? Did you notice the music stop on parry? After dying, did you want another run? (Map to the CLAUDE.md rubric.)
- Pitfalls to watch: shake on every light hit (fatigue, nausea); hitstop stacking in crowds; parry effects so big they lose meaning if spammable; long SFX tails smearing rapid hits; music duck that pumps audibly on frequent light hits.

Checklist with numbers for this project (sources in sections above):
| Item | Value | Basis |
|---|---|---|
| Perfect parry window | 12 f, shrink to min 4 f on repeated presses, reset after 30 f or success | Sekiro (Fextralife) |
| Hitstop both actors | same duration both; perfect parry option: attacker-only extra freeze | Sakurai; Smash perfect shield |
| Hitstop scale reference | Smash Ultimate 0.65×dmg+6 f, cap 30 f (Melee cap 20) | SmashWiki |
| Victim shake | horizontal on ground, vertical in air, decaying over freeze; hurtbox fixed | Sakurai |
| Attacker during freeze | slight shake, tiny forward creep | Sakurai |
| Hurt pose | reached in 4 f | Sakurai |
| Hit reaction | start from displaced damaged pose, zero blend, fast in / slow out | Massoudi |
| Shake | trauma∈[0,1], shake=trauma², linear decay ~0.5/s, noise-driven, translation only at 480x270 | Eiserloh via Bevy |
| Directional kick | camera moves opposite the shot/along the hit | Nijman |
| Parry audio | whole game audio freeze for the parry moment | ULTRAKILL (Hakita) |
| Impact SFX | transient >1 kHz + body + sub 30-60 Hz falling 200-400 ms; total a few hundred ms; on contact frame | Violet Recording; eXputer |
| Juice amount | aim for medium-high, not extreme | Kao via survey |
| Accessibility | shake/flash slider 0-100 % | XAG 117 |

### Gaps
- No opened source gave a formal playtest questionnaire for game feel or measured thresholds for "hitstop that kills responsiveness". GMTK videos, Sakurai's YouTube videos, and Team Cherry / FromSoftware / The Game Kitchen interviews on feel were not found or not opened.
