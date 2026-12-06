// The run as the player lives it: the chart (choose the next leg, sail), then the node: a boarding (choose a way
// aboard, fight the crew, take the ship's stores), a storm, the port, or the sea's flagship; then back to the chart.
// Pure control over the run and the world; drawing is in src/render/chart.ts.
import { A } from "../sim/actions.ts";
import { createWorld, beginBoarding, type World } from "../sim/world.ts";
import { generateShip, shipCrew } from "../sim/shipgen.ts";
import { startStorm } from "../sim/storm.ts";
import { boardIn } from "../sim/props.ts";
import { rigFlagship } from "../sim/boss.ts";
import { rigBelfry } from "../sim/belfry.ts";
import { rigBattery } from "../sim/battery.ts";
import { BOSS, HEALTH, HEART } from "../data/combat.ts";
import { ENEMIES } from "../data/enemies.ts";
import { openReward, stepReward, type Reward } from "./reward.ts";
import { openPort, stepPort, type Port } from "./port.ts";
import { RUN, SEAS } from "../data/seas.ts";
import { CAPTAIN_OF, type TrophyId } from "../data/trophies.ts";
import type { SongId } from "../data/music.ts";
import { ENTRIES, lockKey, type Entry } from "../data/journal.ts";
import { CHAIN } from "../data/chain.ts";
import { createRun, choices, sail, leaveNode, generateSea, legFind, type Run, type SeaNode } from "../sim/run.ts";
import { int } from "../sim/rng.ts";

export interface RunFlow {
  run: Run;
  build: World["build"]; mods: World["mods"]; // the hero's build travels with him between ships
  cursor: number; // which of the chart's choices is picked
  sailing: { to: SeaNode; t: number; found?: boolean } | null; // the leg being sailed on the chart (found: what floated on it, taken)
  world: World | null; // the ship being fought on
  endT: number; // frames the won voyage's end has been playing
  pause: number; // frames left on a beat (a won ship, a port's rest, the death of the run)
  lastHeld: number;
  gained: number; gainedT: number; // stores just come aboard, and how long they still show as new
  hungerT: number; // a leg just paid in health: the hearts flash
  mended?: number; mendT?: number; // hearts given back by a flagship's strongroom, and how long they still fill on the chart
  port: Port | null; // on the quay
  hulk?: { cursor: number; t: number } | null; // alongside a derelict: her strongbox (a heart) or her stores, chosen (D140)
  goldGained: number;
  reward: Reward | null; // a flagship taken: one of three things from her strongroom to choose before the next chart
  locked: ReadonlySet<string>; // what the ship's log has not yet opened (ship types, charms, blows)
  deeds: string[]; // deeds done on this voyage, for the log
  keepsake: TrophyId | null; // the last captain's blow taken on this voyage (the log keeps it as an heirloom)
  slain?: Rival | null; // the man whose blow ended this voyage: the next voyage's rival (none for a fall, the sea, a captain)
  avenged?: boolean; // the rival met aboard his ship and beaten on this voyage
  sway?: boolean; // «Бутылка рома»: the rum after the last ship: he comes aboard the next one swaying
}
export type FlowSound = "uiMove" | "uiPick" | "sail" | "loot" | "restart" | "hunger" | "buy" | "refuse" | "bell" | "ink" | "home" | "horn" | "greatToll" | "lightning" | "taken" | "seaSplash" | "logEntry" | "mend";
export const NEW_STORES_FRAMES = 70;

