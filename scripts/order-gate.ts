// G4 order gate: the same pieces in two orders must fight differently. A skilled bot fights the duellist and the
// guard with each chain; we count what the blows did (trips, guard breaks, staggers), how far apart the fighters were
// when the hero's blows landed, and how fast the fights went. Recordings: npm run capture -- --scenario order-a,order-b
//   node scripts/order-gate.ts [--runs 40]
import { writeFileSync, mkdirSync } from "node:fs";
import { createWorld, step } from "../src/sim/world.ts";
import { createBot, botInput } from "../src/sim/bot.ts";
import type { Slot } from "../src/data/chain.ts";

const args = process.argv.slice(2), runs = Number(args[args.indexOf("--runs") + 1] ?? 40) || 40;
export const ORDERS: Record<string, Slot[]> = {
  // A: take the feet first, then reach after the fallen man, then the hilt to keep him open
  A: ["sweep", "lunge", "pommel", "keen"],
  // B: the same pieces, hilt first to crack the guard, the keen edge on the sweep at the end
  B: ["pommel", "keen", "sweep", "lunge"],
};

function run(chain: Slot[], foe: string) {
  let wins = 0, trips = 0, breaks = 0, hits = 0, dist = 0, frames = 0, techs: Record<string, number> = {};
  for (let s = 0; s < runs; s++) {
    const w = createWorld(700 + s, foe), b = createBot("skilled", 700 + s);
    w.build.chain = [...chain];
    let f = 0;
    for (; f < 60 * 60 && w.phase === "fight"; f++) {
      step(w, botInput(b, w));
      for (const e of w.events) {
        if (e.t === "trip") trips++;
        if (e.t === "guardbreak" && e.target === "foe") breaks++;
        if (e.t === "hit" && e.target === "foe") { hits++; dist += Math.abs(w.foes[0]!.x - w.player.x); techs[w.player.attack] = (techs[w.player.attack] ?? 0) + 1; }
      }
    }
    if (w.phase === "won") { wins++; frames += f; }
  }
  return { win: wins / runs, ttk: frames / Math.max(1, wins) / 60, trips: trips / runs, breaks: breaks / runs, hitDist: dist / Math.max(1, hits), techs };
}

const lines: string[] = [];
for (const foe of ["duelist", "merchant-guard"]) for (const [k, chain] of Object.entries(ORDERS)) {
  const r = run(chain, foe);
  const top = Object.entries(r.techs).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, n]) => `${t} ${n}`).join(", ");
  lines.push(`| ${foe} | ${k}: ${chain.join(" ")} | ${Math.round(r.win * 100)}% | ${r.ttk.toFixed(1)}s | ${r.trips.toFixed(1)} | ${r.breaks.toFixed(1)} | ${r.hitDist.toFixed(1)} px | ${top} |`);
}
const md = `# G4 order gate (${runs} skilled-bot fights per row)

The same pieces in two orders. Per fight: trips, guard breaks; mean distance at which the hero's blows landed; the blows that landed most.

| foe | chain | win | time to kill | trips | guard breaks | hit distance | blows that landed |
|---|---|---|---|---|---|---|---|
${lines.join("\n")}
`;
mkdirSync("docs/reviews/G4", { recursive: true });
writeFileSync("docs/reviews/G4/order-gate.md", md);
console.log(md);
