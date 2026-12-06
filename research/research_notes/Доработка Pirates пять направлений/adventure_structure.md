# Roguelite structure that feels like a voyage, not a sequence of fights

Scope: what happens between fights, maps and route choice, events, landmarks/milestones, world memory, goals on several horizons, pacing. Applied to «Солёная сталь» (chart node map, 3 seas, ~20 boardings, ports, flagship per sea, home ship hub).

Source legend: **[opened]** = page fetched and read by me; **[snippet only]** = seen only in a search-result summary, not opened, treat as unverified. Research budget ran out before several games could be covered (see Gaps).

---

## 1. What makes travel itself interesting (Sunless Sea / Sunless Skies)

### Takeaway
Failbetter design the whole game around a pulse of leaving a safe home and coming back, and they make travel matter by giving it costs that grow the longer you are out (terror, fuel, supplies, time). Small setbacks are tuned to grow into bigger ones, so every trip produces a story worth retelling. Routes are hand-curated so the choice of path is a real hazard-vs-time trade.

### Cited Findings
- "The heartbeat of Sunless Sea is departure from, and return to, Fallen London." The same post adds that "Mechanics and narratives exist to encourage this," and that they "increase the sense of transition from a familiar home to desolate outlands." — [Failbetter, "Romance in Sunless Sea, part 2: the Light in the Window", 2 Feb 2015 [opened]](https://www.failbettergames.com/romance-in-sunless-sea-part-2-the-light-in-the-window)
- Terror builds at sea and returning to London is the way to shed it. Having a sweetheart in London sheds it faster, which gives "a thematically appropriate game-mechanical reason why players will want to rush home." London is also where the Admiralty pays for the port reports you stacked up. The mechanics tie home to relief and to cashing in what you found. — [same source [opened]](https://www.failbettergames.com/romance-in-sunless-sea-part-2-the-light-in-the-window)
- The arc is "starting in the (relative) light, crossing the water in the dark, returning to the light". The London theme plays when you return, to "reinforce the sense of homecoming to a safe and bustling place after the loneliness of the zee." Music was commissioned to be "wistful and comforting at once." — [Failbetter, "Intermission: Comforting London", 3 Feb 2015 [opened]](https://www.failbettergames.com/news/intermission-comforting-london)
- Sunless Skies (Paul Arendt, creative director): "Our focus in survival design is anecdote generation." The team values the disaster and mutiny stories players tell afterward. — [Failbetter, "Redesigning the Reach", 10 Oct 2018 [opened]](https://www.failbettergames.com/redesigning-the-reach)
- "we've tuned our survival mechanics so that small setbacks tend to lead to larger ones." Players are often offered a "push their luck" choice, which the post ties to the core tension. — [same [opened]](https://www.failbettergames.com/redesigning-the-reach)
- Fuel no longer means instant death when it runs out: "captains are now faced with numerous painful but survivable escape routes." For example, "They may be forced to burn hard-won cargo, or more, um, exotic items to make it to port." — [same [opened]](https://www.failbettergames.com/redesigning-the-reach)
- Terror was rescaled to 0–100 because "captains were effectively working to a terror meter of 500" under the old system, which made choices that reduce terror unattractive. Hitting 100 "has a good chance of killing your captain outright." — [same [opened]](https://www.failbettergames.com/redesigning-the-reach)
- Early Access maps were "built on a principle of physical openness" and players found them "rather empty". Discoveries and ports "were easy to miss". The fix "massively increased the ratio of collidable geography to free space" to get "much more curated play spaces." — [same [opened]](https://www.failbettergames.com/redesigning-the-reach)
- Routes are designed as trade-offs. A faster path can mean "sailing directly past an active pirate base", while a slower one is a scenic detour. The post says "journey time is as important a consideration as the hazards one might encounter on the way." — [same [opened]](https://www.failbettergames.com/redesigning-the-reach)
- Terror in Skies resets to 0 when you dock at any port. A player criticism argues it then feels "more like a limit on game duration than an actual resource". In Sunless Sea, by contrast, lights on/off and hugging the coast let you manage terror while under way. — [Failbetter community, "Feedback Focus: Terror part I" [snippet only]](https://community.failbettergames.com/t/feedback-focus-terror-part-i/17863)

### Inferences
- The chart sail is currently a pure transition with no cost. Failbetter's pattern says it should carry a light **voyage pressure** that grows with distance from safe water and is relieved at ports and on the home ship. Thematic candidates: crew morale or fear, fresh water or provisions, hull damage. That pressure is what makes a port feel like a port and a return home feel like a homecoming.
- "Painful but survivable" failure states fit a 20-boarding run better than instant failure. Examples: running out of provisions forces you to throw cargo or a module overboard, or the crew grumbles and you lose a crew pip.
- Curate the chart's geography: shoals, reefs, fog banks and a known pirate haven. A shorter route past danger vs a longer, safer one gives the route choice a world reason, not just an icon reason.
- Copy the musical homecoming: a distinct home or port cue after a long leg. The project already has per-sea tunes (D124/D122), so this is cheap.

### Gaps
- I did not open a Failbetter source that explains Sunless Sea's fuel and supplies economy or "stories told in the dark between the lights" in their own words. That phrase appears in the brief, but I could not find or verify it.

---

## 2. Maps and route choice (FTL, Slay the Spire, Dead Cells)

### Takeaway
Slay the Spire's map came straight from FTL. Its value is "layered decision-making": you plan a route around your build and how much risk you can take. Dead Cells found fully procedural layouts "illogical, chaotic" and moved to a hand-designed world frame with procedural detail inside it. FTL adds a chasing force so a sector cannot be farmed completely.

### Cited Findings
- Anthony Giovannetti (Mega Crit): "The paths that the player can take were inspired by FTL." Also: "I think it is valuable to have layered decision-making in a strategy game," "navigating the map adds an extra element of risk/reward and planning to the game," and "Choosing a path based on the meta strategy elements adds a lot of richness and depth." — [Game Developer, "Road to the IGF: Mega Crit Games' Slay the Spire", 22 Jan 2020 [opened]](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)
- Slay the Spire map facts reported by guides: there is always a rest site right before the boss. The usual trade-off is elites (relics) vs rest sites (recovery). Players read the route backward from the top. — [untapped.gg StS2 map guide [snippet only]](https://sts2.untapped.gg/guides/how-to-make-the-best-map-choices-in-slay-the-spire-2). A player-side failure mode: a Steam thread worries that "always pick the path with the most Rest sites" makes map decisions boring. — [Steam discussion [snippet only]](https://steamcommunity.com/app/646570/discussions/0/3160848559779551994)
- Sébastien Bénard (Dead Cells lead designer): neither full handcrafting nor full procedural generation satisfied the team. In the early procedural prototype "the level design took a great big hit. In short it was illogical, chaotic and left you with no feeling of consistency or immersion in the world." — [deepnight.net, "The Level Design of Dead Cells: a Hybrid Approach" (orig. Gamasutra), page dated 15 Feb 2020 [opened]](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/)
- Dead Cells: "the overall world layout is fixed and designed by hand". That covers "how the different levels are interconnected" and "where the keys to unlock new paths for your future runs are located." Rooms are biome-specific: "rooms used in the prison aren't reused in the sewers." — [same [opened]](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/)
- Dead Cells generation follows a graph. Entrance and exit are placed first, then special rooms (treasure, merchant), then combat tiles. Monster count comes from combat-tile length (example: 250 tiles at 1 per 5 gives 50 monsters). — [same [opened]](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/)
- FTL's rebel fleet spreads across the sector map, which "will keep you from exploring every beacon in a sector before having to jump to the next" (RPG Codex beta review). — [RPG Codex FTL beta review [snippet only]](https://rpgcodex.net/article.php?id=8256). TV Tropes labels it "Anti-Grinding". — [TV Tropes FTL [snippet only]](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/FTL)
- FTL's GDC 2013 postmortem ("Designing Without a Pitch") is about a process of cutting: "We kept ditching things to keep moving towards the goal" (Justin Ma). Davis: "We started with a very vague idea for a concept and used that as a guiding light for the entire project." The write-up does not discuss beacons, events or the fleet. — [Game Developer, FTL postmortem write-up, 2013 [opened]](https://www.gamedeveloper.com/design/designing-without-a-pitch---an-em-ftl-em-postmortem)

### Inferences
- Dead Cells' lesson maps directly onto the 3 seas. Each sea should be a **hand-authored frame**: fixed gateways between seas, fixed landmark positions (lighthouse, wreck field, a known island), and keys or charts found in one run that open new passages in later runs. The node contents inside that frame can stay procedural. That stops "one ship, then another" from feeling interchangeable.
- Encounter content should belong to its sea, like Dead Cells' biome-only rooms. Skerries ships, events and hazards should never appear in the Baltic. Players should be able to tell which sea a screenshot is from by its rules and content, not only its palette.
- An FTL-style pressure front (a storm front, or the Crown's hunters/admiralty squadron) stops players farming every node and turns route choice into a time trade. The Sunless Skies "journey time" principle supports the same idea.
- Guard against Slay the Spire's failure mode where one node type always wins (a "most rest sites" route). Make ports and rest nodes cost something (time, pressure) so they are not free picks.

### Gaps
- I found no primary Subset Games statement on why the rebel fleet exists or how beacon events were designed. The Shacknews piece on things the developers would change was not opened. GDC Vault video not watched.
- No Mega Crit primary source on node-type distribution rules (elite placement, guaranteed pre-boss rest) was opened. Those facts come from guides only.

---

## 3. Event design for travel (choices, text-light presentation)

### Takeaway
The best-documented principle (Failbetter) is that events exist to generate anecdotes through push-your-luck choices whose consequences escalate. Darkest Dungeon's curios show events that interact with a persistent resource (stress) rather than standing alone. Hades shows events triggered by context, picked from pre-written variants by checking the current situation.

### Cited Findings
- Push-your-luck choices and escalation are the core of Failbetter's survival-event design ("anecdote generation", "small setbacks tend to lead to larger ones"). — [Failbetter, "Redesigning the Reach" [opened]](https://www.failbettergames.com/redesigning-the-reach)
- Darkest Dungeon: "Stress mounts organically during adventuring through critical hits, dealing with curiosities" and party interactions. Curios (search events) feed a persistent stat instead of only giving loot. — [Tyler Sigman & Chris Bourassa, "Game Design Deep Dive: Darkest Dungeon's Affliction System", Game Developer, 28 May 2015 [opened]](https://gamedeveloper.com/design/game-design-deep-dive-i-darkest-dungeon-s-i-affliction-system)
- Darkest Dungeon: "moments of extreme pressure and high stakes are also what drive meaningful heroism" (Bourassa). Passing an Affliction check can produce a Virtuous state, which the designers call a key source of memorable moments. — [same [opened]](https://gamedeveloper.com/design/game-design-deep-dive-i-darkest-dungeon-s-i-affliction-system)
- Hades (Kasavin, paraphrased by Game Developer): mid-run, the game checks the situation, for example a character encounter while Zagreus' health is low, and triggers one of several pre-written events. Some can be weighted to appear more often. "Reactivity has always been a goal of our narrative design." — [Game Developer, "How Supergiant weaves narrative rewards into Hades' cycle of perpetual death", 13 Feb 2020 [opened]](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death)
- Curious Expedition: each day of travel drains the expedition's sanity, and when it runs out the trek is over. Travel events push against that resource. — [PC Gamer preview [snippet only]](https://pcgamer.com/the-curious-expedition-an-exploration-roguelike-where-charles-darwin-searches-for-atlantis)

### Inferences
- For Salt Steel, which bans text tutorials, walls of text and emoji icons, sea events should be **scenes, not dialogs**. Show the wreck, the burning merchant or the castaway on a raft in-world at the 480x270 scale. Offer 2–3 choices shown as items or verbs the player can see (rope/hook, a coin pile, a crew pip, a powder keg), each with its cost and reward icon. A choice can also lead straight into a short boarding fight ("board the wreck": a small fight with a known prize). That way the existing combat stays the payoff of events, not the only content.
- Make events interact with the voyage-pressure resource (section 1) and with crew. That is Darkest Dungeon's trick: one persistent number gives every small event weight.
- Context-triggered variants (Hades): pick the event variant from state. Low hearts gives a surgeon's boat. A recent flagship kill gives a ship that flees at the sight of you. A rival who killed you last run gives a sighting of his sails. This is reactivity at low authoring cost.
- Pirate-specific sea encounters worth authoring: distress signal (true or a trap), derelict or wreck (loot vs risk of collapse or ghosts in the Skerries), storm (choose: ride it for speed and take hull damage, or wait and lose time), fog bank (no information on the next nodes), merchant convoy (trade, rob, or escort for reputation), smugglers' cove (black-market wares), naval patrol (bribe, flee, fight), island with a ruin (landing-party mini-scene).

### Gaps
- I found no primary source on text-light or iconographic event presentation specifically, for example from Into the Breach or Slay the Spire event art. The Inferences above are design extrapolation, not sourced.
- Curious Expedition: no developer-written postmortem found. The financial-history post on the Codecks blog was not opened.

---

## 4. Landmarks, milestones, and communicating scale

### Takeaway
Hand-placed structure (Dead Cells' fixed world, Sunless Skies' curated geography) and changes that are mechanical, not only visual (Hades' rising hazards, biome-specific rooms), are what make progress legible. Bosses and gates work as milestones when the frame around them is fixed and known.

### Cited Findings
- Dead Cells keeps the island map, the connections between levels, and the locations of keys "to unlock new paths for your future runs" fixed by hand. That creates known landmarks across runs. — [deepnight.net [opened]](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/)
- Dead Cells' generator is built "around dramatic peaks and relaxing "breaks" to ensure an interesting game pacing", an idea drawn from Left 4 Dead's AI Director. — [deepnight.net [opened]](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/)
- Sunless Skies: ports and landmarks that were "exploded and highly navigable" were easy to miss. Curating geography fixed that. — [Failbetter, "Redesigning the Reach" [opened]](https://www.failbettergames.com/redesigning-the-reach)
- Hades (Ed Gorinstein, level designer, as reported): the team tried huge rooms with scattered doors to create a sense of exploration and dropped them. Exploration was carried instead by side features: gold urns, Troves, Wells, fishing points, Chaos gates. A room starts relatively calm, and hazards (magma, smoke traps) switch on as waves are cleared. — [Kotaku, "Hades' level design is less random than it seems" — 403 on fetch, [snippet only]](https://kotaku.com/hades-level-design-is-less-random-than-it-seems-1845254545)

### Inferences
- Give each sea 2–3 **fixed, named landmarks** on the chart that are always in roughly the same place: a lighthouse, a wreck graveyard, a whirlpool, the flagship's anchorage visible from the sea's start. The flagship should be **visible from the start of the sea**, so the player sails toward something.
- **Crossing into a new sea is an event**, not a fade. A distinct crossing scene, a music change, and an immediate rule change. Examples: fog in the Skerries hides node types beyond one step, and ships attack out of the mist with shorter warning. In the Storm Strait the deck tilts, waves wash over, and wind changes cannon/rope behavior.
- Mid-sea milestones: an elite ("a captain with a name") or a fortress halfway through each sea, like Hades' minibosses. A flagship is then the third beat, not the second.
- Make Dead Cells-style "keys for future runs" part of the chart: a captured logbook, a pilot's chart, or a bribed harbourmaster opens a smugglers' passage or a hidden cove in later runs. Progress then shows on the map itself.

### Gaps
- No primary source opened on Hades' per-biome room counts, miniboss placement or door-preview design. The "~30 s rooms" figure in the brief is unverified.

---

## 5. World memory and reactivity across runs

### Takeaway
Hades makes death the point where the story moves forward and the hub reacts. Shadow of Mordor makes "the one who killed you" the emotional anchor, a recurring named villain with scars. Darkest Dungeon tracks each hero's history so patterns turn into personal stories.

### Cited Findings
- Kasavin: the team had to "take the pain out of dying and having to restart," and "we had to make sure the moment of death isn't about rage-quitting." — [Game Developer, Hades narrative rewards, 13 Feb 2020 [opened]](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death)
- Kasavin: "We have no idea, apart from a couple of moments, how things are going to be sequenced". The narrative is a large pool of reactive lines picked by state, not a fixed sequence. — [same [opened]](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death)
- Kasavin, as quoted: "The story would advance when you died." The internal pitch phrase was "narrative roguelike." — [Inlander interview (429 on fetch) [snippet only]](https://inlander.com/culture/hades-writer-greg-kasavin-on-how-he-made-video-game-deaths-drive-a-feel-good-story-22725237); [VICE [snippet only]](https://www.vice.com/en/article/how-hades-made-a-genre-known-for-being-impossibly-hard-accessible)
- Michael de Plater (Shadow of Mordor), DICE 2015: he wanted the pen-and-paper experience of "one guy that survived" and "bringing him back as a recurring villain." "It would be a necessity to find the peak kind of anchors for people to latch on to." Being killed by an enemy was chosen as the obvious anchor. "Batman supervillains were a huge inspiration for us." Their scars inspired visible battle scars on orcs who survive the hero. — [GamesBeat, "Shadow of Mordor's Nemesis system draws from Burnout, football, and an architecture book", 9 Feb 2015 [opened]](https://gamesbeat.com/shadow-of-mordors-nemesis-system-draws-from-burnout-football-and-an-architecture-book/)
- De Plater on sports games: "In sports games, you very much create your own narrative through a season." — [GameSpot [snippet only]](https://www.gamespot.com/articles/shadow-of-mordor-s-nemesis-system-was-inspired-by-/1100-6423740/)
- Darkest Dungeon: "we track each hero's history, and over time they tend to fall into the same Affliction patterns" (Sigman). This builds a small emergent narrative per hero. In town, "There are six different activities in town where you can "install" heroes and let them drain off stress". Slots are limited, so planning between expeditions is board-game-like. — [Game Developer, Affliction deep dive, 28 May 2015 [opened]](https://gamedeveloper.com/design/game-design-deep-dive-i-darkest-dungeon-s-i-affliction-system)

### Inferences
- **Nemesis-lite for Salt Steel**: the captain who kills you (D123 already lights "the killer" and shows "his ship and him on it" at the voyage's end) should **come back** in a later run. He would be named, carry a scar or trophy from your fight, sail a ship upgraded with your lost module, and be marked on the chart as a hunting sail. Beating him pays back something specific, such as your lost trophy. This fits the existing pieces exactly and is the strongest single lever for "a pirate saga."
- Flagship captains should speak or react to prior meetings: a gesture or a one-line taunt, kept within the no-wall-of-text rule. A pool of short reactive barks keyed to state (killed you last time, you beat him twice, you came with his rival's banner) is the Hades method scaled down.
- The home ship should visibly change with the log of unlocks: trophies on the walls, crew members you rescued at events now aboard, a captured flag from each flagship. This is Darkest Dungeon's hamlet / Hades' House principle: the hub records your history.
- Crew with a memory, like Darkest Dungeon heroes: the boatswain who survived three runs gets a scar and a habit. This is optional and costlier.

### Gaps
- I found no opened primary source on orc promotion when they kill the player (only reported in secondary sources). The GDC 2018 Chris Hoge talk was not watched.
- No primary sources opened on Rogue Legacy (family lineage), Moonlighter (shop-dungeon loop), Inscryption, Sea of Thieves voyages, or Sid Meier's Pirates! (rival-pirate chases, fame, ageing captain). These are highly relevant for a pirate game but were not covered in this budget.

---

## 6. Goals on several horizons and visible, anticipated rewards

### Takeaway
Sourced evidence is thin here. The patterns that are documented: Slay the Spire's map lets you plan rewards several nodes ahead. Dead Cells' keys give goals across runs. Failbetter's port reports and London rewards give a run-level reason to return. Hades pays narrative at death so the campaign horizon is always moving.

### Cited Findings
- Sunless Sea pays out at home: "The Admiralty will reward you for all the port reports you've stacked up." This is a run-level goal that pulls you back to the hub. — [Failbetter, "Romance in Sunless Sea, part 2" [opened]](https://www.failbettergames.com/romance-in-sunless-sea-part-2-the-light-in-the-window)
- Slay the Spire's map adds "risk/reward and planning", so rewards are visible on the map and planned around the build. — [Game Developer, Road to the IGF [opened]](https://www.gamedeveloper.com/disciplines/road-to-the-igf-mega-crit-games-i-slay-the-spire-i-)
- Dead Cells places keys to new paths in fixed spots for future runs, which gives a campaign-horizon goal visible in the world. — [deepnight.net [opened]](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/)
- Hades: narrative progress happens at death, so a run that fails still moves the campaign. — [Game Developer, Hades narrative rewards [opened]](https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death)

### Inferences
- Three horizons for Salt Steel:
  - **This fight**: the prize shown on the node before boarding (a chest, crew or module icon), as Hades shows door rewards.
  - **This sea**: a visible bounty or contract taken at the port, for example "sink the Danish cog with the red sail" or "bring back three barrels". It is paid at the next port or at home, like the Sunless port reports.
  - **The campaign**: the log of deeds (already exists), nemesis captains, and chart keys that open new passages.
- Show the next big thing on the chart at all times: the flagship's anchorage and the hunting nemesis sail.

### Gaps
- No sourced data on how acclaimed games tier their goals. This section leans on inference.

---

## 7. Pacing: encounter length and fight vs non-fight ratio

### Takeaway
I found **no reliable published numbers** for room or encounter length or for the fight/non-fight time ratio in Hades, Dead Cells, FTL or Slay the Spire. The documented principle is rhythm: Dead Cells explicitly alternates "dramatic peaks and relaxing breaks", and Failbetter makes journey time itself a cost.

### Cited Findings
- Dead Cells' generator is built "around dramatic peaks and relaxing "breaks" to ensure an interesting game pacing" (inspired by the Left 4 Dead AI Director). Treasure and merchant rooms are placed before combat tiles in the graph. — [deepnight.net [opened]](https://deepnight.net/tutorial/the-level-design-of-dead-cells-a-hybrid-approach/)
- Sunless Skies: "journey time is as important a consideration as the hazards one might encounter on the way." — [Failbetter, "Redesigning the Reach" [opened]](https://www.failbettergames.com/redesigning-the-reach)
- Hades rooms start calm and escalate as waves are cleared (Gorinstein, as reported). — [Kotaku [snippet only]](https://kotaku.com/hades-level-design-is-less-random-than-it-seems-1845254545)

### Inferences
- With ~20 boardings, a run is a long chain of peaks. Insert real valleys between them: an event scene, a port, a landing, a storm crossing. Aim for roughly one non-fight beat after every 1–2 fights, so "fought on one ship, then another" becomes fight, choice, fight, port, storm, elite, and so on. This ratio is a design suggestion, not sourced data. Validate it with the bot sims and captures the project already has.
- The sail between nodes should be short but **not empty**. Show a glimpse of the next node (sails on the horizon, a wreck, a lighthouse beam) during the sail, so the transition does the anticipation work Hades' door icons do.

### Gaps
- No sourced numbers for Hades room duration (the brief's "~30 s" is unverified), Slay the Spire's nodes per act, or FTL's beacons per sector and run length. These need the GDC Vault talks (Giovannetti 2019, Davis/Ma 2013, Sigman's Darkest Dungeon postmortem), which were not watched, or community-measured data.
- Not covered at all: Sid Meier's Pirates!, Sea of Thieves, Inscryption, Rogue Legacy, Moonlighter, Return of the Obra Dinn. Pirates! and Sea of Thieves are the most relevant omissions for the theme.