export const SAIL_FRAMES = 150; // a leg: two and a half seconds of open water (a press hurries her in; D135)
export const LEG_HURRY = 20; // a press during a leg: she is in this many frames later (sakurai #073)
export const MEND_FRAMES = 50; // the hearts a strongroom gave back filling on the chart // a leg on the chart: long enough to see where the boat goes and the wind on it
export const AFTER_WIN = 90; // the beat between the last foe falling and the stores coming aboard
// the end of a lost voyage: the world's own death beat plays out (the slow fall, then the dark round him) for `beat`
// frames; then the chart, where his boat goes down, under the water at `under`; a press after `hold` takes him home,
// stood on the yard by the bell (one swing and he sets out again)
export const DEATH_END = { beat: 100, under: 46, hold: 60, dark: 20, open: 16, skip: 40 }; // (dark: the beat's last frames close to black; open: the chart opens out of it)
// the end of a won voyage (render/voyageend.ts): the captains' emblems from `captain`, `gap` apart, his own blows at
// `carried` (a captain's blow lands `glint` later, when the glint from his emblem reaches it), his ship sailing in from
// `ship`, the sun up from `dawn`. Each beat's frame arrives over `rise` frames before it; its picture snaps in, whole,
// on the frame its sound plays. What the voyage opened in the log: its cells rise as she arrives, and each one's glint
// sets off `stagger` after the last and lands `glint` later, with the log's own sound. `out`: the last fight's fade.
// `skip`: after this, a press brings her straight in (the fifth win need not wait out the first's ceremony).
export const END = { captain: 40, gap: 50, carried: 200, glint: 24, ship: 230, sail: 240, dawn: 230, fade: 16, rise: 12, stagger: 8, out: 30, skip: 60 };
// the won voyage's screen holds this long before a press can take him home: until she has come in under the light,
// so the attack still being mashed after the last kill does not skip it
export const VOYAGE_WON = END.ship + END.sail + 20;

/** What this voyage opened in the ship's log: its new deeds (and what each opened), shown at the voyage's end. */
export const endUnlocks = (fl: RunFlow): Entry[] => ENTRIES.filter((e) => fl.deeds.includes(e.id) && fl.locked.has(lockKey(e.unlock)));
/** The end-frame the i-th thing opened lands in its cell (its glint arrived). */
export const unlockLands = (i: number) => END.ship + END.sail + END.rise + END.glint + i * END.stagger;
/** How long the won voyage's end holds before a press takes him home: until the last thing opened has landed and been seen. */
export const wonHold = (fl: RunFlow) => { const n = endUnlocks(fl).length; return n ? Math.max(VOYAGE_WON, unlockLands(n - 1) + 30) : VOYAGE_WON; };
/** Which song is playing, and whether a ship is being fought under it: home on his own ship and as he sails home from
 * a won voyage; the quay's on the quay; the sea's on its chart and its ships, its battle layer over it while a ship is
 * fought (a flagship captain's own layer once he is in it); silence from the blow that killed him as his boat goes down.
 * A practice scene off the voyage is a fight in the first sea. */
export function musicFor(fl: RunFlow | null, w: World): [SongId | null, boolean, boolean] {
  if (!fl) return [w.hub ? "hub" : "baltic", !w.hub, false];
  if (fl.port) return ["port", false, false];
  if (fl.world?.phase === "dead") return [null, false, false]; // (silence from the blow that killed him)
  if (fl.run.state === "won") return ["hub", false, false];
  if (fl.run.state === "dead") return [null, false, false];
  const fighting = !!fl.world && fl.world.phase === "fight";
  // a flagship's captain drawn and in the fight: his layer, the peak of the voyage's sound
  const captain = fighting && fl.world!.foes.some((f) => (ENEMIES[f.type]?.marks ?? 1) > 1 && !f.brain.passive && f.state !== "dead");
  return [SEA_SONGS[fl.run.sea] ?? "strait", fighting, captain];
}
const SEA_SONGS: readonly SongId[] = ["baltic", "skerries", "strait"];
/** The fight on the voyage's last flagship: winning it ends the voyage, and the fight fades out to its end. */
export const lastFight = (fl: RunFlow) => fl.run.at >= 0 && fl.run.sea === fl.run.seas.length - 1 && fl.run.seas[fl.run.sea]!.nodes[fl.run.at]!.kind === "flagship";

