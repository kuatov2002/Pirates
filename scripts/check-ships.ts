// G3 gate: N generated ships (spread over all ship types) are pathable with the hero's real movement: from the bow
// every enemy slot and every entry point can be reached; and the other way round, every enemy slot can reach every
// way aboard with a foe's moves (src/sim/nav.ts): no ship has a spot the crew cannot get to.
// node scripts/check-ships.ts [--count 1000]
import { generateShip } from "../src/sim/shipgen.ts";
import { checkLevel } from "../src/sim/pathcheck.ts";
import { groundBelow } from "../src/sim/body.ts";
import { SHIP_TYPES } from "../src/data/modules.ts";
import { navGraph, surfaceOf, reachableFrom } from "../src/sim/nav.ts";

const args = process.argv.slice(2), count = Number(args[args.indexOf("--count") + 1] ?? 1000) || 1000;
const types = Object.keys(SHIP_TYPES) as (keyof typeof SHIP_TYPES)[];
const t0 = Date.now();
const fails: string[] = [];
for (let i = 0; i < count; i++) {
  const type = types[i % types.length]!, seed = 1000 + i;
  const { level, layout } = generateShip(seed, type);
  const sx = level.playerStart, start = { x: sx, y: groundBelow(level, sx, level.startProbeY ?? 0) };
  const r = checkLevel(level, start, [...layout.foeSlots, ...layout.entries.map((e) => ({ x: e.x, y: e.y }))]);
  if (!r.ok) fails.push(`${type} seed ${seed}: unreachable ${r.unreachable.map((u) => `(${u.x},${u.y})`).join(" ")}`);
  const g = navGraph(level), aboard = [start, ...layout.entries.map((e) => ({ x: e.x, y: e.y }))].map((p) => surfaceOf(level, g, p.x, p.y, true));
  for (const s of layout.foeSlots) {
    const from = surfaceOf(level, g, s.x, s.y, true), reach = from ? reachableFrom(g, from.id) : new Set<number>();
    const cut = aboard.filter((a) => !a || !reach.has(a.id));
    if (cut.length) { fails.push(`${type} seed ${seed}: a foe at (${s.x},${s.y}) cannot get to ${cut.length} way(s) aboard`); break; }
  }
}
console.log(`${count} ships, ${count - fails.length} pathable both ways (hero to every post, every post to the hero), ${((Date.now() - t0) / 1000).toFixed(1)} s`);
if (fails.length) { console.log(fails.slice(0, 12).join("\n")); process.exit(1); }
