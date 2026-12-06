# HUD and combat-state readability for low-res 2D action games

Scope note: 17 tool calls. Several primary pages were unreachable (Rock Paper Shotgun blocked the fetcher; the Caroux & Isbister preprint was behind bot protection; Creative Bloq truncated). Where a claim comes from memory rather than an opened page it is put under Gaps or marked "UNVERIFIED" in Inferences. Applicability context: «Солёная сталь», 480x270 internal, integer upscale, Sekiro-like posture/parry, hero hearts + posture + one-shot pistol + 2 trophy slots with charges + combo chain; enemies with health + posture; unparryable attacks. Owner wants no text hints/tutorials, a minimal HUD, no glyph/emoji icons, world-first information.

## 1. Into the Breach / "first read, second read" hierarchy — what did the designers actually say?

### Takeaway
The verifiable Subset Games principle is "clarity beats cool ideas": they cut mechanics they could not show clearly, made every enemy's next action visible on the board, and replaced descriptive text with short animated demonstrations. I found no source for a "first read / second read / context / hidden-on-demand" framework by Subset or by Zach Gage (who is not at Subset Games); treat that framing as unattributed.

### Cited Findings
- Justin Ma (Subset): "As a game design principle, we would sacrifice cool ideas for the sake of clarity every time." — [Game Developer, summarising RPS interview](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- The team cut unique weapons and firing patterns that were hard to convey to playtesters; the need for players to understand every situation limited design options. — [Game Developer](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- Ma: "it was very clear, as soon as we handed it to someone else, that we needed to make it very clear who was doing what" (i.e. the designers could not judge clarity themselves; outside playtesters exposed it). — [Game Developer](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- Ma on text vs demonstration: playtesters stayed confused after three sentences describing a weapon; "showing that little animation of them moving is a thousand times more effective." — [Game Developer](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- The game shows what every unit will do before it does it; the developers describe much trial and error to keep that clarity (author's summary, not a direct quote). — [Game Developer](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- Counterpoint from a review: with many enemies "the UI can be busy", and even with attack highlighting other UI elements can block the view. — Game Informer review, quoted in search snippet only (page not opened): [Game Informer](https://gameinformer.com/games/into_the_breach/b/pc/archive/2018/02/26/game-informer-review-into-the-breach)
- The original interview is at Rock Paper Shotgun (could not be fetched): https://www.rockpapershotgun.com/2018/03/05/into-the-breach-interface-design/
- A generic, sourced version of a tiered hierarchy exists in Roblox's UI curriculum: group 1 (most significant to winning) near the top; group 2 the focal point in the middle; group 3 at the sides "because players can read this peripheral information without diverting their attention from the gameplay." — [Roblox Creator Docs: Wireframe your layouts](https://create.roblox.com/docs/tutorials/curriculums/user-interface-design/wireframe-your-layouts) (search snippet; page not opened)

### Inferences
- For Pirates the Subset lesson maps directly onto the owner's "no text tutorials" rule: show a mechanic by a short demonstration in the world (the project already plays a ware's own scene as preview, D125) rather than describing it.
- "Who is doing what" is the core question; in a duel game that means: which enemy is about to hit, with what kind of attack, and how close each actor is to posture break. Everything else is second-tier.
- A practical tiering for Pirates (my synthesis, not a quoted framework): Tier 1 (must read peripherally, in the world): incoming attack + whether it is parryable, own posture near break, enemy posture near break. Tier 2 (glance): hearts, pistol loaded, trophy charges. Tier 3 (context/on demand): chain slots, coins, modifiers (pause/inventory).

### Gaps
- No source found for "first read / second read / context / hidden-on-demand" attributed to Zach Gage or Subset; the RPS interview and Matthew Davis's GDC 2019 postmortem (members-only Vault) could not be read. The report writer should not attribute that framework to them.

## 2. What acclaimed 2D action games put on the HUD, where, and what they move into the world

### Takeaway
Primary developer statements about HUD dimensions for Hollow Knight, Dead Cells, Blasphemous, Katana Zero, Hyper Light Drifter, Celeste and Sekiro were not found; the strongest sourced material is about putting readability into the world through value/saturation hierarchy (Dead Cells) and silhouette/colour at low resolution (Hyper Light Drifter).

### Cited Findings
- Dead Cells (Gwenaël Massé, Motion Twin artist): enemies are "treated with high levels of saturation, contrast and brightness so the immediate danger is quickly identifiable"; "Threats stand out and your reaction times are naturally better when you can clearly see what's trying to kill you." — [Game Developer: Art Design Deep Dive, Dead Cells](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Dead Cells three-layer contrast rule: backgrounds and collisions "have to contrast as much as possible"; background colours "fade into each other, creating no discernible rupture"; gameplay elements such as ladders/platforms sit "somewhere between the backgrounds and the obstacles"; "the visuals have to reflect the degree of importance of each information." — [Game Developer](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Dead Cells: saturation pushed "almost exclusively" in the midtones; without readability "the game would seem unfair and frustrating." — [Game Developer](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Dead Cells: saturation is used for "drawing the attention of the eye to any new element appearing on the screen." — [Game Developer](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)
- Hyper Light Drifter (Alx Preston): colour and silhouette were his main concern, with legibility prioritised despite the low resolution (Japanese interview; summarised from a search snippet, page not opened). — [Automaton interview](https://automaton-media.com/articles/interviewsjp/20170525-47328/)
- Hollow Knight layout: Soul Vessel top-left, health masks to its right, Geo counter below the masks; masks are hit points, Soul fills by striking enemies and is spent on Focus (heal) and later spells. — search snippets from wiki-type sources ([Hollow Knight, Wikipedia mirror](https://en.wikipedia.com/wiki/Godmaster); [GameDev.net critique](https://gamedev.net/tutorials/game-design/game-design-and-theory/hollow-knight-design-critique-r4996)); pages not opened.
- Hollow Knight is described as "filled with bits of diegetic UI and signifiers", with UI choices balanced against atmosphere. — [Superjump Magazine](https://www.superjumpmagazine.com/getting-lost-by-design-in-hollow-knight/) (teaser only)
- Sekiro: per fan/press guides, enemy vitality (red) and posture (yellow-to-orange) bars are shown over the enemy, the player's posture bar sits mid-bottom of the screen; sources disagree on exact placement. — [Fextralife Combat](https://sekiroshadowsdietwice.wiki.fextralife.com/Combat), [Twinfinite](https://twinfinite.net/guides/sekiro-posture-break-maintain-important-how/) (search snippets; no FromSoftware primary source found)

### Inferences
- The Dead Cells rule is the most portable to Pirates: rank screen content by value/saturation — threats brightest and most saturated, player warm-lit, collisions/deck mid, sea/sky background low-contrast and edge-free. HUD then only needs to carry what the world cannot.
- UNVERIFIED (from memory, check against footage or Game UI Database before citing): Hollow Knight's HUD occupies roughly the top-left ~15-20% width band and is otherwise empty; Hollow Knight shows enemy health only via hit flash and stagger, no bars, while bosses also have no bar; Celeste has no combat HUD at all and encodes dash availability in Madeline's hair colour (red = dash ready, blue = spent, pink/green for two dashes) — a canonical example of resource charges drawn on the character body; Katana Zero has a small top bar (time/slow-mo battery, item) and signals enemy gunfire/danger in the world; Hyper Light Drifter shows health pips and an energy/ammo bar top-left with small pixel icons; Blasphemous puts health/fervour bars top-left and boss bars bottom-centre; Sekiro shows the enemy's posture bar only once it is non-zero and hides it when it recovers (contextual), and posture cracks are reinforced by audio and a red death-blow dot over the enemy.
- If the Celeste memory is right, it is the strongest precedent for Pirates: trophy charges and "pistol loaded" can live on the hero sprite (a lit fuse/glint on the pistol, a colour on a sash) instead of in the HUD.

### Gaps
- No opened primary source gives HUD sizes as a fraction of the screen for any of the listed games. Team Cherry, The Game Kitchen, Askiisoft and Maddy Thorson HUD statements were not found in this pass. Game UI Database (gameuidatabase.com) was not reached; it is the right place to measure layouts from screenshots.

## 3. Signalling danger / unblockable attacks and keeping threats distinct from rewards

### Takeaway
The robust pattern is a multi-channel telegraph (pose + VFX + sound, sometimes voice) with a delay before impact, and a distinct, consistent symbol/colour reserved only for "this cannot be parried" — Sekiro's red kanji varies its shape by required counter.

### Cited Findings
- Sekiro: a red kanji (危, "peril") flashes above Sekiro's head before a perilous (unblockable) attack; it must be answered by the correct defensive move (dodge, jump, mikiri) rather than block. — [Fextralife Combat](https://sekiroshadowsdietwice.wiki.fextralife.com/Combat) (search snippet); [Activision support: Sekiro mechanics](https://support.activision.com/sekiro/articles/sekiro-shadows-die-twice-game-mechanics) (not opened)
- One guide claims the kanji's shape varies by attack type (thrust vs sweep vs grab). — search snippet from [GameWith](https://gamewith.net/sekiro/article/show/8483); UNVERIFIED, the common understanding is the kanji is the same and the attack animation distinguishes the type.
- Mike Stout: "Before the attack, we need a small delay"; projectile telegraphs typically combine animation, SFX, VO, VFX and sometimes force feedback (charge particles at the barrel, reverse-vacuum sound, bright flash, then fire). — [Game Developer: Enemy Attacks and Telegraphing](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing)
- Stout: "If players don't know how to play your game, they can't actually play your game"; enemies should broadcast intent, unlike poker/chess. — [Game Developer](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing)
- Xbox XAG 102 example: Immortals Fenyx Rising uses a white arrow with a black outline to show an incoming attack and its direction; XAG notes red/green targeting icons are a problem for colourblind players. — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- XAG 102 example: For Honor's ally/enemy symbols use a black outline plus a white outline, so they read on both dark and light backgrounds; enemy is red with crossed swords, ally blue with a castle (shape + colour). — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- Game Accessibility Guidelines: "Ensure no essential information is conveyed by a fixed colour alone" (Basic) and "Ensure no essential information is conveyed by sounds alone" (Basic). — [gameaccessibilityguidelines.com full list](https://gameaccessibilityguidelines.com/full-list/)

### Inferences
- For Pirates' unparryable attacks: a reserved hue used nowhere else (not for coins, pickups, or modifiers), plus a distinct shape (not a glyph — e.g. a specific blade-edge flare or a full-silhouette tint) and a unique sound. The project already notes "the glint kept for threats" (commit 7388dc0); the principle is to keep a threat palette and a reward palette disjoint in hue AND shape, so they never compete in peripheral vision.
- Rewards (coins, hearts given back) should use a different motion language (rising, settling, sparkling) versus threats (sharp, sudden, holding still before release).
- The CLAUDE.md rule "unparryable gets an in-world flash, distinct color" already matches Sekiro's approach; the missing piece per sources is redundancy (shape + sound) so it survives colourblindness and peripheral viewing.

### Gaps
- No primary source found for Hades' or Dead Cells' telegraph colour codes (Supergiant/Motion Twin statements). Dead Cells' artist piece does not discuss telegraphs.

## 4. Readability at low resolution in pixel art: value vs hue, plates, grayscale tests, colourblind checks, minimum sizes

### Takeaway
Contrast should be checked as luminance (value), not hue: XAG 102 sets 4.5:1 for standard-size important HUD elements and 3:1 for large ones, measured against the worst part of a varying background, and recommends plates, outlines and avoiding colour-only coding.

### Cited Findings
- XAG 102: standard-sized text and visual elements that provide important gameplay information need contrast of at least 4.5:1 against their background; large-scale text and visual elements at least 3:1; a high-contrast mode should reach 7:1. — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- XAG 102: "large" on PC is 36 px at 1080p (72 px at 4K); on console 52 px at 1080p. — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- XAG 102: over a non-solid background, measure contrast "between the text and the lowest contrasting area of the background." — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- XAG 102 approaches: solid/semi-opaque background behind on-screen elements, borders around elements, outlines on characters/platforms (Eagle Island's optional white outline and dimmed backdrop), HUD colour options (Fallout: New Vegas). The Outer Worlds uses a white outline around red and purple meters. — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- XAG 102 tools: Accessibility Insights for Windows, Colour Contrast Analyser, Color Oracle (colourblind simulation), contrast-ratio.com. — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- XAG 102 demonstration: at 74% reduced sharpness, high-contrast text stays readable while low-contrast text disappears (blur as a proxy for low vision, distance, glare). — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- GAG: "Provide high contrast between text/UI and background" (Basic); "Provide an option to adjust contrast" (Intermediate); "Use an easily readable default font size" (Basic); "Provide an option to turn off / hide background movement" (Intermediate). — [gameaccessibilityguidelines.com](https://gameaccessibilityguidelines.com/full-list/)
- Dead Cells keeps background colours seamless ("no discernible rupture") so they never produce edges that compete with gameplay shapes. — [Game Developer](https://gamedeveloper.com/production/art-design-deep-dive-giving-back-colors-to-cryptic-worlds-in-i-dead-cells-i-)

### Inferences
- Converting XAG to Pirates' grid: at 480x270 scaled x4 to 1920x1080, 1 internal px = 4 screen px. XAG's PC "large" threshold (36 px at 1080p) is 9 internal px; so any HUD element smaller than ~9 internal px (hearts, pips, charge marks — most of Pirates' HUD) counts as "standard size" and should meet 4.5:1 against the worst background behind it. Elements >= 9 px tall may use 3:1. (Derived; XAG is written for text and visual elements generally.)
- Cheapest pixel-art way to guarantee this over a moving sea/sky: a 1 px dark outline on every HUD mark plus, where the backdrop is light (sky, sails), either a second 1 px light rim (For Honor double outline) or a small dark plate under the HUD cluster.
- Grayscale test: since contrast ratio is pure luminance, a desaturated screenshot is a direct check — if the posture meter, hearts and the unparryable flash cannot be found in grayscale, they rely on hue alone and fail GAG's colour-only rule. Run Color Oracle (or a simulated deuteranopia filter in the capture pipeline) on the same frames.
- Pirates can automate this: the capture pipeline already produces deterministic PNG frames; a script can compute WCAG relative-luminance contrast between each HUD element's pixels and the min-contrast background pixels under its bounding box.

### Gaps
- No sourced "minimum icon size in pixels for 480x270" rule was found; the 9 px threshold above is a derivation from XAG, not an industry rule. No opened source on value-vs-hue specifically in pixel art beyond Dead Cells.

## 5. Diegetic vs non-diegetic HUD; contextual HUD and its pitfalls

### Takeaway
Research and expert opinion favour putting vital information where the player's eyes already are (near the character/action), but do not support stripping the HUD for immersion; a permanent HUD can help understanding, and essential temporary information must not be placed outside the eye-line.

### Cited Findings
- Celia Hodent argues for placing information where the player's attention already is, reducing the need to scan screen corners; she is "not fully convinced" that removing the HUD improves immersion. — [Creative Bloq](https://www.creativebloq.com/features/how-neuroscience-and-ux-impacts-video-game-design) (from search snippet; the fetched page was truncated)
- Attention is a spotlight: players can see the whole screen but cannot attend to it all at once; the useful field of view (UFOV) shrinks with age. — [Game Developer: The cognitive science behind games user research](https://www.gamedeveloper.com/game-platforms/the-cognitive-science-behind-games-user-research) (search snippet)
- Caroux & Isbister (IJHCS 2016): eye-tracking + interviews on how players use HUDs, then a manipulation of HUD characteristics; abstract reports a permanent HUD "may improve the understanding of this environment by players", and that composition and spatial organisation are critical HUD characteristics. — [HAL preprint](https://hal.archives-ouvertes.fr/hal-01455547/file/Caroux&Isbister-IJHCS-InPress-PrePrint.pdf) (abstract via search snippet; full text blocked)
- Caroux, Vibert & Le Bigot (HCII 2009): performance was better when the score was displayed below the game screen, although eye fixations were more scattered. — [core.ac.uk](https://core.ac.uk/download/54021564.pdf) (search snippet)
- A 2026 gaze study reports central and strategically significant areas attracted most fixations while peripheral elements were largely ignored. — [arXiv 2607.17151](https://arxiv.org/pdf/2607.17151) (search snippet; not opened)
- GAG: "Avoid placing essential temporary information outside the player's eye-line" (Intermediate, Vision). — [gameaccessibilityguidelines.com](https://gameaccessibilityguidelines.com/full-list/)
- GAG: "Allow interfaces to be resized" and "Allow interfaces to be rearranged" (Intermediate). — [gameaccessibilityguidelines.com](https://gameaccessibilityguidelines.com/full-list/)

### Inferences
- For Pirates this argues against corner-only posture meters: posture (own and enemy) is "essential temporary information" in a duel and belongs on or next to the actors (a thin bar under the hero's feet / over the enemy's head, or a body/pose change), while slow-changing state (hearts, coins) can stay in a corner.
- Pitfalls of contextual (fade-out) HUD, inferred from the attention findings: an element that appears only when it changes forces a peripheral detection of an onset; that works for posture rising (motion grabs attention) but fails for "what do I have right now?" before committing (pistol loaded? trophy charge?). Keep those always-on but tiny, or put them on the hero sprite.
- "The UI is practically invisible" is consistent with small, low-contrast, corner-placed marks: the fix is contrast + placement near the action, not more HUD.

### Gaps
- Full Caroux & Isbister results (which HUD positions/transparency players preferred, fixation numbers) could not be read. Hodent's exact wording on diegetic UI not verified from the book.

## 6. How to verify readability

### Takeaway
Sourced verification methods are: hand the build to people who did not make it (Subset), measure luminance contrast against the worst background (XAG), simulate colour-vision deficiency (Color Oracle) and blur/low-sharpness (XAG), and eye-tracking for where players actually look (Caroux). "Five-second tests" are a general UX technique; no game-specific source was found.

### Cited Findings
- Subset found clarity problems only once the game was handed to someone else. — [Game Developer](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)
- Contrast measurement tools and colourblind simulator listed by Microsoft; measure against the lowest-contrast part of the background. — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- Blur simulation (74% decreased sharpness) as a legibility check. — [Microsoft XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102)
- Eye-tracking + interviews as the method for HUD usage. — [Caroux & Isbister preprint](https://hal.archives-ouvertes.fr/hal-01455547/file/Caroux&Isbister-IJHCS-InPress-PrePrint.pdf) (abstract via snippet)

### Inferences
- Concrete test battery for Pirates using its existing deterministic capture (`npm run capture`):
  1. Grayscale pass: desaturate frames from the parry, posture-break and unparryable scenarios; every Tier-1 signal must still be findable.
  2. Contrast pass: automated luminance check of each HUD mark against the worst background pixel under it (target 4.5:1 for < 9 px elements).
  3. CVD pass: run frames through deuteranopia/protanopia simulation; the unparryable flash must stay distinct from the regular glint and from reward sparks.
  4. Blur/peripheral pass: blur frames (or view at thumbnail size, e.g. 120x68) and ask a tester "is the hero about to break? is the next attack parryable?"; this approximates peripheral vision where acuity is low but luminance and motion are still detected.
  5. Five-second test (generic UX method, unsourced here): show a single mid-fight frame for 5 s to someone new, then ask what state the hero and enemy are in.
  6. Fresh-eyes playtest per Subset: watch a new player without explanation; log every death they cannot explain.
- The CLAUDE.md feel rubric item "Readability of threats" can cite these passes as frame evidence.

### Gaps
- No game-industry source on peripheral-vision tests or five-second tests was opened; these are inferred from general UX practice and the attention findings above.