/** How many men a ship carries: a flagship her full crew; another, her sea's base and one more for every crewEvery
 * columns sailed, as many as she has posts for. */
export function crewSize(fl: RunFlow, node: SeaNode, posts: number): number {
  if (node.kind === "flagship") return posts;
  if (fl.run.sea === 0 && node.col === 0) return 1; // (the voyage's first ship: one man, a teacher)
  return Math.min(posts, RUN.crewBase[fl.run.sea]! + Math.floor(node.col / RUN.crewEvery[fl.run.sea]!));
}
const POSTS = new Map<string, number>();
/** The same, for the chart (her posts counted once per ship). */
export function crewOnChart(fl: RunFlow, node: SeaNode): number {
  const type = node.ship ?? "merchant", key = `${node.seed}:${type}`;
  let posts = POSTS.get(key);
  if (posts === undefined) { posts = generateShip(node.seed % 100000, type).level.spawns?.length ?? 2; POSTS.set(key, posts); }
  return crewSize(fl, node, posts);
}

/** The man who killed the hero last voyage, and the sea he did it in: he waits on a ship of that sea on the next. */
export interface Rival { type: string; sea: number }

/** maxHp: in health units (half hearts), as the articles' hearts line gives it (hearts × HEART). rival: the last
 * voyage's killer: one ship of his sea, in its middle, carries him (second stage, fact 4: a death is remembered by the
 * world, Shadow of Mordor's nemesis in small; research/research_notes/Доработка Pirates пять направлений/adventure_structure.md). */
export function startRun(seed: number, locked: ReadonlySet<string> = new Set(), maxHp = HEALTH.player, rival: Rival | null = null): RunFlow {
  const fl = startFlow(seed, locked, maxHp);
  const sea = rival ? fl.run.seas[rival.sea] : undefined;
  const ships = sea ? sea.nodes.filter((n) => n.kind === "boarding" && n.col >= 1 && n.col <= sea.cols - 3) : [];
  if (rival && ships.length) ships[seed % ships.length]!.rival = rival.type;
  return fl;
}
function startFlow(seed: number, locked: ReadonlySet<string>, maxHp: number): RunFlow {
  return { locked, deeds: [], keepsake: null, run: createRun(seed, locked, maxHp), build: { chain: [...CHAIN.start], trophies: [], tattoos: [], charged: [true, true] }, mods: [], cursor: 0, sailing: null, world: null, pause: 0, endT: 0, lastHeld: 0, gained: 0, gainedT: 0, hungerT: 0, port: null, goldGained: 0, reward: null };
}

const carried = (fl: RunFlow, id: string) => fl.mods.some((m) => m.id === id);

/** The voyage's charms, kept on the run for the chart and the legs; a charm just taken does what it does at once:
 * «Долг ганзе» pays its coins, «Сломанный компас» lengthens the seas still to come by a column. */
function takeCharms(fl: RunFlow): void {
  const run = fl.run, had = run.charms ?? [], now = fl.mods.map((m) => m.id);
  if (now.length === had.length && now.every((id, i) => id === had[i])) return;
  for (const id of now) if (!had.includes(id)) {
    if (id === "hansa-debt") run.gold += RUN.debtGold;
    if (id === "broken-compass") for (let i = run.sea + (run.at < 0 ? 0 : 1); i < run.seas.length; i++) run.seas[i] = generateSea(run.rng, i, fl.locked, 1);
  }
  run.charms = now;
}

const deed = (fl: RunFlow, id: string) => { if (!fl.deeds.includes(id)) fl.deeds.push(id); };

/** The Baltic flagship: a warship's hull, two men at the mortar on deck, the admiral on the quarterdeck, the rest of
 * her Hansa crew below until the blast holes her. */
export function balticFlagship(seed: number): World {
  const { level } = generateShip(seed % 100000, "warship");
  const crew = ["deckhand", "deckhand", "admiral*"]; // (the rest of her crew are below: they come up when she is holed, D105)
  const w = createWorld(seed, crew.join(","), level);
  w.endless = false;
  rigFlagship(w);
  return w;
}

