// Plays a capture scene (scripts/capture-scripts.mjs) in the sim exactly as the dev hook plays it for a capture: the
// scenario's world, then each step on its frame (set, give, press, foe). A modifier's test asserts on the scene its
// GIF shows and its ?sandbox= opens, so the three never drift apart.
import { createWorld, step, type World } from "../../src/sim/world.ts";
import { A, type ActionName } from "../../src/sim/actions.ts";
import { SCENARIOS } from "../../src/data/scenarios.ts";
import { startFoeAttack } from "../../src/sim/foe.ts";
import { grantMod } from "../../src/data/modifiers.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";
import type { SimEvent } from "../../src/sim/types.ts";
import { generateShip, shipCrew } from "../../src/sim/shipgen.ts";
import { startRun, stepFlow, type RunFlow } from "../../src/ui/runflow.ts";
import { openPort } from "../../src/ui/port.ts";

export function playScene(id: string, frames?: number): { w: World; events: (SimEvent & { f: number })[]; fl?: RunFlow } {
  const cap = CAPTURES[id];
  if (!cap) throw new Error(`no capture ${id}`);
  if (cap.scenario.startsWith("run:") || cap.scenario.startsWith("port:")) return playVoyage(cap, frames);
  let w: World;
  if (cap.scenario.startsWith("ship:")) { // "ship:<type>:<seed>": a generated ship with her crew on their posts, as the dev hook loads it
    const [, type, seedStr] = cap.scenario.split(":"), seed = Number(seedStr ?? 1), { level } = generateShip(seed, type as never);
    w = createWorld(seed, shipCrew(seed, type as never, level.spawns?.length ?? 2).join(","), level);
  } else {
    const sc = cap.scenario.startsWith("duel:") ? { seed: 3, playerX: 150, foeX: 330, foeType: cap.scenario.slice(5), foeIdle: false } : SCENARIOS[cap.scenario]!;
    w = createWorld(sc.seed, sc.foeType);
    w.player.x = sc.playerX;
    if (sc.foeX !== undefined) w.foes[0]!.x = sc.foeX;
    if (sc.foeIdle) w.foes[0]!.brain.passive = true;
  }
  const queue: number[] = [], events: (SimEvent & { f: number })[] = [];
  for (let f = 1; f <= (frames ?? cap.frames); f++) {
    for (const [at, op, a, b] of cap.steps as [number, string, unknown, unknown][]) {
      if (at !== f) continue;
      if (op === "give") grantMod(w, a as string);
      if (op === "set") { const keys = (a as string).split("."); let o = w as unknown as Record<string, unknown>; for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>; o[keys[keys.length - 1]!] = Array.isArray(b) ? [...b] : b; }
      if (op === "press") { const mask = (a as ActionName[]).reduce((m, x) => m | A[x], 0); for (let i = 0; i < (b as number); i++) queue[i] = (queue[i] ?? 0) | mask; }
      if (op === "foe") { const o = w.foes[0]!; o.attack = a as string; o.facing = w.player.x >= o.x ? 1 : -1; startFoeAttack(w, o, a as string); }
    }
    step(w, queue.shift() ?? 0);
    for (const e of w.events) events.push({ ...e, f });
  }
  return { w, events };
}

/** A voyage scene ("run:<seed>", "port:<seed>"), as the dev hook loads it: the flow stepped as the game steps it, the
 * deck too when he is aboard; "flow.<path>" sets the voyage's state. */
function playVoyage(cap: { scenario: string; frames: number; steps: [number, string, ...unknown[]][] }, frames?: number): { w: World; events: (SimEvent & { f: number })[]; fl: RunFlow } {
  const seed = Number(cap.scenario.split(":")[1]) || 1, fl = startRun(seed);
  if (cap.scenario.startsWith("port:")) { fl.run.gold = 9; fl.port = openPort(fl); }
  const queue: number[] = [], events: (SimEvent & { f: number })[] = [];
  for (let f = 1; f <= (frames ?? cap.frames); f++) {
    for (const [at, op, a, b] of cap.steps as [number, string, unknown, unknown][]) {
      if (at !== f) continue;
      if (op === "give") grantMod(fl, a as string);
      if (op === "set") { const keys = (a as string).split("."); let o = (keys[0] === "flow" ? (keys.shift(), fl) : fl.world) as unknown as Record<string, unknown>; for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>; o[keys[keys.length - 1]!] = Array.isArray(b) ? [...b] : b; }
      if (op === "press") { const mask = (a as ActionName[]).reduce((m, x) => m | A[x], 0); for (let i = 0; i < (b as number); i++) queue[i] = (queue[i] ?? 0) | mask; }
    }
    const held = queue.shift() ?? 0;
    stepFlow(fl, held);
    if (fl.world) { step(fl.world, held); for (const e of fl.world.events) events.push({ ...e, f }); }
  }
  return { w: fl.world ?? createWorld(1), events, fl };
}
