// Headless duels: npm run bots -- --runs 200 --policy all
// Prints per policy: win rate, median duel length, perfect-parry share of foe swings met with a parry.
import { createWorld, step } from "../src/sim/world.ts";
import { createBot, botInput, type Policy } from "../src/sim/bot.ts";

const args = process.argv.slice(2), flag = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1] ?? d; };
const runs = Number(flag("runs", "200"));
const policies: Policy[] = flag("policy", "all") === "all" ? ["newbie", "skilled", "expert"] : [flag("policy", "skilled") as Policy];
const LIMIT = 60 * 90;
const FOE = flag("foe", "duelist");

export function duel(policy: Policy, seed: number) {
  const w = createWorld(seed, FOE), bot = createBot(policy, seed);
  let parries = 0, blocks = 0, hits = 0, frames = 0, staggers = 0, foeHits = 0, readings = 0;
  for (; frames < LIMIT; frames++) {
    step(w, botInput(bot, w));
    for (const e of w.events) {
      if (e.t === "parry" && e.target === "player") parries++;
      if (e.t === "block" && e.target === "player") blocks++;
      if (e.t === "hit" && e.target === "player") hits++;
      if (e.t === "hit" && e.target === "foe") foeHits++;
      if (e.t === "stagger") staggers++;
      if (e.t === "parry" && e.target === "foe") readings++;
    }
    if (w.phase !== "fight") break;
  }
  return { won: w.phase === "won", frames, parries, blocks, hits, hp: w.player.hp, staggers, foeHits, readings };
}

for (const policy of policies) {
  const res = Array.from({ length: runs }, (_, i) => duel(policy, 1000 + i));
  const wins = res.filter((r) => r.won).length, timeouts = res.filter((r) => r.frames >= LIMIT).length;
  const len = res.map((r) => r.frames).sort((a, b) => a - b)[Math.floor(runs / 2)]!;
  const met = res.reduce((s, r) => s + r.parries + r.blocks + r.hits, 0);
  const perf = res.reduce((s, r) => s + r.parries, 0);
  const won = res.filter((r) => r.won), avg = (k: "parries" | "staggers" | "foeHits" | "readings") => (won.reduce((s, r) => s + r[k], 0) / Math.max(1, won.length)).toFixed(1);
  console.log(`${policy.padEnd(8)} per win: parries ${avg("parries")}, staggers ${avg("staggers")}, hits landed ${avg("foeHits")}, mash-reads ${avg("readings")}`);
  console.log(`${policy.padEnd(8)} win ${(100 * wins / runs).toFixed(0).padStart(3)}%  timeouts ${timeouts}  median ${(len / 60).toFixed(1)}s  perfect parries ${(100 * perf / Math.max(1, met)).toFixed(0)}% of foe swings`);
}
