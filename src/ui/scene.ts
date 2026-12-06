// A capture scene (scripts/capture-scripts.mjs) played in the sim a step at a time, exactly as the dev hook plays it
// for a capture: the scenario's world (or a voyage: "run:<seed>", "port:<seed>"), then each step on its frame (set,
// give, press, foe). A modifier's test asserts on the scene its GIF shows; its ?sandbox= opens it; and a ware's preview
// on the quay plays it: the four never drift apart.
import { createWorld, step, type World } from "../sim/world.ts";
import { A, type ActionName } from "../sim/actions.ts";
import { SCENARIOS } from "../data/scenarios.ts";
import { startFoeAttack } from "../sim/foe.ts";
import { grantMod } from "../data/modifiers.ts";
import type { SimEvent } from "../sim/types.ts";
import { generateShip, shipCrew } from "../sim/shipgen.ts";
import { startRun, stepFlow, type RunFlow } from "./runflow.ts";
import { openPort } from "./port.ts";

export interface SceneDef { scenario: string; frames: number; steps: readonly (readonly [number, string, ...unknown[]])[] }
export interface Scene { def: SceneDef; f: number; w: World | null; fl: RunFlow | null; queue: number[]; events: (SimEvent & { f: number })[]; skipGive: boolean; without: readonly string[] }

/** A scene set up at its frame 0 (skipGive: its gifts left out; without: these ids (a modifier's, its slot's or its
 * blow's) left out wherever the scene puts them, given or set into a chain: the same scene without it). */
export function startScene(def: SceneDef, skipGive = false, without: readonly string[] = []): Scene {
  const s: Scene = { def, f: 0, w: null, fl: null, queue: [], events: [], skipGive, without };
  if (def.scenario.startsWith("run:") || def.scenario.startsWith("port:")) {
    const fl = startRun(Number(def.scenario.split(":")[1]) || 1);
    if (def.scenario.startsWith("port:")) { fl.run.gold = 9; fl.port = openPort(fl); }
    s.fl = fl;
  } else if (def.scenario.startsWith("ship:")) { // "ship:<type>:<seed>": a generated ship with her crew on their posts
    const [, type, seedStr] = def.scenario.split(":"), seed = Number(seedStr ?? 1), { level } = generateShip(seed, type as never);
    s.w = createWorld(seed, shipCrew(seed, type as never, level.spawns?.length ?? 2).join(","), level);
  } else {
    const sc = def.scenario.startsWith("duel:") ? { seed: 3, playerX: 150, foeX: 330, foeType: def.scenario.slice(5), foeIdle: false } : SCENARIOS[def.scenario]!;
    const w = createWorld(sc.seed, sc.foeType);
    w.player.x = sc.playerX;
    if (sc.foeX !== undefined) w.foes[0]!.x = sc.foeX;
    if (sc.foeIdle) w.foes[0]!.brain.passive = true;
    s.w = w;
  }
  return s;
}

/** One frame of the scene: its steps for that frame, then the sim (and the voyage's flow) one step. */
export function stepScene(s: Scene): void {
  const f = ++s.f, voyage = !!s.fl;
  for (const [at, op, a, b] of s.def.steps as readonly [number, string, unknown, unknown][]) {
    if (at !== f) continue;
    const host = s.fl ?? s.w!;
    if (op === "give" && !s.skipGive && !s.without.includes(a as string)) grantMod(host, a as string);
    if (op === "set") {
      const keys = (a as string).split(".");
      let o = (voyage ? (keys[0] === "flow" ? (keys.shift(), s.fl) : s.fl!.world) : s.w) as unknown as Record<string, unknown> | null;
      if (!o) continue;
      for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>;
      o[keys[keys.length - 1]!] = Array.isArray(b) ? b.map((x) => (s.without.includes(x as string) ? null : x)) : b;
    }
    if (op === "press") { const mask = (a as ActionName[]).reduce((m, x) => m | A[x], 0); for (let i = 0; i < (b as number); i++) s.queue[i] = (s.queue[i] ?? 0) | mask; }
    if (op === "foe" && s.w) { const o = s.w.foes[0]!; o.attack = a as string; o.facing = s.w.player.x >= o.x ? 1 : -1; startFoeAttack(s.w, o, a as string); }
  }
  const held = s.queue.shift() ?? 0;
  if (s.fl) { stepFlow(s.fl, held); if (s.fl.world) { step(s.fl.world, held); for (const e of s.fl.world.events) s.events.push({ ...e, f }); } }
  else { step(s.w!, held); for (const e of s.w!.events) s.events.push({ ...e, f }); }
}
/** The world on screen in the scene (the deck, or on a voyage the ship he is aboard; none on the chart or the quay). */
export const sceneWorld = (s: Scene): World | null => s.fl ? s.fl.world : s.w;
