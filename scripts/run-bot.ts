// Whole voyages played headless by the bot, through the same flow the game runs (chart, legs, boardings, storms,
// ports, flagships, the strongroom pick): npm run run-bot -- --runs 20 --policy skilled [--sturdy]
// Prints per voyage: how it ended, where, how long in real time (one flow step is one 60 Hz frame, as in the game),
// and per sea; then the spread. Any exception is a failure of the voyage and is printed with its seed.
import { startRun, stepFlow, type RunFlow } from "../src/ui/runflow.ts";
import { step } from "../src/sim/world.ts";
import { createBot, botInput, type Policy } from "../src/sim/bot.ts";
import { A } from "../src/sim/actions.ts";
import { usable, price, PLANK } from "../src/ui/port.ts";

const args = process.argv.slice(2), flag = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1] ?? d; };
const runs = Number(flag("runs", "10")), base = Number(flag("seed", "7000")), policy = flag("policy", "skilled") as Policy;
// --sturdy: the hero's wounds are undone as they come, so every voyage sails all three seas (a check of the flow
// itself: every kind of node, every sea's flagship, the ports and the strongroom; not a measure of difficulty)
const sturdy = args.includes("--sturdy");
const CAP = 60 * 60 * 120; // two hours of frames: a voyage longer than that is stuck

/** Off the deck: a press on every other frame (the flow acts on presses), aimed by a plain shopper's sense. */
function menuInput(fl: RunFlow, t: number, tried: Set<number>): number {
  if (t % 2) return 0;
  if (fl.reward) return A.light; // the first thing in the strongroom
  const p = fl.port;
  if (p) {
    if (p.inking !== null) return fl.build.tattoos.includes(p.inking) ? A.right : A.light;
    // buy what he can use and afford, left to right, each tried once; then the gangplank
    const want = p.wares.findIndex((w, i) => w && !tried.has(i) && usable(fl, w) && fl.run.gold >= price(w));
    const to = want < 0 ? PLANK(p) : want;
    if (p.cursor !== to) return p.cursor < to ? A.right : A.left;
    if (want >= 0) tried.add(want);
    return A.light;
  }
  return A.light; // on the chart: the first course offered; after the voyage, home
}

interface Voyage { seed: number; end: string; frames: number; seaFrames: number[]; nodes: number; fights: number; error?: string }

function voyage(seed: number): Voyage {
  const fl = startRun(seed), bot = createBot(policy, seed), seaFrames = [0, 0, 0];
  let t = 0, nodes = 0, fights = 0, wasWorld = false, tried = new Set<number>(), port = fl.port;
  try {
    for (; t < CAP; t++) {
      const w = fl.world;
      const held = w && w.phase !== "board" ? botInput(bot, w) : w ? (t % 2 ? 0 : A.light) : menuInput(fl, t, tried); // (aboard by the first way offered)
      const s = stepFlow(fl, held);
      if (fl.world) { if (!wasWorld) fights++; step(fl.world, held); if (sturdy) { fl.world.player.hp = Math.max(fl.world.player.hp, 4); fl.run.hp = Math.max(fl.run.hp, 4); } }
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
  const end = t >= CAP ? `stuck in ${stuckIn}, ${where}` : r.state === "won" ? "won" : `dead ${where}`;
  return { seed, end, frames: t, seaFrames, nodes, fights };
}

const min = (f: number) => (f / 3600).toFixed(1);
const out: Voyage[] = [];
for (let i = 0; i < runs; i++) {
  const v = voyage(base + i);
  out.push(v);
  console.log(`seed ${v.seed}: ${v.end}, ${min(v.frames)} min (seas ${v.seaFrames.map(min).join(" / ")}), ${v.fights} fights${v.error ? `\n${v.error}` : ""}`);
}
const won = out.filter((v) => v.end === "won"), errors = out.filter((v) => v.end === "error" || v.end.startsWith("stuck"));
const med = (xs: number[]) => xs.length ? xs.sort((a, b) => a - b)[xs.length >> 1]! : 0;
console.log(`${policy}: ${runs} voyages, won ${won.length}, errors or stuck ${errors.length}; median length ${min(med(out.map((v) => v.frames)))} min, of won voyages ${min(med(won.map((v) => v.frames)))} min`);
const deaths = new Map<string, number>();
for (const v of out) if (v.end.startsWith("dead")) deaths.set(v.end, (deaths.get(v.end) ?? 0) + 1);
console.log(`deaths: ${[...deaths].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} x${n}`).join(", ") || "none"}`);
if (errors.length) process.exitCode = 1;