/** The Skerries flagship: a monastery cog, her great bell's two ringers, one novice with a flail, and her abbot (no
 * witch: one hexing from her yard drowned out what each phase teaches, D097; a second flail on the deck by the
 * held ringers made the bell's phase a whirl of flails, D099). */
export function skerriesFlagship(seed: number): World {
  const { level } = generateShip(seed % 100000, "cog");
  const w = createWorld(seed, ["monk-bell", "monk-bell", "novice-flail", "abbot*"].join(","), level);
  w.endless = false;
  rigBelfry(w);
  return w;
}

/** The Strait flagship: a man-of-war with a deck gun (the first of her seed's that has one), in a gale; her gun's two
 * gunners and her commodore (her marines come up from below once the gun is loose). */
export function straitFlagship(seed: number): World {
  let level = generateShip(seed % 100000, "warship").level;
  for (let k = 1; !level.cannon && k < 20; k++) level = generateShip((seed + k * 7919) % 100000, "warship").level;
  const w = createWorld(seed, "chainshot-gunner,chainshot-gunner,commodore*", level);
  w.endless = false;
  startStorm(w);
  rigBattery(w);
  return w;
}

/** The crew of a ship: drawn from her type's pool, one per post; the flagship's last post is the captain. */
export function boardingWorld(fl: RunFlow, node: SeaNode): World {
  // the Baltic flagship is her own fight: mortar, heel, admiral
  if (node.kind === "flagship" && fl.run.sea === 0) {
    const w = balticFlagship(node.seed);
    w.build = fl.build; w.mods = fl.mods; w.player.hp = fl.run.hp; w.player.maxHp = fl.run.maxHp;
    w.sea = "baltic";
    beginBoarding(w);
    return w;
  }
  // the Strait flagship: the battery, the loose gun, the commodore
  if (node.kind === "flagship" && fl.run.sea === 2) {
    const w = straitFlagship(node.seed);
    w.build = fl.build; w.mods = fl.mods; w.player.hp = fl.run.hp; w.player.maxHp = fl.run.maxHp; w.wind = fl.run.wind;
    boardIn(w, "strait");
    beginBoarding(w);
    return w;
  }
  // the Skerries flagship: the great bell, the drowned, the abbot
  if (node.kind === "flagship" && fl.run.sea === 1) {
    const w = skerriesFlagship(node.seed);
    w.build = fl.build; w.mods = fl.mods; w.player.hp = fl.run.hp; w.player.maxHp = fl.run.maxHp; w.wind = fl.run.wind;
    boardIn(w, "skerries");
    beginBoarding(w);
    return w;
  }
  const type = node.kind === "flagship" ? (fl.run.sea === 2 ? "warship" : fl.run.sea === 1 ? "cog" : "merchant") : node.ship ?? "merchant";
  const { level } = generateShip(node.seed % 100000, type);
  const men = crewSize(fl, node, level.spawns?.length ?? 2);
  // the first sea is gentle and its own (sakurai #240): a cog met there is crewed by Baltic men, not the monasteries';
  // and the very first ship always carries a man whose blows can be parried (the core, taught by the first fight, not
  // punished by a musket and a kettle)
  const first = fl.run.sea === 0 && node.kind !== "flagship", opening = first && node.col === 0;
  const posts = level.spawns?.length ?? 2;
  const picked = shipCrew(node.seed, first && type === "cog" ? "merchant" : type, posts).slice(0, men);
  // (the voyage's first ship: one man, whose blows can be parried: the first fight teaches the parry, one threat at a
  // time, before the second ship brings two; D127)
  if (opening && !RUN.parryable.includes(picked[0]!)) picked[0] = RUN.parryable[node.seed % RUN.parryable.length]!;
  // the rival: aboard as her captain (the last post, in his gold rim), whatever her crew would have been
  if (node.rival) picked[picked.length - 1] = node.rival + (picked.length === 1 ? "*" : "");
  const crew = picked.join(",") + (node.kind === "flagship" ? "*" : "");
  const w = createWorld(node.seed, crew, level);
  w.endless = false;
  w.build = fl.build; w.mods = fl.mods;
  w.player.hp = fl.run.hp; w.player.maxHp = fl.run.maxHp;
  // the first two ships teach one thing each: the parry alone, then the parry against two; blows that cannot be
  // parried (and their red reach on the planks) come from the third ship on (D132)
  if (first && node.col <= 1 && !node.rival) for (const f of w.foes) f.brain.teacher = true;
  if (fl.sway) { w.charms.rum = 1; fl.sway = false; } // he will sway as he comes aboard
  // («Долг ганзе»: a merchant's crew knows the debtor: they strike as he comes over the rail)
  if (carried(fl, "hansa-debt") && type === "merchant") w.charms.debt = 1;
  w.wind = fl.run.wind; // the voyage's wind blows across her deck too («По ветру»)
  boardIn(w, SEAS[fl.run.sea]!.id); // her sea: its sky, and in the Strait the spray on her powder
  if (node.kind === "storm") startStorm(w); // the storm node: the same boarding, in a gale
  beginBoarding(w);
  return w;
}

