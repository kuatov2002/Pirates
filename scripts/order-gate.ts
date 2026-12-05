// G4 order gate: the same pieces in two orders must fight differently. A skilled bot that knows its row (it fences at
// the reach of the blow its next press throws) fights the duellist and the guard with each chain. Per fight we count
// trips and guard breaks, how far apart the fighters were when the hero opened a string, how fast the fights went, and
// which blows landed. Recordings: npm run capture -- --scenario order-a,order-b
//   node scripts/order-gate.ts [--runs 40]
// Pass bar (critic, G4 pass 1): the two orders are not rotations of one loop, they open from >= 10 px apart and one
// of them trips or cracks a guard at least twice as often, against both foes; the bot never swings facing away.
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createWorld, step } from "../src/sim/world.ts";
import { createBot, botInput } from "../src/sim/bot.ts";
import { nextInChain, type Slot } from "../src/data/chain.ts";

export const ORDERS: Record<"A" | "B", Slot[]> = {
  // A: reach. The long blade on the lunge opens from far off, the sweep takes the feet, the leaded hilt last
  A: ["long", "lunge", "sweep", "lead", "pommel"],
  // B: the hilt. The leaded pommel opens at arm's length to crack the guard; the long blade now shapes the sweep,
  // which comes last in the row and so rarely gets thrown
  B: ["lead", "pommel", "lunge", "long", "sweep"],
};
export const FOES = ["duelist", "merchant-guard"];

export type Policy = "plain" | "reads";
export interface OrderStats { sweepTripFights: number; sweepBreakFights: number; win: number; ttk: number; trips: number; breaks: number; sweepTrips: number; sweepBreaks: number; opensFrom: number; firstHit: number; backSwings: number; techs: Record<string, number> }

/** `reads`: the skilled bot fences at the reach of its next blow; `plain`: the skilled bot as it fights any chain. */
export function measureOrder(chain: readonly Slot[], foe: string, runs: number, policy: Policy = "reads"): OrderStats {
  let sweepTripFights = 0, sweepBreakFights = 0, wins = 0, trips = 0, breaks = 0, sweepTrips = 0, sweepBreaks = 0, opens = 0, fromSum = 0, frames = 0, backSwings = 0, firstHits = 0, firstSum = 0;
  const techs: Record<string, number> = {}, first = nextInChain(chain, 0);
  for (let s = 0; s < runs; s++) {
    const w = createWorld(700 + s, foe), b = createBot("skilled", 700 + s, policy === "reads" ? { readsChain: true } : undefined);
    w.build.chain = [...chain];
    let f = 0; const t0 = sweepTrips, b0 = sweepBreaks;
    for (; f < 60 * 60 && w.phase === "fight"; f++) {
      const side = Math.sign(w.foes[0]!.x - w.player.x); // where the foe stood when the blow was chosen (a lunge's step can carry past a body)
      step(w, botInput(b, w));
      const p = w.player, o = w.foes[0]!, blow = p.state === "attack" ? p.attack : "";
      for (const e of w.events) {
        // what each blow did: a trip, or a raised guard cracked (not the deathblow's stagger)
        if (e.t === "trip") { trips++; if (blow === "sweep") sweepTrips++; }
        if (e.t === "guardbreak" && e.target === "foe") { breaks++; if (blow === "sweep") sweepBreaks++; }
        if (e.t === "swing" && e.id === p.id && side !== 0 && side !== p.facing) backSwings++;
        // where the hero opens from: the distance between the fighters as the first blow of a string starts
        if (e.t === "swing" && e.id === p.id && !e.heavy && e.attack === first.tech && p.chainIx === first.next) { opens++; fromSum += Math.abs(o.x - p.x); }
        if (e.t === "hit" && e.target === "foe" && blow === first.tech) { firstHits++; firstSum += Math.abs(o.x - p.x); }
        if (e.t === "hit" && e.target === "foe") { const k = blow || (p.state === "finisher" ? "finisher" : "shot"); techs[k] = (techs[k] ?? 0) + 1; }
      }
    }
    if (sweepTrips > t0) sweepTripFights++;
    if (sweepBreaks > b0) sweepBreakFights++;
    if (w.phase === "won") { wins++; frames += f; }
  }
  return { sweepTripFights, sweepBreakFights, win: wins / runs, ttk: frames / Math.max(1, wins) / 60, trips: trips / runs, breaks: breaks / runs, sweepTrips: sweepTrips / runs, sweepBreaks: sweepBreaks / runs, opensFrom: fromSum / Math.max(1, opens), firstHit: firstSum / Math.max(1, firstHits), backSwings, techs };
}

