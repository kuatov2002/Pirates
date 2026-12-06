// Draft runs for balance (g6.bots-2000, g6.anti-dominance): npm run bots -- --mode draft --runs 2000 --policy all
// A run: six picks, each one of three modifiers offered (the pick policy chooses), then four boardings in a row with
// crews of 2, 3, 3, 4 (the voyage's curve), health carried from ship to ship with one heart back between; a run is won
// when all four ships are taken. Only what acts in a fight is drafted (the voyage's charms act on the chart and the
// quay, which this does not play). Deterministic: one seed per run.
import { createWorld, beginBoarding, step } from "../src/sim/world.ts";
import { HEALTH, HEART } from "../src/data/combat.ts";
import { generateShip, shipCrew } from "../src/sim/shipgen.ts";
import { createBot, botInput, type Policy } from "../src/sim/bot.ts";
import { makeRng, next, int } from "../src/sim/rng.ts";
import { A } from "../src/sim/actions.ts";
import { MODS, grantMod } from "../src/data/modifiers.ts";
import { CHAIN } from "../src/data/chain.ts";
import type { ShipType } from "../src/data/modules.ts";

export type Pick = "random" | "archetype" | "rarity";
export const PICKS: Pick[] = ["random", "archetype", "rarity"];
const FIGHT_ARCHETYPES = new Set(["voyage", "map", "port"]);
export const POOL = Object.keys(MODS).filter((id) => !FIGHT_ARCHETYPES.has(MODS[id]!.archetype)).sort();
const RANK = { common: 0, rare: 1, epic: 2 } as const;
const CREWS = [2, 3, 3, 4], SHIPS: ShipType["id"][] = ["merchant", "cog", "merchant", "warship"], CAP = 60 * 120;

export interface DraftRun { seed: number; policy: Policy; pick: Pick; archetype: string; mods: string[]; won: boolean; ships: number }

export function draftRun(seed: number, policy: Policy, pick: Pick): DraftRun {
  const r = makeRng(seed ^ 0x51ed), archetypes = [...new Set(POOL.map((id) => MODS[id]!.archetype))].sort();
  const favourite = archetypes[int(r, 0, archetypes.length - 1)]!;
  const held = { build: { chain: [...CHAIN.start], trophies: [], tattoos: [], charged: [true, true] } as ReturnType<typeof createWorld>["build"], mods: [] as ReturnType<typeof createWorld>["mods"] };
  const taken: string[] = [];
  for (let k = 0; k < 6; k++) {
    const offer: string[] = [];
    while (offer.length < 3) { const id = POOL[int(r, 0, POOL.length - 1)]!; if (!offer.includes(id) && !taken.includes(id)) offer.push(id); }
    const choice = pick === "archetype" ? offer.find((id) => MODS[id]!.archetype === favourite) ?? offer[0]!
      : pick === "rarity" ? [...offer].sort((a, b) => RANK[MODS[b]!.rarity] - RANK[MODS[a]!.rarity])[0]!
      : offer[int(r, 0, 2)]!;
    taken.push(choice); grantMod(held, choice);
  }
  let hp = HEALTH.player, ships = 0;
  for (let i = 0; i < 4; i++) {
    const s = seed * 7 + i, type = SHIPS[i]!, { level } = generateShip(s, type);
    const w = createWorld(s, shipCrew(s, type, level.spawns?.length ?? 2).slice(0, CREWS[i]).join(","), level);
    w.endless = false; w.build = structuredClone(held.build); w.mods = held.mods.map((m) => ({ ...m })); w.player.hp = hp;
    beginBoarding(w);
    const bot = createBot(policy, s);
    for (let t = 0; t < CAP && (w.phase === "fight" || w.phase === "board"); t++) step(w, w.phase === "board" ? (t % 2 ? 0 : A.light) : botInput(bot, w));
    if (w.phase !== "won") break;
    ships++; hp = Math.min(HEALTH.player, w.player.hp + HEART);
    if (next(r) < 0) break; // (keeps the draw order fixed if a later rule adds draws between ships)
  }
  return { seed, policy, pick, archetype: favourite, mods: taken, won: ships === 4, ships };
}

/** The low end of the Wilson interval (90%, one side 5%) of a rate of k in n. */
export function wilsonLow(k: number, n: number, z = 1.645): number {
  if (!n) return 0;
  const p = k / n, d = 1 + (z * z) / n;
  return Math.max(0, (p + (z * z) / (2 * n) - z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d);
}

/** The anti-dominance reading (CLAUDE.md): per modifier, how often it is picked and how often it is in a winning run;
 * per archetype (the modifiers' own), the win rate of runs holding two or more of its pieces. */
export function readDraft(runs: DraftRun[]) {
  const wins = runs.filter((x) => x.won);
  const mods = POOL.map((id) => {
    const picked = runs.filter((x) => x.mods.includes(id)).length, won = wins.filter((x) => x.mods.includes(id)).length;
    return { id, pickRate: picked / runs.length, winShare: wins.length ? won / wins.length : 0, winRate: picked ? won / picked : 0 };
  });
  const archetypes = [...new Set(POOL.map((id) => MODS[id]!.archetype))].sort().map((a) => {
    const hold = runs.filter((x) => x.mods.filter((id) => MODS[id]!.archetype === a).length >= 2);
    const won = hold.filter((x) => x.won).length;
    return { archetype: a, runs: hold.length, winRate: hold.length ? won / hold.length : 0, low: wilsonLow(won, hold.length) };
  }).filter((a) => a.runs >= 20);
  const rates = archetypes.map((a) => a.winRate).sort((a, b) => a - b), median = rates.length ? rates[rates.length >> 1]! : 0;
  const dominant = mods.filter((m) => m.winShare > 0.35 && m.pickRate < 0.2);
  // above 1.5x the median, and still above it at the low end of the 90% interval: with wins near 1% of runs, an
  // archetype of 80 runs crosses 1.5x the median on its second win, which is the dice, not the build (D091)
  const above = archetypes.filter((a) => median > 0 && a.winRate > 1.5 * median);
  const tooStrong = above.filter((a) => a.low > 1.5 * median);
  return { mods, archetypes, median, dominant, above, tooStrong, winRate: wins.length / runs.length };
}
