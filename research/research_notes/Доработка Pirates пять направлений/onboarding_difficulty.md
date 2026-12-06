# Onboarding, first minutes and fair difficulty in 2D action / action-roguelites with parry-posture combat

Source-status legend used below:
- **[opened]**: I fetched and read the page myself.
- **[snippet]**: the fact comes only from a search-result summary; I did not open the page, so treat it as unverified.
- Fetch failures (HTTP 403/404 or socket errors): SteamDB Dead Cells 1.35 patch notes, Destructoid, Nintendo Life, GameSpot (Miyazaki E3 2018), Vice (Celeste), IndieGameCulture (King's Pass). Facts attributed to those pages are [snippet] only.

---

## 1. How Hades, Dead Cells, Hollow Knight, Sekiro, Into the Breach and Celeste make early encounters learnable

### Takeaway
The acclaimed games keep the core challenge and change three other things: how much a failure costs (Hades God Mode, Hades' narrative payoff for dying), how clear the threat is (Into the Breach shows every attack in advance; Sekiro has the "danger" kanji; Dead Cells has a resizable "!" warning), and small hidden help that favours the player (Dead Cells' "cheating", Celeste's coyote time). Sekiro shows that a 12-frame deflect window can be the right number, provided spamming the button is punished and the punishment resets after a success.

### Cited Findings
**Hades (Supergiant)**
- God Mode gives a boon, "Deus Ex Machina": 20% less damage taken at once, +2% per death, capped at 80%. It can be toggled at any time, and it arrived in a December 2019 Early Access update. It weakens no enemy, so players still learn patterns run after run. — [Inverse, Hades God Mode interview](https://www.inverse.com/gaming/hades-god-mode-interview) [opened]. Note: the numbers are Inverse's own reporting, not a developer quote.
- Greg Kasavin (Creative Director): "Our big focus from the start with Hades was how to take the sting of failure and reduce that as much as possible"; "If you could just blow through it, what's interesting about the game goes away"; "What if we just make you a little bit tougher?"; "To experience that, they've got to kill you."; "God Mode reinforces our belief that the way to approach difficulty settings may need to be proprietary to the game." — [Inverse](https://www.inverse.com/gaming/hades-god-mode-interview) [opened]
- Kasavin: "It was an explicit goal of our early development, to take the pain out of dying and having to restart"; "You have to be compelled to explore further and feel the time you spent wasn't a waste of your time." Hades also checks run states (for example, meeting a character while on low health) and plays one of several pre-written events for that situation. — [Game Developer, How Supergiant weaves narrative rewards into Hades' cycle of perpetual death](https://www.gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death) [opened]
- God Mode does not disable achievements. — [GamesRadar](https://www.gamesradar.com/hades-god-mode-achievements) [snippet]
- One outlier, Twinfinite, claims the resistance builds up rather than applying at once. It contradicts Inverse and most guides. — [Twinfinite](https://twinfinite.net/?p=611795) [snippet]

**Dead Cells (Motion Twin)**
- At GDC 2019 Sébastien Bénard (Motion Twin) gave the talk "Dead Cells: What the F*n!?". The summary says it covered "how cheating and making player life easier actually made Dead Cells a hardcore game without the rage-quitting". The write-up names no specific cheats or frame numbers and points readers to the free GDC YouTube recording. — [Game Developer, video summary](https://www.gamedeveloper.com/design/video-how-cheating-and-making-player-life-easier-helped-i-dead-cells-i-shine) [opened]
- GameSpot made a video on the "hidden tricks that make the game feel fair", covered by 80.lv. — [80.lv](https://80.lv/articles/dead-cells-hidden-tricks-that-make-the-game-feel-fair) [snippet]. I did not verify the list of tricks (coyote time, ledge assists, intent reading).

**Sekiro (FromSoftware)**
- Deflect window: 12 frames by default, about 0.2 s before impact. Pressing Guard again soon after releasing it shrinks the window, to as little as 4 frames, or 0 if spammed fast enough. The penalty clears after 30 frames, and also right after a successful deflect. A press that is too early becomes a block instead of a deflect. Deflects build enemy posture, and several deflects in a row build more per deflect. Perilous attacks show a red "danger" kanji. — [Fextralife wiki, Deflection](https://sekiroshadowsdietwice.wiki.fextralife.com/Deflection) [opened]. Wiki community data; no datamine is cited on the page.
- A secondary article cites a 2023 DSAnimStudio analysis: deflect window frames 1-12, then block frames 13-36, at 60 fps. — [itechguides](https://www.itechguides.com/master-parry-timing-and-perfect-dodges-in-soulslike-games/) [snippet]. The search summary also mentioned a conflicting "generous 30 frames by default / 7 after recent release" figure. The Fextralife page I opened says 12 → 4, so treat any 30/7 figure as stale or wrong.
- Miyazaki on a single difficulty level: "we want everyone … to first face that challenge and to overcome it in some way that suits them as a player"; "We want everyone to feel that sense of accomplishment." — [GameSpot E3 2018](https://www.gamespot.com/articles/e3-2018-from-software-explains-why-dark-souls-bloo/1100-6459827/) [snippet; fetch returned 403]. Also, via Metro: "I personally want my games to be described as satisfying rather than difficult." [snippet, Metro not opened]

**Into the Breach (Subset Games)**
- Justin Ma: "As a game design principle, we would sacrifice cool ideas for the sake of clarity every time"; "Our requirement that the player has to understand what's going on in any situation"; "We were fine with that because we knew exactly what every enemy did". On animated tooltips in place of text: "showing that little animation of them moving is a thousand times more effective... I still think it's the most important decision we made about this." — [Game Developer, Into the Breach dev on UI design](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) [opened]
- The team wanted "every death to feel like the player's own fault", and that goal made telegraphed attacks a core mechanic. — [Game Developer, Reimagining failure in Into the Breach](https://www.gamedeveloper.com/design/reimagining-failure-in-strategy-game-design-in-i-into-the-breach-i-) [snippet; not opened]

**Celeste (Maddy Thorson / Extremely OK Games)**
- Assist Mode Game Speed: 50/60/70/80/90/100%, changeable from the pause menu at any time. Other assists: invincibility, infinite stamina, chapter skip. The game recommends a first playthrough without assists. The mode was first called "Cheat Mode" and renamed because Thorson felt that label was "judgmental". — [accessible.games "Slow It Down"](https://accessible.games/accessible-player-experiences/challenge-patterns/slow-it-down/) and [Vice](https://www.vice.com/en/article/celeste-difficulty-assist-mode) [snippet; the Vice fetch failed]
- Thorson on why there are assists rather than difficulty tiers: making separate difficulties well "would be to redesign and retest all of the levels for each difficulty category, which made it unworkable". — [Wireframe](https://wireframe.raspberrypi.com/articles/the-new-normal-the-indie-developers-changing-our-conceptions-of-difficulty) [snippet, truncated]
- Celeste's coyote time is 5 frames. — [GameSpot / Blizzard Watch coverage of the Celeste dev thread](https://blizzardwatch.com/2020/03/13/celeste-developer-game-feel/) [snippet]

**Hollow Knight (Team Cherry)**
- Per a fan/critic analysis, King's Pass teaches in this order: geo pickup → attacking while jumping → a small platforming section before the first charm (Fury of the Fallen) → falling through the floor into an alternate path. Brief cryptic "Higher Beings" tablets are the only text. — [IndieGameCulture](https://indiegameculture.com/hollow-knight/hollow-knights-tutorial-is-a-design-masterclass) [snippet; the page returned 404 when fetched]. I found no Team Cherry primary source.

### Inferences
- For Pirates: Sekiro's 12 frames and its 4-frame spam floor match the CLAUDE.md values (12 f / min 4 f / 30 f reset). The parry window is therefore probably not why newcomers die in under a minute. Look instead at threat count, damage per hit (4 hearts), and how long each telegraph lasts.
- A Hades-style lever fits a 20-boarding roguelite with 4 hearts: small, cumulative and opt-in, toggleable, affecting incoming damage only, with no change to enemy patterns. A heart-based variant would be needed, such as an extra heart or a chance to negate a hit after N deaths. Percentage resistance doesn't map cleanly onto integer hearts.
- Into the Breach's animated tooltips are an in-world "show, don't tell" device that fits a no-text-tutorial rule. This is the same pattern as the existing "ware preview plays its modifier's own scene" (commit f76eb10).

### Gaps
- No primary list of Dead Cells' "cheats" with frame values. The GDC talk video was not watched, so no coyote frames, ledge-grab tolerance or "intent reading" numbers.
- No source on Tartarus chamber composition (enemy counts, damage in the first rooms).
- No primary Team Cherry statement on King's Pass.
- No developer statement on why Celeste's speed floor is 50%.

---

## 2. Enemy aggression management (tokens, kung-fu circle, cooldowns, off-screen rules)

### Takeaway
The standard pattern is a shared attack-token pool per target (per attack type in Doom 2016). The pool grows with difficulty. An enemy must hold a token before it starts an attack, and on-screen enemies can take tokens from off-screen ones. The "kung-fu circle" (Kingdoms of Amalur) handles positioning around the player, and tokens limit how many attack at once. No published token counts were found.

### Cited Findings
- Doom 2016: every attack type (melee, ranged, charged and so on) has "a limited number of tokens available at a given point in time". A demon requests a token before attacking and must "release the token back to the system after use". Demons can take tokens from each other when another demon is better placed, which keeps enemies in front of the player attacking. Token counts and demon accuracy both scale with difficulty. Design goals: let a large horde attack aggressively while limiting how many attack at once, avoid unfair attacks the player cannot respond to, and keep behaviours readable. No token numbers are given. — [Tommy Thompson, Game Developer, "Cyber-Demons: The AI of Doom 2016"](https://www.gamedeveloper.com/design/cyber-demons-the-ai-of-doom-2016-) [opened]
- Off-screen rule: one write-up of the id GDC talk says the main use of token stealing was an on-screen enemy taking a token from an off-screen one, because "the player will see the on-screen attacking, and they wouldn't have seen the off-screen enemy attacking". Higher difficulties get larger pools. — [search summary of an itch.io devlog / StraySpark post](https://serfofcinder.itch.io/archetype-portal-to-hell/devlog/738495/enemy-ai-tech-talk) [snippet]
- Doom Eternal: "Lower difficulties have fewer tokens, higher difficulties have more tokens." — [Doomworld forum](https://test.doomworld.com/forum/topic/134214-the-attack-token-system-in-doom-eternal-breaks-occasionally-for-no-reason-at-all) [snippet; forum, not developer]
- The kung-fu circle comes from Kingdoms of Amalur: Reckoning. Enemies get slots on a circle around the player, and the circle grows when it runs out of slots. — [Unity 2018 AI Cookbook](https://www.oreilly.com/library/view/unity-2018-artificial/9781788626170/d9807718-33bb-41f9-884e-59caf70dc0ac.xhtml), [gamedev.net thread](https://humor.gamedev.net/forums/topic/701048-tactical-circle-system) [snippet]
- An indie Unreal example: 2 tokens with 5 enemies meant facing "1-2 attacks at a time instead of getting mobbed". — [Unreal RPG devlog](https://pavankrao-qlp.github.io/portfolio/blog/unreal-rpg-devlog-part-1---state-tree-based-ai--unreal) [snippet; hobbyist]

### Inferences
- For a side-view deck duel, a reasonable mapping: 1 melee token on the first boarding(s), 2 later, with a separate ranged token. Only on-screen enemies with a telegraph already started may hold one. Enemies without a token keep walking, posing or feinting, so the deck stays busy without stacked hits. These numbers are a proposal, not a sourced value.
- A newcomer dying in under 60 s on a ship with several enemies is consistent with having no token cap: overlapping windups break the single-target parry read.

### Gaps
- No published token counts for Doom, Batman Arkham, God of War, Hades or Dead Cells. I found no source on Arkham's freeflow attack scheduling or God of War (2018) aggression limits.
- I could not reach the primary GDC talk material for Doom (Jake Campbell 2017, Kurt Loudy 2018); the opened article does not attribute the token details to either talk.

---

## 3. Introducing mechanics one at a time through space and a chosen enemy

### Takeaway
The evidence I gathered favours ordering the space: one isolated, safe first encounter per mechanic, and a visual or animated demonstration instead of text (Into the Breach's animated tooltips, the King's Pass sequence). Telemetry shows that the first enemy is where huge numbers of players die when anything about it is off (Replica Island).

### Cited Findings
- Replica Island: "a huge number of players were dying at the very first enemy". The cause was a low ceiling that made the required aerial stomp hard to land. Changing the space fixed it; the enemy was left alone. — [Chris Pruett, "Hot Failure", Game Developer](https://www.gamedeveloper.com/design/hot-failure-tuning-gameplay-with-simple-player-metrics) [opened]
- In Into the Breach, an animated demonstration of a unit's move "is a thousand times more effective" than describing it. — [Game Developer](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) [opened]
- King's Pass sequences one skill per beat, with the first charm right after a platforming check, before hazards scale up. — [IndieGameCulture](https://indiegameculture.com/hollow-knight/hollow-knights-tutorial-is-a-design-masterclass) [snippet]

### Inferences
- For Pirates: the first boarding could be one parryable enemy alone on deck, with slow telegraphs (normal windup well above the 18 f floor) and a tight arena so nothing reaches you off-screen. Add the second enemy type only after the first parry has landed. Gating on the first successful perfect parry, rather than on time, follows the Replica Island lesson that the first enemy is the critical filter. (Commit 7388dc0 already mentions "a parryable man on the first ship"; check whether he is alone.)

### Gaps
- No primary-source level-design breakdowns from Motion Twin (Prisoners' Quarters) or Supergiant (Tartarus) with enemy counts.

---

## 4. What makes a death feel fair

### Takeaway
A death feels fair when the threat was shown before it hit (Into the Breach, Sekiro's kanji, Dead Cells' "!"), the cause is legible, and the loop back to play is short and pays something out (Hades). The design rule cited is "every death should feel like the player's own fault".

### Cited Findings
- Subset: every death should feel like the player's own fault, hence telegraphed attacks. Ma: "the player has to understand what's going on in any situation". — [Game Developer](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-) [opened] (the "player's fault" phrasing itself is [snippet])
- Doom 2016's AI explicitly aims to "avoid unfair attacks the player can't respond to", and its token rules favour attacks the player can see. — [Game Developer](https://www.gamedeveloper.com/design/cyber-demons-the-ai-of-doom-2016-) [opened]
- Dead Cells' accessibility update lets the player resize the "!" that appears before enemy attacks, which shows the telegraph is treated as a fairness lever. — [GamingBolt](https://gamingbolt.com/dead-cells-breaking-barriers-update-is-live-adds-assist-mode-and-accessibility-options) [opened]
- Hades: "we had to make sure the moment of death isn't about rage-quitting"; narrative events react to the run's state. — [Game Developer](https://www.gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death) [opened]
- Sekiro: perilous attacks get a red "danger" kanji. — [Fextralife](https://sekiroshadowsdietwice.wiki.fextralife.com/Deflection) [opened]

### Inferences
- The project already lights the killer and shows his ship on the death chart (commit 7388dc0). Following Subset's rule, the next check is whether the final hit had a full on-screen telegraph. Log "telegraph visible ≥ N frames before the hit landed: yes/no" per death.

### Gaps
- No sourced numbers on death-to-retry time in Hades or Dead Cells.
- No primary design statement on kill-cams in 2D action games.

---

## 5. Assist and accessibility levers that keep depth

### Takeaway
The levers that keep depth change cost or time, not the rules: incoming damage reduction that grows with deaths (Hades), game speed (Celeste), parry window, enemy damage and health, extra lives and auto-hit (Dead Cells 2022). FromSoftware deliberately ships none.

### Cited Findings
- Dead Cells "Breaking Barriers" update (v1.35, June 23, 2022, with Evil Empire, settings designed with AbleGamers). Assist Mode: lives "from one to infinite", auto-hit for the primary weapon in range, adjustable trap damage, enemy damage and enemy health, full map reveal. Accessibility: hold to double-jump, toggle shield, font, UI size and transparency, particle count, and size of the enemy-attack "!". — [GamingBolt](https://gamingbolt.com/dead-cells-breaking-barriers-update-is-live-adds-assist-mode-and-accessibility-options) [opened; no ranges given]
- The SteamDB patch notes summary also lists a parry window option and a trap speed option, and says enabling options "will not disable achievements". — [SteamDB 1.35 patch notes](https://steamdb.info/patchnotes/8969896) [snippet; 403 on fetch]
- Hades God Mode: 20% + 2% per death, capped at 80%, toggleable, enemies unchanged. Kasavin: "I don't know that God Mode is transferable to other games"; "I don't underestimate the extraordinary amount of work it takes to implement an easy mode of some sort". — [Inverse](https://www.inverse.com/gaming/hades-god-mode-interview) [opened]
- Celeste: speed 50-100% in 10% steps, plus invincibility, infinite stamina and chapter skip. The game recommends playing without assists first. — [accessible.games](https://accessible.games/accessible-player-experiences/challenge-patterns/slow-it-down/) [snippet]. Critique: assist mode does not let players tune punishment such as lost progress. — [pixelpoppers](https://pixelpoppers.com/2019/10/assist-mode-is-great-id-like-a-forgive-mode-too/) [snippet]
- FromSoftware/Miyazaki: one difficulty so that everyone faces "that challenge" and feels "that sense of accomplishment". — [GameSpot](https://www.gamespot.com/articles/e3-2018-from-software-explains-why-dark-souls-bloo/1100-6459827/) [snippet]. Counter-view essay: [GamesBeat, "FromSoftware should want an assist mode in Sekiro"](https://gamesbeat.com/from-software-should-want-an-assist-mode-in-sekiro/) [snippet]

### Inferences
- Pirates already tunes the parry window (12 f). A newcomer lever that keeps the skill being tested could widen the window or lengthen telegraphs only for the first boardings, or only after repeated early deaths, rather than offer a global easy mode. This combines Replica Island's secret dynamic difficulty with Hades' visible opt-in. Whether to show such a lever (Hades, Celeste) or hide it (Replica Island) is a design choice; the sources support both.

### Gaps
- No exact ranges for the Dead Cells assist sliders (parry window value, damage %), because the patch-notes pages were blocked.

---

## 6. Measuring onboarding

### Takeaway
The best-documented method is the simplest: log only deaths (with x/y and cause) and completions, plot heatmaps, and look first at the first enemy. Replica Island ran this at about 1.2 M players. "Time-to-first-death" is not an established published metric; it would need to be defined in-house.

### Cited Findings
- Replica Island logged two events, death and level completion, each with name, level, x/y, version, session and timestamp. Some levels had "almost 100 percent of players died at least once"; "over 14 million data points" came from about 1.2 M players; "less than 20 percent" opted out; the first 13,000 players matched the small test group. The dynamic difficulty "secretly increases the player's life and flight power after a certain number of consecutive deaths", and data showed it needed to trigger much earlier (thresholds not given). The camera was changed so it scrolls vertically only near the screen edge, which cut pit deaths sharply. — [Pruett, Game Developer](https://www.gamedeveloper.com/design/hot-failure-tuning-gameplay-with-simple-player-metrics) [opened]
- Valve's Half-Life 2 death maps came from more than 4 M sessions. — [search summary](https://cmps-people.ok.ubc.ca/bowenhui/game/readings/gameAnalyticsCh14.pdf) [snippet]
- First-time-user-experience (FTUE) funnels: add one event per onboarding step, then plot drop-off. Data shows "what", not "why", so pair it with playtests. — [Meta developer blog](https://developers.meta.com/horizon/blog/build-faster-earn-more-how-to-get-started-with-in-game-analytics/) [snippet]
- Academic: a "death-related problem level likelihood" indicator combining how many deaths occur and how densely they cluster. — [Hochschule Trier report 2015-01](https://www.hochschule-trier.de/fileadmin/Hauptcampus/Fachbereich_Informatik/Forschung/Informatik_Berichte/2015/Informatik-Bericht-2015-01.pdf) [snippet]

### Inferences
- Pirates already has deterministic headless bots (`npm run bots`). A "naive" policy (random or late parry presses, no dodging) run against boardings 1-3 can report time to first heart lost, time to death, and which attack id killed. That gives a death-cause taxonomy without player telemetry. A target such as "a naive bot survives boarding 1 for at least N seconds" would be an in-house definition; no published benchmark exists.

### Gaps
- No published time-to-first-death or first-session death numbers for Hades, Dead Cells, Hollow Knight or Sekiro.
- No published "naive player simulation" methodology from these studios.
