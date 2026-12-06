// The first minute, measured as a first-time player meets it: the naive bot (novice reactions, sloppy parries, a third of
// the windups missed, unparryable blows not told apart) boards the very first ship of many voyages. Reports how long he
// lives from the moment he is aboard, what struck the blows that cost him his hearts, and how often the killing blow
// was one he could not have parried. A helper for judging, not the judge: the owner's playtest is.
//   node scripts/first-minute.ts [--runs 200] [--policy naive] [--frames 7200] [--col 0] (the column of the first sea: 0 = the first ship)
import { startRun, boardingWorld } from "../src/ui/runflow.ts";
import { step } from "../src/sim/world.ts";
import { createBot, botInput, type Policy } from "../src/sim/bot.ts";
import { enemyType } from "../src/data/enemies.ts";
import { A } from "../src/sim/actions.ts";

const args = process.argv.slice(2), arg = (k: string, d: string) => { const i = args.indexOf(k); return i < 0 ? d : args[i + 1]!; };
const runs = Number(arg("--runs", "200")), policy = arg("--policy", "naive") as Policy, limit = Number(arg("--frames", "7200")), col = Number(arg("--col", "0"));

const lives: number[] = [], causes = new Map<string, number>();
let unread = 0, killed = 0, fights = 0, won = 0; const wonAt: number[] = [];
for (let seed = 1; seed <= runs; seed++) {
  const fl = startRun(seed), node = fl.run.seas[0]!.nodes.find((n) => n.col === col && n.kind === "boarding");
  if (!node) continue;
  const w = boardingWorld(fl, node), bot = createBot(policy, seed);
  fights++;
  let aboard = -1, f = 0, lastHitBy = "";
  for (; f < limit; f++) {
    step(w, w.phase === "board" ? (f % 2 ? 0 : A.light) : botInput(bot, w)); // (the way aboard: the first one offered)
    if (aboard < 0 && w.phase === "fight") aboard = f;
    for (const e of w.events) if (e.t === "hit" && e.target === "player") {
      // the blow: the foe nearest him in the middle of an attack
      const o = w.foes.filter((x) => x.state === "attack").sort((a, b) => Math.abs(a.x - w.player.x) - Math.abs(b.x - w.player.x))[0];
      const d = o ? enemyType(o.type).attacks[o.attack] : undefined;
      lastHitBy = o ? `${o.type}:${o.attack}${d && !d.parryable ? " (unparryable)" : ""}` : "other (a thrown thing, a shot, a fall)";
      causes.set(lastHitBy, (causes.get(lastHitBy) ?? 0) + 1);
    }
    if (w.phase === "dead") { killed++; if (lastHitBy.includes("unparryable")) unread++; break; }
    if (w.phase === "won") { won++; wonAt.push((f - aboard) / 60); break; }
  }
  lives.push(((w.phase === "dead" ? f : limit) - Math.max(0, aboard)) / 60);
}
lives.sort((a, b) => a - b);
const pct = (q: number) => lives[Math.floor(q * (lives.length - 1))]!.toFixed(0);
console.log(`${policy}: ${fights} first boardings; died in ${killed} (${((100 * killed) / fights).toFixed(0)}%); seconds alive aboard: p10 ${pct(0.1)}, median ${pct(0.5)}, p90 ${pct(0.9)} (cap ${limit / 60})`);
console.log(`killing blow unparryable: ${unread} of ${killed}; ship taken in ${won} (${((100 * won) / fights).toFixed(0)}%), median ${wonAt.sort((a, b) => a - b)[wonAt.length >> 1]?.toFixed(0) ?? "-"} s aboard`);
console.log("blows that cost a heart:");
for (const [k, n] of [...causes].sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`  ${String(n).padStart(4)}  ${k}`);
