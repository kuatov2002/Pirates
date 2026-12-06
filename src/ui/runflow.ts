// The run as the player lives it: the chart (choose the next leg, sail), then the node: a boarding (choose a way
// aboard, fight the crew, take the ship's stores), a storm, the port, or the sea's flagship; then back to the chart.
// Pure control over the run and the world; drawing is in src/render/chart.ts.
import { A } from "../sim/actions.ts";
import { createWorld, beginBoarding, type World } from "../sim/world.ts";
import { generateShip, shipCrew } from "../sim/shipgen.ts";
import { startStorm } from "../sim/storm.ts";
import { rigFlagship } from "../sim/boss.ts";
import { BOSS } from "../data/combat.ts";
import { openReward, stepReward, type Reward } from "./reward.ts";
import { openPort, stepPort, type Port } from "./port.ts";
import { RUN } from "../data/seas.ts";
import type { TrophyId } from "../data/trophies.ts";
import { CHAIN } from "../data/chain.ts";
import { createRun, choices, sail, leaveNode, type Run, type SeaNode } from "../sim/run.ts";
import { int } from "../sim/rng.ts";

export interface RunFlow {
  run: Run;
  build: World["build"]; mods: World["mods"]; // the hero's build travels with him between ships
  cursor: number; // which of the chart's choices is picked
  sailing: { to: SeaNode; t: number } | null; // the leg being sailed on the chart
  world: World | null; // the ship being fought on
  pause: number; // frames left on a beat (a won ship, a port's rest, the death of the run)
  lastHeld: number;
  gained: number; gainedT: number; // stores just come aboard, and how long they still show as new
  hungerT: number; // a leg just paid in health: the hearts flash
  port: Port | null; // on the quay
  goldGained: number;
  reward: Reward | null; // a flagship taken: one of three things from her strongroom to choose before the next chart
  locked: ReadonlySet<string>; // what the ship's log has not yet opened (ship types, charms, blows)
  deeds: string[]; // deeds done on this voyage, for the log
  keepsake: TrophyId | null; // the last captain's blow taken on this voyage (the log keeps it as an heirloom)
}
export type FlowSound = "uiMove" | "uiPick" | "sail" | "loot" | "restart" | "hunger" | "buy" | "refuse" | "bell" | "ink" | "home";
export const NEW_STORES_FRAMES = 70;

export const SAIL_FRAMES = 70; // a leg on the chart: long enough to see where the boat goes and the wind on it
export const AFTER_WIN = 90; // the beat between the last foe falling and the stores coming aboard

export function startRun(seed: number, locked: ReadonlySet<string> = new Set()): RunFlow {
  return { locked, deeds: [], keepsake: null, run: createRun(seed, locked), build: { chain: [...CHAIN.start], trophies: [], tattoos: [], charged: [true, true] }, mods: [], cursor: 0, sailing: null, world: null, pause: 0, lastHeld: 0, gained: 0, gainedT: 0, hungerT: 0, port: null, goldGained: 0, reward: null };
}

const deed = (fl: RunFlow, id: string) => { if (!fl.deeds.includes(id)) fl.deeds.push(id); };

/** The Baltic flagship: a warship's hull with a Hansa crew, two men at the mortar, the admiral on the quarterdeck. */
export function balticFlagship(seed: number): World {
  const { level } = generateShip(seed % 100000, "warship");
  const crew = ["deckhand", "deckhand", ...shipCrew(seed, "merchant", BOSS.crew), "admiral*"];
  const w = createWorld(seed, crew.join(","), level);
  w.endless = false;
  rigFlagship(w);
  return w;
}

