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

export function playScene(id: string, frames?: number): { w: World; events: (SimEvent & { f: number })[] } {
  const cap = CAPTURES[id];
  if (!cap) throw new Error(`no capture ${id}`);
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
