// A blow off the chain in a quiet close duel: the row given, one press of light, the foe's state after it.
import { createWorld, step, type World } from "../../src/sim/world.ts";
import { A } from "../../src/sim/actions.ts";
import type { Slot } from "../../src/data/chain.ts";
import type { SimEvent } from "../../src/sim/types.ts";

export function strike(chain: Slot[], setup: (w: World) => void = () => {}, frames = 50): { w: World; events: SimEvent[]; maxVx: number } {
  const w = createWorld(7, "duelist"), f = w.foes[0]!;
  w.player.x = 200; w.player.facing = 1; f.x = 228; f.brain.passive = true; w.build.chain = chain;
  setup(w);
  const events: SimEvent[] = [];
  let maxVx = 0;
  for (let i = 0; i < frames; i++) { step(w, i === 11 ? A.light : 0); events.push(...w.events); maxVx = Math.max(maxVx, Math.abs(f.vx)); }
  return { w, events, maxVx };
}