/** One frame of the run outside a fight: the chart, a sail, the beat after a node. Returns a sound to play, if any. */
export function stepFlow(fl: RunFlow, held: number): FlowSound | null {
  const pressed = held & ~fl.lastHeld;
  fl.lastHeld = held;
  const run = fl.run;
  takeCharms(fl);
  if (fl.gainedT > 0) fl.gainedT--;
  if (fl.hungerT > 0) fl.hungerT--;
  if (fl.mendT) fl.mendT--;
  if (run.state === "dead" || run.state === "won") {
    // the voyage's end plays on: a bell for each captain as he comes up, the stores' clink as his own blows do
    let s: FlowSound | null = null;
    if (run.state === "dead" && fl.endT++ === DEATH_END.under) s = "seaSplash"; // his boat goes under
    if (run.state === "won") {
      const t = fl.endT++;
      // each captain with his own voice: the admiral's horn, the abbot's great bell, the commodore's own lightning
      if (t >= END.captain && t < END.captain + 3 * END.gap && (t - END.captain) % END.gap === 0) s = (["horn", "greatToll", "lightning"] as const)[(t - END.captain) / END.gap]!;
      // his own blows: a bell a fifth up as each lands (a captain's one when the glint from his emblem reaches it); none taken, no sound
      const trophies = fl.build.trophies;
      if (t === END.carried && trophies.some((id) => CAPTAIN_OF[id] === undefined)) s = "taken";
      if (t === END.carried + END.glint && trophies.some((id) => CAPTAIN_OF[id] !== undefined)) s = "taken";
      if (t === END.ship) s = "sail"; // her sails fill as she comes in from the edge
      if (t === END.ship + END.sail) s = "bell"; // she comes in under the light and the harbour bell answers
      const opened = endUnlocks(fl).length; // and each thing the voyage opened lands in its cell with the log's own sound
      for (let i = 0; i < opened; i++) if (t === unlockLands(i)) s = "logEntry";
    }
    // a press, once the first second is past (the attack mashed after the last kill is not one), brings his ship
    // straight in: what is past stands drawn, and what the voyage opened still lands, each with its sound
    if (run.state === "won" && pressed & (A.light | A.jump) && fl.endT > END.skip && fl.endT < END.ship + END.sail) { fl.endT = END.ship + END.sail; fl.pause = wonHold(fl) - fl.endT; return s; }
    if (fl.pause > 0) { fl.pause--; return s; }
    if (pressed & (A.light | A.jump)) return "home"; // back aboard his own ship
    return null;
  }
  if (fl.reward) {
    const s = stepReward(fl, fl.reward, pressed);
    // the strongroom closed: the hearts it gave back fill on the chart, one after the other, with their own sound
    if (!fl.reward && fl.mended) fl.mendT = MEND_FRAMES; // (its sound a beat later, after the strongroom's own: runStep)
    return s;
  }
  if (fl.hulk) {
    const h = fl.hulk; h.t++;
    const dir = (pressed & A.right ? 1 : 0) - (pressed & A.left ? 1 : 0);
    if (dir) { h.cursor = (h.cursor + dir + 2) % 2; return "uiMove"; }
    if (!(pressed & (A.light | A.jump)) || h.t < 20) return null; // (a beat to see her before a press counts)
    // her strongbox: the coins, and a heart paid diving for it (never the last); or her stores, without a scratch
    const gold = h.cursor === 0 ? RUN.hulkGold[run.sea]! : 0, stores = h.cursor === 1 ? RUN.hulkStores : 0;
    if (h.cursor === 0) run.hp = Math.max(1, run.hp - HEART);
    fl.hulk = null; leaveNode(run, { provisions: stores, gold }); fl.cursor = 0;
    fl.gained = stores; fl.goldGained = gold; fl.gainedT = NEW_STORES_FRAMES;
    if (h.cursor === 0) fl.hungerT = 60; // (the hearts flash: the price paid)
    return "loot";
  }
  if (fl.port) {
    const s = stepPort(fl, fl.port, pressed);
    if (s === "buy") deed(fl, "port");
    if (s === "leave") { fl.port = null; leaveNode(run); fl.cursor = 0; return "sail"; }
    return s;
  }
  if (fl.world) {
    const w = fl.world;
    // deeds for the ship's log, as they happen aboard
    for (const e of w.events) {
      if (e.t === "trophy") { deed(fl, "first-trophy"); fl.keepsake = e.trophy as TrophyId; }
      if (e.t === "chestOpen") deed(fl, "chest");
      if (e.t === "yardCut") deed(fl, "yard");
    }
    if (w.phase === "dead") {
      // (his fall plays out aboard first; after its first moments a press goes straight to the chart: the fifth death
      // need not sit through what the first showed)
      if (w.phaseT < DEATH_END.beat && !(w.phaseT >= DEATH_END.skip && pressed & (A.light | A.jump))) return null;
      const by = w.lastHurt?.by; fl.slain = by && ENEMIES[by] && (ENEMIES[by]!.marks ?? 1) <= 1 && by !== "dummy" ? { type: by, sea: run.sea } : null;
      run.hp = 0; run.state = "dead"; fl.world = null; fl.pause = DEATH_END.hold; fl.endT = 0; return null;
    }
    if (w.phase === "won") {
      if (w.phaseT < AFTER_WIN + (lastFight(fl) ? END.out : 0)) return null; // (the last fight fades out after the same beat every ship has to take an offered blow)
      // the stores of the taken ship come aboard; the hero sails on with the wounds he took
      run.hp = w.player.hp;
      const node = run.seas[run.sea]!.nodes[run.at]!;
      deed(fl, "first-ship");
      if (node.rival) fl.avenged = true; // (his ship's strongbox twice over, as a flagship's)
      if (node.kind === "storm") deed(fl, "storm");
      if (node.kind === "flagship" && run.sea === 0) deed(fl, "flagship");
      if (node.kind === "flagship" && run.sea === 1) deed(fl, "skerries");
      if (node.kind === "flagship" && run.sea === 2) deed(fl, "voyage");
      // («Пробитая фляга»: no surgeon will see him, but he strips a ship of half again her coin)
      // (a bigger crew is a richer ship: a coin for every man beyond the sea's base, the risk the chart showed, paid)
      const extra = node.kind === "boarding" ? Math.max(0, w.foes.length - RUN.crewBase[run.sea]!) : 0;
      const loot = int(run.rng, RUN.lootProvisions[0], RUN.lootProvisions[1]), coins = Math.round((int(run.rng, RUN.lootGold[0], RUN.lootGold[1]) * (node.kind === "flagship" || node.rival ? 2 : 1) + extra + w.purse) * (carried(fl, "leaky-flask") ? RUN.flaskLoot : 1)); // and the coins he gathered from her chest
      // («Бутылка рома»: a pull from her stores: a heart back, and he comes aboard the next ship swaying)
      if (carried(fl, "rum-bottle")) { run.hp = Math.min(run.maxHp, run.hp + HEART); fl.sway = true; }
      // a flagship's strongroom taken: two hearts back (the next sea is not begun on his last one)
      // (and in the first sea, an ordinary ship taken: a heart back, D127)
      { const was = run.hp, heal = node.kind === "flagship" ? RUN.flagshipHeal : RUN.takenHeal[run.sea] ?? 0; run.hp = Math.min(run.maxHp, run.hp + heal * HEART); if (heal) fl.mended = run.hp - was; }
      fl.world = null;
      fl.build.offer = null; // a trophy left on offer stays with the ship: not choosing is the way to decline it
      leaveNode(run, { provisions: loot, gold: coins });
      if ((run.state as Run["state"]) === "won") fl.pause = wonHold(fl);
      if (run.sea >= 1) deed(fl, "deep");
      if (node.kind === "flagship" && run.state === "chart") fl.reward = openReward(fl);
      else if (node.kind !== "flagship" && fl.mended) fl.mendT = MEND_FRAMES; // (a heart given back fills on the chart at once)
      fl.cursor = 0; fl.gained = loot; fl.goldGained = coins; fl.gainedT = NEW_STORES_FRAMES;
      return (run.state as Run["state"]) === "won" ? null : "loot"; // (the voyage's end has no stores to clink over)
    }
    return null; // the fight runs in the world's own step
  }
  if (fl.sailing) {
    if (pressed & (A.light | A.jump)) fl.sailing.t = Math.max(fl.sailing.t, SAIL_FRAMES - LEG_HURRY); // (a press brings her in soon)
    ++fl.sailing.t;
    // half-way, what floats on the leg comes aboard: stores adrift, or a coin from a wreck (the purse and stores blink)
    if (!fl.sailing.found && fl.sailing.t >= SAIL_FRAMES / 2) {
      fl.sailing.found = true;
      const find = legFind(fl.sailing.to);
      if (find) { if (find === "stores") run.provisions++; else run.gold++; fl.gained = find === "stores" ? 1 : 0; fl.goldGained = find === "wreck" ? 1 : 0; fl.gainedT = NEW_STORES_FRAMES; return "loot"; }
    }
    if (fl.sailing.t < SAIL_FRAMES) return null;
    const hp = run.hp, node = sail(run, fl.sailing.to.id);
    fl.sailing = null;
    const hungry = run.hp < hp;
    if (hungry) fl.hungerT = 60;
    if ((run.state as Run["state"]) === "dead") { fl.pause = 60; return null; }
    if (node.kind === "port") { fl.port = openPort(fl); return "bell"; } // the quay, its stalls, the harbour bell
    if (node.kind === "hulk") { fl.hulk = { cursor: 0, t: 0 }; return hungry ? "hunger" : "uiPick"; } // alongside the derelict
    fl.world = boardingWorld(fl, node); // a boarding, the storm's ship or the flagship: aboard her
    return hungry ? "hunger" : null;
  }
  const opts = choices(run);
  const dir = (pressed & (A.down | A.right) ? 1 : 0) - (pressed & (A.up | A.left) ? 1 : 0);
  if (dir) { fl.cursor = (fl.cursor + dir + opts.length) % opts.length; return "uiMove"; }
  if (pressed & (A.light | A.jump)) { fl.sailing = { to: opts[fl.cursor]!, t: 0 }; return "sail"; }
  return null;
}