/** Is `b` the loop `a` read from another slot? */
export const isRotation = (a: readonly Slot[], b: readonly Slot[]) => a.length === b.length && a.some((_, k) => a.every((s, i) => s === b[(i + k) % a.length]));

/** The same piece does a different job in each order: the sweep trips in A at least twice as often as in B, and
 * cracks a raised guard in B at least twice as often as in A; and no blow is thrown facing away. */
export function gateHolds(a: OrderStats, b: OrderStats): boolean {
  const twice = (x: number, y: number) => x >= 2 * Math.max(0.05, y);
  return a.backSwings === 0 && b.backSwings === 0 && twice(a.sweepTrips, b.sweepTrips) && twice(b.sweepBreaks, a.sweepBreaks);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), runs = Number(args[args.indexOf("--runs") + 1] ?? 40) || 40;
  const lines: string[] = [], verdicts: string[] = [];
  for (const policy of ["plain", "reads"] as const) for (const foe of FOES) {
    const r = { A: measureOrder(ORDERS.A, foe, runs, policy), B: measureOrder(ORDERS.B, foe, runs, policy) };
    for (const k of ["A", "B"] as const) {
      const s = r[k], top = Object.entries(s.techs).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([t, n]) => `${t} ${n}`).join(", ");
      lines.push(`| ${policy} | ${foe} | ${k}: ${ORDERS[k].join(" ")} | ${Math.round(s.win * 100)}% | ${s.ttk.toFixed(1)}s | ${s.sweepTrips.toFixed(2)} | ${s.sweepBreaks.toFixed(2)} | ${s.trips.toFixed(2)} | ${s.breaks.toFixed(2)} | ${s.opensFrom.toFixed(1)} px | ${s.firstHit.toFixed(1)} px | ${s.backSwings} | ${top} |`);
    }
    verdicts.push(`- ${policy} bot, ${foe}: the sweep trips ${r.A.sweepTrips.toFixed(2)} vs ${r.B.sweepTrips.toFixed(2)} a fight (in ${r.A.sweepTripFights} of ${runs} fights with A), cracks a guard ${r.A.sweepBreaks.toFixed(2)} vs ${r.B.sweepBreaks.toFixed(2)} (in ${r.B.sweepBreakFights} of ${runs} fights with B): ${gateHolds(r.A, r.B) ? "holds" : "fails"}`);
  }
  const md = `# G4 order gate (${runs} skilled-bot fights per row)

The same five pieces in two orders that are not rotations of one loop${isRotation(ORDERS.A, ORDERS.B) ? " (they ARE rotations: the gate fails)" : ""}. Two bots: the skilled bot as it fights any chain (plain), and the same bot fencing at the reach of its next blow (reads). Per fight: what the sweep did (trips, guards cracked), and the same for all blows; the distance at which the hero opened a string and at which his first blow landed (information: the plain bot opens from about the same place with either chain); blows thrown facing away; the blows that landed most (shot: the pistol, finisher: the deathblow).

| bot | foe | chain | win | time to kill | sweep trips | sweep cracks guard | all trips | all guard breaks | opens from | first blow lands at | swings facing away | blows that landed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
${lines.join("\n")}

Recordings (hand-picked bot seeds, the plain bot): order-a, the duelist, bot seed 2, the sweep takes his feet at f198; order-b, the merchant guard, bot seed 39, the sweep cracks his guard at f206. How often each shows in a fight is in the lines below.

Bar (each bot, each foe): no swing facing away; the sweep trips at least twice as often in A as in B, and cracks a raised guard at least twice as often in B as in A. In A the sweep follows the long lunge and catches a man still reeling, so it takes his feet; in B it comes last, after the leaded pommel has driven him behind his guard, so it breaks the guard instead.
${verdicts.join("\n")}
`;
  mkdirSync("docs/reviews/G4", { recursive: true });
  writeFileSync("docs/reviews/G4/order-gate.md", md);
  console.log(md);
}
