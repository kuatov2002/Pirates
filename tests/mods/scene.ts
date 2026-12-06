// Plays a capture scene (scripts/capture-scripts.mjs) in the sim exactly as the dev hook plays it for a capture
// (src/ui/scene.ts, which the ware previews on the quay play too). A modifier's test asserts on the scene its GIF shows
// and its ?sandbox= opens, so they never drift apart.
import { createWorld, type World } from "../../src/sim/world.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";
import type { SimEvent } from "../../src/sim/types.ts";
import type { RunFlow } from "../../src/ui/runflow.ts";
import { startScene, stepScene, type SceneDef } from "../../src/ui/scene.ts";

export function playScene(id: string, frames?: number, skipGive = false): { w: World; events: (SimEvent & { f: number })[]; fl?: RunFlow } {
  const cap = CAPTURES[id] as SceneDef | undefined;
  if (!cap) throw new Error(`no capture ${id}`);
  const s = startScene(cap, skipGive);
  for (let f = 1; f <= (frames ?? cap.frames); f++) stepScene(s);
  return s.fl ? { w: s.fl.world ?? createWorld(1), events: s.events, fl: s.fl } : { w: s.w!, events: s.events };
}