/** The crew of a ship: drawn from her type's pool, one per post; the flagship's last post is the captain. */
export function boardingWorld(fl: RunFlow, node: SeaNode): World {
  // the Baltic flagship is her own fight: mortar, heel, admiral
  if (node.kind === "flagship" && fl.run.sea === 0) {
    const w = balticFlagship(node.seed);
    w.build = fl.build; w.mods = fl.mods; w.player.hp = fl.run.hp;
    beginBoarding(w);
    return w;
  }
  const type = node.kind === "flagship" ? (fl.run.sea === 2 ? "warship" : fl.run.sea === 1 ? "cog" : "merchant") : node.ship ?? "merchant";
  const { level } = generateShip(node.seed % 100000, type);
  const posts = level.spawns?.length ?? 2, men = node.kind === "flagship" ? posts : Math.min(posts, RUN.crewBase[fl.run.sea]! + Math.floor(node.col / RUN.crewEvery));
  const crew = shipCrew(node.seed, type, posts).slice(0, men).join(",") + (node.kind === "flagship" ? "*" : "");
  const w = createWorld(node.seed, crew, level);
  w.endless = false;
  w.build = fl.build; w.mods = fl.mods;
  w.player.hp = fl.run.hp;
  w.wind = fl.run.wind; // the voyage's wind blows across her deck too («По ветру»)
  if (node.kind === "storm") startStorm(w); // the storm node: the same boarding, in a gale
  beginBoarding(w);
  return w;
}

/** One frame of the run outside a fight: the chart, a sail, the beat after a node. Returns a sound to play, if any. */
export function stepFlow(fl: RunFlow, held: number): FlowSound | null {
  const pressed = held & ~fl.lastHeld;
  fl.lastHeld = held;
  const run = fl.run;
  if (fl.gainedT > 0) fl.gainedT--;
  if (fl.hungerT > 0) fl.hungerT--;
  if (run.state === "dead" || run.state === "won") {
    if (fl.pause > 0) { fl.pause--; return null; }
    if (pressed & (A.light | A.jump)) return "home"; // back aboard his own ship
    return null;
  }
  if (fl.reward) return stepReward(fl, fl.reward, pressed);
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
    if (w.phase === "dead") { run.hp = 0; run.state = "dead"; fl.world = null; fl.pause = 60; return null; }
    if (w.phase === "won") {
      if (w.phaseT < AFTER_WIN) return null;
      // the stores of the taken ship come aboard; the hero sails on with the wounds he took
      run.hp = w.player.hp;
      const node = run.seas[run.sea]!.nodes[run.at]!;
      deed(fl, "first-ship");
      if (node.kind === "storm") deed(fl, "storm");
      if (node.kind === "flagship" && run.sea === 0) deed(fl, "flagship");
      const loot = int(run.rng, RUN.lootProvisions[0], RUN.lootProvisions[1]), coins = int(run.rng, RUN.lootGold[0], RUN.lootGold[1]) * (node.kind === "flagship" ? 2 : 1) + w.purse; // and the coins he gathered from her chest
      fl.world = null;
      fl.build.offer = null; // a trophy left on offer stays with the ship: not choosing is the way to decline it
      leaveNode(run, { provisions: loot, gold: coins });
      if (run.sea >= 1) deed(fl, "deep");
      if (node.kind === "flagship" && run.state === "chart") fl.reward = openReward(fl);
      fl.cursor = 0; fl.gained = loot; fl.goldGained = coins; fl.gainedT = NEW_STORES_FRAMES;
      return "loot";
    }
    return null; // the fight runs in the world's own step
  }
  if (fl.sailing) {
    if (++fl.sailing.t < SAIL_FRAMES) return null;
    const hp = run.hp, node = sail(run, fl.sailing.to.id);
    fl.sailing = null;
    const hungry = run.hp < hp;
    if (hungry) fl.hungerT = 60;
    if ((run.state as Run["state"]) === "dead") { fl.pause = 60; return null; }
    if (node.kind === "port") { fl.port = openPort(fl); return "bell"; } // the quay, its stalls, the harbour bell
    fl.world = boardingWorld(fl, node); // a boarding, the storm's ship or the flagship: aboard her
    return hungry ? "hunger" : null;
  }
  const opts = choices(run);
  const dir = (pressed & (A.down | A.right) ? 1 : 0) - (pressed & (A.up | A.left) ? 1 : 0);
  if (dir) { fl.cursor = (fl.cursor + dir + opts.length) % opts.length; return "uiMove"; }
  if (pressed & (A.light | A.jump)) { fl.sailing = { to: opts[fl.cursor]!, t: 0 }; return "sail"; }
  return null;
}
