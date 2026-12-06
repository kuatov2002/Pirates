// One whole voyage played by the bot through the game's own flow (scripts/run-bot.ts plays them at scale; the voyage
// test plays a few). The chart, the quay and the strongroom are answered by a plain shopper's sense.
import { startRun, stepFlow, type RunFlow } from "../src/ui/runflow.ts";
import { HEALTH } from "../src/data/combat.ts";
import { step } from "../src/sim/world.ts";
import { createBot, botInput, type Policy } from "../src/sim/bot.ts";
import { A } from "../src/sim/actions.ts";
import { usable, price, PLANK } from "../src/ui/port.ts";

export const CAP = 60 * 60 * 120; // two hours of frames: a voyage longer than that is stuck

/** Off the deck: a press on every other frame (the flow acts on presses), aimed by a plain shopper's sense. */
export function menuInput(fl: RunFlow, t: number, tried: Set<number>): number {
  if (t % 2) return 0;
  if (fl.reward) return A.light; // the first thing in the strongroom
  const p = fl.port;
  if (p) {
    if (p.inking !== null) return fl.build.tattoos.includes(p.inking) ? A.right : A.light;
    // buy what he can use and afford, left to right, each tried once; then the gangplank
    const want = p.wares.findIndex((w, i) => w && !tried.has(i) && usable(fl, w) && fl.run.gold >= price(w, fl));
    const to = want < 0 ? PLANK(p) : want;
    if (p.cursor !== to) return p.cursor < to ? A.right : A.left;
    if (want >= 0) tried.add(want);
    return A.light;
  }
  return A.light; // on the chart: the first course offered; after the voyage, home
}

export interface Voyage { seed: number; end: string; frames: number; seaFrames: number[]; nodes: number; fights: number; error?: string }

/** sturdy: the hero's wounds are undone as they come, so the voyage sails all three seas (a check of the flow). */
export function voyage(seed: number, policy: Policy, sturdy = false, cap = CAP): Voyage {
  const fl = startRun(seed), bot = createBot(policy, seed), seaFrames = [0, 0, 0];
  let t = 0, nodes = 0, fights = 0, wasWorld = false, tried = new Set<number>(), port = fl.port;
  try {
    for (; t < cap; t++) {
      const w = fl.world;
      const held = w && w.phase !== "board" ? botInput(bot, w) : w ? (t % 2 ? 0 : A.light) : menuInput(fl, t, tried); // (aboard by the first way offered)
      const s = stepFlow(fl, held);
      if (fl.world) { if (!wasWorld) fights++; step(fl.world, held); if (sturdy) { fl.world.player.hp = Math.max(fl.world.player.hp, HEALTH.player); fl.run.hp = Math.max(fl.run.hp, HEALTH.player); } }
      if (fl.port !== port) { port = fl.port; tried = new Set(); }
      wasWorld = !!fl.world;
      seaFrames[Math.min(2, fl.run.sea)]!++;
      if (s === "sail") nodes++;
      if (s === "home") break;
    }
  } catch (e) {
    return { seed, end: "error", frames: t, seaFrames, nodes, fights, error: (e as Error).stack };
  }
  const r = fl.run, at = r.at >= 0 ? r.seas[r.sea]!.nodes[r.at]! : null;
  const where = `sea ${r.sea + 1} ${at ? `${at.kind} col ${at.col}` : "at sea"}`;
  const stuckIn = fl.reward ? "the strongroom" : fl.port ? `port (cursor ${fl.port.cursor}, inking ${fl.port.inking})` : fl.world ? `a fight (${fl.world.phase}, ${fl.world.foes.filter((f) => f.state !== "dead").map((f) => `${f.type} ${f.state} (${f.x.toFixed(0)},${f.y.toFixed(0)})`).join(", ")}; hero ${fl.world.player.state} (${fl.world.player.x.toFixed(0)},${fl.world.player.y.toFixed(0)}))` : fl.sailing ? "a leg" : "the chart";
  const end = t >= cap ? `stuck in ${stuckIn}, ${where}` : r.state === "won" ? "won" : `dead ${where}`;
  return { seed, end, frames: t, seaFrames, nodes, fights };
}

