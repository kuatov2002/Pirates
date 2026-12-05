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

export interface OrderStats { win: number; ttk: number; trips: number; breaks: number; opensFrom: number; firstHit: number; backSwings: number; techs: Record<string, number> }

export function measureOrder(chain: readonly Slot[], foe: string, runs: number): OrderStats {
  let wins = 0, trips = 0, breaks = 0, opens = 0, fromSum = 0, frames = 0, backSwings = 0, firstHits = 0, firstSum = 0;
  const techs: Record<string, number> = {}, first = nextInChain(chain, 0);
  for (let s = 0; s < runs; s++) {
    const w = createWorld(700 + s, foe), b = createBot("skilled", 700 + s, { readsChain: true });
    w.build.chain = [...chain];
    let f = 0;
    for (; f < 60 * 60 && w.phase === "fight"; f++) {
      step(w, botInput(b, w));
      const p = w.player, o = w.foes[0]!;
      for (const e of w.events) {
        if (e.t === "trip") trips++;
        if (e.t === "guardbreak" && e.target === "foe") breaks++; // a raised guard cracked by the chain (not the deathblow's stagger)
        if (e.t === "swing" && e.id === p.id && Math.sign(o.x - p.x) !== p.facing) backSwings++;
        // where the hero opens from: the distance between the fighters as the first blow of a string starts
        if (e.t === "swing" && e.id === p.id && !e.heavy && e.attack === first.tech && p.chainIx === first.next) { opens++; fromSum += Math.abs(o.x - p.x); }
        if (e.t === "hit" && e.target === "foe" && p.state === "attack" && p.attack === first.tech) { firstHits++; firstSum += Math.abs(o.x - p.x); }
        if (e.t === "hit" && e.target === "foe") { const k = p.state === "attack" ? p.attack : p.state === "finisher" ? "finisher" : "shot"; techs[k] = (techs[k] ?? 0) + 1; }
      }
    }
    if (w.phase === "won") { wins++; frames += f; }
  }
  return { win: wins / runs, ttk: frames / Math.max(1, wins) / 60, trips: trips / runs, breaks: breaks / runs, opensFrom: fromSum / Math.max(1, opens), firstHit: firstSum / Math.max(1, firstHits), backSwings, techs };
}

/** Is `b` the loop `a` read from another slot? */
export const isRotation = (a: readonly Slot[], b: readonly Slot[]) => a.length === b.length && a.some((_, k) => a.every((s, i) => s === b[(i + k) % a.length]));

export function gateHolds(a: OrderStats, b: OrderStats): boolean {
  const twice = (x: number, y: number) => Math.max(x, y) >= 2 * Math.max(0.05, Math.min(x, y));
  return a.backSwings === 0 && b.backSwings === 0 && Math.abs(a.opensFrom - b.opensFrom) >= 10 && (twice(a.trips, b.trips) || twice(a.breaks, b.breaks));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), runs = Number(args[args.indexOf("--runs") + 1] ?? 40) || 40;
  const lines: string[] = [], verdicts: string[] = [];
  for (const foe of FOES) {
    const r = { A: measureOrder(ORDERS.A, foe, runs), B: measureOrder(ORDERS.B, foe, runs) };
    for (const k of ["A", "B"] as const) {
      const s = r[k], top = Object.entries(s.techs).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([t, n]) => `${t} ${n}`).join(", ");
      lines.push(`| ${foe} | ${k}: ${ORDERS[k].join(" ")} | ${Math.round(s.win * 100)}% | ${s.ttk.toFixed(1)}s | ${s.trips.toFixed(1)} | ${s.breaks.toFixed(1)} | ${s.opensFrom.toFixed(1)} px | ${s.firstHit.toFixed(1)} px | ${s.backSwings} | ${top} |`);
    }
    verdicts.push(`- ${foe}: opens ${Math.abs(r.A.opensFrom - r.B.opensFrom).toFixed(1)} px apart, trips ${r.A.trips.toFixed(1)} vs ${r.B.trips.toFixed(1)}: ${gateHolds(r.A, r.B) ? "holds" : "fails"}`);
  }
  const md = `# G4 order gate (${runs} skilled-bot fights per row)

The same five pieces in two orders that are not rotations of one loop${isRotation(ORDERS.A, ORDERS.B) ? " (they ARE rotations: the gate fails)" : ""}. The bot fences at the reach of its next blow. Per fight: trips and guard breaks (a raised guard cracked); the mean distance between the fighters when the hero opened a string; the blows that landed most (shot: the pistol, finisher: the deathblow).

| foe | chain | win | time to kill | trips | guard breaks | opens from | first blow lands at | swings facing away | blows that landed |
|---|---|---|---|---|---|---|---|---|---|
${lines.join("\n")}

Bar: no swing facing away from the foe; opening distance at least 10 px apart; trips or guard breaks at least twice as often in one order.
${verdicts.join("\n")}
`;
  mkdirSync("docs/reviews/G4", { recursive: true });
  writeFileSync("docs/reviews/G4/order-gate.md", md);
  console.log(md);
}
