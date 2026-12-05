// Scripted review scenes for `npm run capture -- --scenario <id>`. Each step: [frame, op, ...args]
//   ["press", actions[], frames]   hold actions for frames, starting at frame
//   ["foe", attack]                 force the duellist to start an attack at frame
//   ["set", path, value]            poke state (e.g. foe posture) at frame
import { DUELIST_ATTACKS as DA } from "../src/data/attacks.ts";

const slashHit = DA.slash.startup; // frames after forcing a slash until its blade is live
export const CAPTURES = {
  "parry-perfect": { scenario: "close-duel", frames: 70, steps: [[10, "foe", "slash"], [10 + slashHit - 6, "press", ["parry"], 4]] },
  "parry-block": { scenario: "close-duel", frames: 70, steps: [[10, "foe", "slash"], [10 + slashHit - 20, "press", ["parry"], 40]] },
  "parry-late": { scenario: "close-duel", frames: 70, steps: [[10, "foe", "slash"], [10 + slashHit + 2, "press", ["parry"], 4]] },
  "parry-early": { scenario: "close-duel", frames: 70, steps: [[10, "foe", "slash"], [10 + slashHit - 24, "press", ["parry"], 3]] },
  "parry-overhead": { scenario: "close-duel", frames: 90, steps: [[10, "foe", "overhead"], [10 + DA.overhead.startup - 5, "press", ["parry"], 4]] },
  "thrust-telegraph": { scenario: "duel", frames: 110, steps: [[5, "set", "foes.0.x", 240], [5, "set", "player.x", 200], [10, "foe", "thrust"], [30, "press", ["jump"], 14]] },
  "combo": { scenario: "close-duel", frames: 90, steps: [[1, "set", "foes.0.brain.passive", 1], [5, "press", ["light"], 1], [18, "press", ["light"], 1], [31, "press", ["light"], 1]] },
  "heavy": { scenario: "close-duel", frames: 70, steps: [[1, "set", "foes.0.brain.passive", 1], [5, "press", ["heavy"], 1]] },
  "finisher": { scenario: "close-duel", frames: 140, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.posture", 90], [5, "press", ["heavy"], 1], [50, "press", ["light"], 1]] },
  "pistol": { scenario: "duel", frames: 160, steps: [[1, "set", "foes.0.brain.passive", 1], [5, "press", ["shoot"], 1], [50, "press", ["shoot"], 1]] },
  "hook-rigging": { scenario: "duel", frames: 80, steps: [[1, "set", "foes.0.brain.passive", 1], [5, "press", ["hook", "up"], 3]] },
  "hook-foe": { scenario: "duel", frames: 70, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.x", 270], [5, "press", ["hook"], 1], [30, "press", ["light"], 1]] },
  "death": { scenario: "close-duel", frames: 140, steps: [[1, "set", "player.hp", 1], [10, "foe", "overhead"], [120, "press", ["jump"], 2]] },
  "run-jump": { scenario: "empty-deck", frames: 90, steps: [[5, "press", ["right"], 50], [20, "press", ["jump"], 12], [56, "press", ["left"], 25], [60, "press", ["jump"], 3]] },
  "musketeer-barrel": { scenario: "musketeer", frames: 110, steps: [[1, "set", "foes.0.brain.cooldown", 9999], [8, "foe", "shot"], [8, "set", "foes.0.brain.aimY", 213]] },
  "musketeer-jump": { scenario: "musketeer-open", frames: 90, steps: [[1, "set", "foes.0.brain.cooldown", 9999], [8, "foe", "shot"], [8 + 44 - 12, "press", ["jump"], 14]] },
  "rope-cut": { scenario: "duel:deckhand", frames: 110, steps: [[1, "set", "player.x", 216], [1, "set", "foes.0.x", 256], [1, "set", "foes.0.brain.cooldown", 0]] },
  // the halyard: cut at its pin with the blade, parted by a pistol ball, and cut by the witch over a hero under the yard
  "yard-drop": { scenario: "duel:deckhand,cook", frames: 120, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.1.brain.passive", 1], [1, "set", "foes.0.x", 240], [1, "set", "foes.1.x", 310], [1, "set", "player.x", 150], [1, "set", "player.facing", -1], [12, "press", ["light"], 1]] },
  "yard-shot": { scenario: "duel:deckhand", frames: 110, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.x", 240], [1, "set", "player.x", 60], [1, "set", "player.facing", 1], [8, "press", ["shoot"], 1]] },
  "yard-witch": { scenario: "duel:storm-witch", frames: 150, steps: [[1, "set", "player.x", 240], [1, "set", "foes.0.x", 120], [1, "set", "foes.0.brain.cooldown", 0]] },
  // a gunman firing up at a hero on the forecastle: the flash, the tracer and the ball share one rising line
  "musket-up": { scenario: "duel:musketeer", frames: 70, steps: [[1, "set", "player.x", 60], [1, "set", "player.y", 200], [1, "set", "foes.0.x", 170], [1, "set", "foes.0.brain.cooldown", 9999], [10, "foe", "shot"]] },
  "gunner-up": { scenario: "duel:chainshot-gunner", frames: 260, steps: [[1, "set", "player.x", 60], [1, "set", "player.y", 200]] },
  // up the ratlines onto the yard, a few steps along it, back down, and a jump off them halfway
  "climb": { scenario: "empty-deck", frames: 260, steps: [[1, "set", "player.x", 156], [5, "press", ["up"], 90], [100, "press", ["right"], 6], [116, "press", ["left"], 8], [130, "press", ["down"], 50], [185, "press", ["up"], 30], [218, "press", ["jump"], 1]] },
  // the magazine goes up under a hero standing in it: the breach, the sea pouring in, the water climbing over him
  // g5.chests: three blows on the lock in the hold, the lid flies, the plank behind it springs, coins gathered as the water rises
  "chest": { scenario: "ship:merchant:1", frames: 360, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.1.brain.passive", 1], [1, "set", "foes.2.brain.passive", 1], [1, "set", "foes.3.brain.passive", 1], [1, "set", "player.x", 556], [1, "set", "player.y", 282], [1, "set", "player.facing", 1], [20, "press", ["light"], 1], [46, "press", ["light"], 1], [72, "press", ["light"], 1], [130, "press", ["left"], 40], [175, "press", ["right"], 50], [230, "press", ["left"], 60]] },
  "magazine-flood": { scenario: "ship:warship:1", frames: 480, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.1.brain.passive", 1], [1, "set", "foes.2.brain.passive", 1], [1, "set", "foes.3.brain.passive", 1], [1, "set", "player.x", 430], [1, "set", "player.y", 282], [20, "set", "barrels.3.fuse", 2], [300, "press", ["jump"], 1], [330, "press", ["jump"], 1], [360, "press", ["left"], 60]] },
  // the magazine goes up with the hero on deck: the ship settles by that end, the horizon tilts, he slides downhill
  "magazine-heel": { scenario: "ship:warship:1", frames: 360, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.1.brain.passive", 1], [1, "set", "foes.2.brain.passive", 1], [1, "set", "foes.3.brain.passive", 1], [1, "set", "player.x", 520], [1, "set", "player.y", 200], [10, "set", "barrels.3.fuse", 2]] },
  // choosing a way aboard: over the bow, then the yard, then the breach, back to the yard, and aboard by it
  "board": { scenario: "board:warship:1", frames: 200, steps: [[30, "press", ["right"], 1], [60, "press", ["right"], 1], [90, "press", ["left"], 1], [120, "press", ["light"], 1]] },
  // a hero standing on the yard: the duellist walks to the ratlines and climbs after him
  "yard-climb": { scenario: "duel:duelist", frames: 300, steps: [[1, "set", "player.x", 250], [1, "set", "player.y", 132], [1, "set", "foes.0.x", 360]] },
  // a rebuilt blade chain: lead in the hilt, then a sweep that takes his feet, a lunge after him, the pommel
  "chain": { scenario: "close-duel", frames: 120, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "build.chain.0", "lead"], [1, "set", "build.chain.1", "sweep"], [1, "set", "build.chain.2", "lunge"], [1, "set", "build.chain.3", "pommel"], [5, "press", ["light"], 1], [24, "press", ["light"], 1], [42, "press", ["light"], 1], [62, "press", ["light"], 1]] },
  // the chain at rest: open it, take the lunge up, carry it to the front of the row, set it down, close
  "chain-menu": { scenario: "close-duel", frames: 90, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "build.chain.3", "keen"], [5, "menu", ["pause"]], [20, "menu", ["right"]], [30, "menu", ["right"]], [40, "menu", ["light"]], [50, "menu", ["left"]], [60, "menu", ["left"]], [70, "menu", ["light"]], [85, "menu", ["pause"]]] },
  // an elite duellist: gold rim, his thrust jumped and read (he burns bright), broken, finished, the thrust taken and used
  "trophy": { scenario: "duel:duelist*", frames: 230, steps: [[1, "set", "foes.0.brain.cooldown", 99999], [1, "set", "player.x", 200], [1, "set", "foes.0.x", 240], [10, "foe", "thrust"], [11, "set", "foes.0.brain.cooldown", 99999], [30, "press", ["jump"], 14], [80, "set", "foes.0.brain.passive", 1], [84, "set", "player.x", 200], [84, "set", "player.facing", 1], [84, "set", "foes.0.x", 224], [86, "set", "foes.0.posture", 99], [88, "press", ["heavy"], 1], [112, "press", ["light"], 1], [118, "press", ["light"], 1], [190, "press", ["heavy", "up"], 1]] },
  // a third trophy taken with both slots full hangs beside them until a throw from a slot puts it there
  "trophy-offer": { scenario: "duel:duelist*", frames: 300, steps: [[1, "set", "build.trophies", ["whirl", "cleave"]], [1, "set", "foes.0.brain.cooldown", 99999], [1, "set", "player.x", 200], [1, "set", "foes.0.x", 240], [10, "foe", "thrust"], [11, "set", "foes.0.brain.cooldown", 99999], [30, "press", ["jump"], 14], [80, "set", "foes.0.brain.passive", 1], [84, "set", "player.x", 200], [84, "set", "player.facing", 1], [84, "set", "foes.0.x", 224], [86, "set", "foes.0.posture", 99], [88, "press", ["heavy"], 1], [112, "press", ["light"], 1], [118, "press", ["light"], 1], [214, "press", ["down"], 16], [230, "press", ["heavy", "down"], 6]] },
  // one scene per talisman (the testScenario of its record in src/data/modifiers.ts)
  "talisman-compass": { scenario: "duel", frames: 90, steps: [[1, "give", "salt-compass"], [1, "set", "player.x", 400], [1, "set", "player.facing", 1], [1, "set", "foes.0.x", 428], [1, "set", "foes.0.brain.cooldown", 99999], [10, "foe", "slash"], [10 + slashHit - 6, "press", ["parry"], 4]] },
  "talisman-fuse": { scenario: "duel", frames: 140, steps: [[1, "give", "fuse-teeth"], [1, "set", "player.x", 160], [1, "set", "foes.0.x", 182], [1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.posture", 99], [5, "press", ["heavy"], 1], [40, "press", ["light"], 1], [46, "press", ["light"], 1]] },
  "talisman-knot": { scenario: "duel", frames: 70, steps: [[1, "give", "witch-knot"], [1, "set", "player.x", 150], [1, "set", "player.facing", -1], [1, "set", "foes.0.x", 96], [1, "set", "foes.0.brain.passive", 1], [8, "press", ["light"], 1]] },
  "talisman-palms": { scenario: "duel", frames: 60, steps: [[1, "give", "scorched-palms"], [1, "set", "player.loaded", 0], [1, "set", "player.x", 185], [1, "set", "foes.0.brain.passive", 1], [10, "set", "barrels.0.fuse", 2]] },
  "talisman-salt": { scenario: "duel:deckhand", frames: 100, steps: [[1, "give", "sea-salt"], [1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.x", 452], [1, "set", "player.x", 428], [1, "set", "player.posture", 60], [3, "press", ["heavy"], 1]] },
  // G4 order gate: the same pieces in two orders, the skilled bot (scripts/order-gate.ts measures them): the sweep does a different job in each
  "order-a": { scenario: "duel", frames: 320, steps: [[1, "set", "build.chain", ["long", "lunge", "sweep", "lead", "pommel"]], [1, "bot", "skilled", 2]] }, // the sweep, after the long lunge, takes his feet (f198)
  "order-b": { scenario: "duel:merchant-guard", frames: 260, steps: [[1, "set", "build.chain", ["lead", "pommel", "lunge", "long", "sweep"]], [1, "bot", "skilled", 39]] }, // the sweep, last after the leaded pommel, cracks his guard (f206)
  // a voyage begins: the chart, a leg chosen and sailed, aboard the first ship, a skilled bot fights her crew
  // g5.save: a leg sailed, the boarding under way, then the session "ends" and the kept voyage is taken up again:
  // back aboard the same ship at the choice of a way aboard, the leg already paid
  "save": { scenario: "run:3", frames: 420, steps: [[20, "press", ["down"], 1], [40, "press", ["light"], 1], [130, "press", ["light"], 1], [140, "bot", "skilled", 3], [300, "bot", null], [300, "resume"]] },
  // g5.reward-pick: the strongroom over the chart, the three looked over, one taken
  "reward": { scenario: "reward:2", frames: 120, steps: [[20, "press", ["right"], 1], [40, "press", ["right"], 1], [60, "press", ["left"], 1], [80, "press", ["light"], 1]] },
  // g5.boss1: the Baltic flagship. Shells come down on the bow; the mortar crew fall (struck down here by the script, to
  // show the phases in one take), the linstock drops on the powder, she heels and floods; her crew fall, the admiral draws
  "boss1": { scenario: "boss:12", frames: 1100, steps: [[1, "set", "player.invuln", 400], [1, "bot", "skilled", 12], [330, "set", "foes.0.hp", 0], [330, "set", "foes.0.state", "dead"], [330, "set", "foes.1.hp", 0], [330, "set", "foes.1.state", "dead"], [520, "set", "foes.2.hp", 0], [520, "set", "foes.2.state", "dead"], [520, "set", "foes.3.hp", 0], [520, "set", "foes.3.state", "dead"], [520, "set", "foes.4.hp", 0], [520, "set", "foes.4.state", "dead"], [520, "set", "player.x", 700], [520, "set", "player.y", 178]] },
  // the bombardment close up: the hero stands on deck; the mark of the shell tightens on the planks and it bursts on him
  "boss-shell": { scenario: "boss:12", frames: 200, steps: [[1, "set", "player.x", 150], [1, "set", "player.y", 200]] },
  // g5.hub-ship / g5.hub-teach: aboard his own ship: sparring with the dummy (a bot), then up the ratlines to strike the bell
  "hub": { scenario: "hub", frames: 780, steps: [[1, "bot", "skilled", 4], [460, "bot", null], [520, "set", "player.x", 362], [520, "set", "player.y", 200], [522, "press", ["up"], 110], [640, "press", ["left"], 8], [650, "press", ["right"], 1], [652, "press", ["light"], 1]] },
  // g5.journal / g5.inheritance: the log on its lectern (three deeds done, the rest dark outlines), then down in the
  // hold the old chest struck open, an heirloom looked over and taken
  "hub-log": { scenario: "hub", frames: 260, steps: [[1, "log", ["first-ship", "storm", "chest", "first-trophy"], "cleave"], [1, "set", "foes.0.brain.cooldown", 99999], [2, "set", "player.x", 530], [2, "set", "player.y", 178], [120, "set", "player.x", 400], [120, "set", "player.y", 282], [121, "set", "player.facing", 1], [124, "press", ["light"], 1], [170, "press", ["right"], 1], [200, "press", ["light"], 1]] },
  "voyage": { scenario: "run:3", frames: 1500, steps: [[20, "press", ["down"], 1], [40, "press", ["light"], 1], [130, "press", ["light"], 1], [140, "bot", "skilled", 3]] },
  // a storm boarding: the heaving deck, rain, a flicker at the masthead and the strike, a rope parting
  "storm": { scenario: "storm:merchant:3", frames: 900, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.1.brain.passive", 1], [1, "set", "foes.2.brain.passive", 1], [1, "set", "foes.3.brain.passive", 1], [1, "set", "storm.boltIn", 120]] },
  // the quay: along the stalls, a blow bought, the bell rung, a charm bought, down the gangplank
  "port": { scenario: "port:3", frames: 150, steps: [[10, "press", ["light"], 1], [30, "press", ["right"], 1], [40, "press", ["right"], 1], [50, "press", ["right"], 1], [60, "press", ["light"], 1], [80, "press", ["left"], 1], [90, "press", ["left"], 1], [100, "press", ["light"], 1]] },
  "overboard": { scenario: "duel:deckhand", frames: 100, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.x", 452], [1, "set", "player.x", 428], [3, "press", ["heavy"], 1]] },
  "group": { scenario: "duel:deckhand,duelist,cook,merchant-guard,grenadier", frames: 600, steps: [[1, "bot", "skilled", 2]] },
  "gunner": { scenario: "duel:chainshot-gunner", frames: 300, steps: [[1, "set", "foes.0.x", 436], [1, "set", "player.x", 200], [1, "set", "foes.0.brain.passive", 1], [10, "foe", "chainshot"], [140, "foe", "roundshot"]] },
  "trio": { scenario: "duel:cook,merchant-guard,deckhand", frames: 600, steps: [[1, "bot", "expert", 3]] },
  "gust-overboard": { scenario: "duel:storm-witch", frames: 160, steps: [[1, "set", "player.x", 44], [1, "set", "foes.0.x", 130], [1, "set", "foes.0.brain.cooldown", 0]] },
  "deckhand-poke": { scenario: "deckhand", frames: 70, steps: [[10, "foe", "poke"], [10 + 22 - 6, "press", ["parry"], 4]] },
  "deckhand-sweep": { scenario: "deckhand", frames: 80, steps: [[10, "foe", "sweep"], [10 + 30 - 9, "press", ["jump"], 12]] },
  "deckhand-duel": { scenario: "deckhand-duel", frames: 600, steps: [[1, "bot", "skilled", 3]] },
  "ai-duel": { scenario: "duel", frames: 600, steps: [[1, "bot", "skilled", 3]] },
  "newbie-duel": { scenario: "duel", frames: 600, steps: [[1, "bot", "newbie", 3]] },
  // modifiers (D073): each one's own scene, the GIF in docs/mods/<id>.gif and ?sandbox=<id>; the row is emptied and
  // the modifier given, so every press of light is that blow
  "mod-lunge": { scenario: "duel", frames: 70, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.x", 196], [1, "set", "build.chain", [null, null, null, null]], [1, "give", "lunge"], [12, "press", ["light"], 1]] }, // 46 px off: out of a plain cut's reach, the lunge steps in and takes him
  "mod-sweep": { scenario: "close-duel", frames: 90, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "build.chain", [null, null, null, null]], [1, "give", "sweep"], [12, "press", ["light"], 1]] }, // his feet taken: down on the planks
  "mod-guard-bash": { scenario: "duel:merchant-guard", frames: 150, steps: [[1, "set", "foes.0.brain.cooldown", 99999], [1, "set", "player.x", 200], [1, "set", "player.facing", 1], [1, "set", "foes.0.x", 216], [1, "set", "foes.0.posture", 30], [1, "set", "build.chain", [null, null, null, null]], [1, "give", "guard-bash"], [12, "press", ["light"], 1], [32, "press", ["light"], 1], [52, "press", ["light"], 1]] }, // the hilt into his raised shield: the guard cracks
  "mod-anchor-throw": { scenario: "close-duel", frames: 100, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.x", 232], [1, "give", "anchor-throw"], [12, "press", ["heavy", "up"], 1]] }, // swung up by its chain and down on him: flat on the planks
  "mod-bosun-squall": { scenario: "duel:merchant-guard", frames: 110, steps: [[1, "set", "foes.0.brain.cooldown", 99999], [1, "set", "player.x", 200], [1, "set", "player.facing", 1], [1, "set", "foes.0.x", 224], [1, "give", "bosun-squall"], [12, "press", ["heavy", "up"], 1]] }, // five cuts into a shield bearer's guard: none turned aside
  "mod-heavy-hand": { scenario: "close-duel", frames: 70, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "build.chain", ["heavy-hand", "light1", null, null]], [12, "press", ["light"], 1]] }, // the plain first cut, thrown twice as far
  "mod-salt-edge": { scenario: "close-duel", frames: 80, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.posture", 50], [1, "set", "build.chain", ["salt-edge", "sweep", null, null]], [12, "press", ["light"], 1]] }, // a sweep with twice its weight: his balance gone in one
  "mod-burning-blade": { scenario: "duel", frames: 120, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "player.x", 82], [1, "set", "player.facing", 1], [1, "set", "foes.0.x", 102], [1, "set", "build.chain", ["burning-blade", "light1", null, null]], [12, "press", ["light"], 1], [28, "press", ["left"], 40]] }, // the cut sets him alight and the barrel behind him: back off before it goes
  "mod-twin": { scenario: "close-duel", frames: 70, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "build.chain", ["twin", "light1", null, null]], [12, "press", ["light"], 1]] }, // one press, the cut twice
  "mod-recoil": { scenario: "close-duel", frames: 110, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "build.chain", ["recoil", "light1", null, null]], [5, "press", ["shoot"], 1], [60, "set", "foes.0.x", 222], [62, "press", ["light"], 1]] }, // the cut in the smoke of the shot: three times the throw
  "mod-chop": { scenario: "close-duel", frames: 80, steps: [[1, "set", "foes.0.brain.passive", 1], [1, "set", "foes.0.posture", 78], [1, "set", "build.chain", [null, null, null, null]], [1, "give", "chop"], [12, "press", ["light"], 1]] }, // down from high on a balance near gone: one chop breaks it
  "mod-rusty-measure": { scenario: "duel:musketeer", frames: 110, steps: [[1, "give", "rusty-measure"], [1, "set", "foes.0.brain.cooldown", 99999], [1, "set", "player.facing", 1], [10, "foe", "shot"], [60, "press", ["parry"], 4]] }, // the ball met on the blade goes back into the musket's smoke
  "mod-cat-paw": { scenario: "duel", frames: 90, steps: [[1, "give", "cat-paw"], [1, "set", "foes.0.brain.passive", 1], [1, "set", "player.x", 200], [1, "set", "player.facing", -1], [12, "press", ["hook"], 1]] }, // the hook bites the barrel by the rail and hauls it rolling to his feet
};
