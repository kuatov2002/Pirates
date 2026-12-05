// G2 metrics: per enemy type and per bot level, win rate, median time to kill, perfect parries per foe swing met;
// plus mixed groups. Writes docs/reviews/G2/metrics.md. Metrics are a reason to watch a recording, not a verdict.
//   node scripts/enemy-metrics.ts [--runs 100]
import { writeFileSync, mkdirSync } from "node:fs";
import { createWorld, step } from "../src/sim/world.ts";
import { createBot, botInput, type Policy } from "../src/sim/bot.ts";
import { ENEMIES } from "../src/data/enemies.ts";

const args = process.argv.slice(2), runs = Number(args[args.indexOf("--runs") + 1] ?? 100) || 100;
const LIMIT = 60 * 120;
const GROUPS = ["deckhand,musketeer", "cook,merchant-guard,deckhand", "monk-bell,fog-shade,novice-flail", "marine-officer,grenadier,iron-marine"];
const POLICIES: Policy[] = ["newbie", "skilled", "expert"];

function fight(foes: string, policy: Policy, seed: number, tune?: Parameters<typeof createBot>[2]) {
  const w = createWorld(seed, foes), bot = createBot(policy, seed, tune);
  let frames = 0, parries = 0, met = 0;
  for (; frames < LIMIT && w.phase === "fight"; frames++) {
    step(w, botInput(bot, w));
    for (const e of w.events) {
      if (e.t === "parry" && e.target === "player") { parries++; met++; }
      if ((e.t === "block" || e.t === "hit") && e.target === "player") met++;
    }
  }
  return { won: w.phase === "won", frames, parries, met };
}

const rows: string[] = [];
let newbieWins = 0, newbieFights = 0;
const median = (a: number[]) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? 0;
for (const foes of [...Object.keys(ENEMIES).filter((k) => !k.endsWith("-bare")), ...GROUPS]) {
  const cells = POLICIES.map((pol) => {
    const r = Array.from({ length: runs }, (_, i) => fight(foes, pol, 500 + i));
    const wins = r.filter((x) => x.won);
    if (pol === "newbie") { newbieWins += wins.length; newbieFights += r.length; }
    const ttk = median(wins.map((x) => x.frames)) / 60;
    const pp = r.reduce((s, x) => s + x.parries, 0) / Math.max(1, r.reduce((s, x) => s + x.met, 0));
    return `${Math.round((100 * wins.length) / runs)}% / ${wins.length ? ttk.toFixed(1) + "s" : "-"} / ${Math.round(100 * pp)}%`;
  });
  rows.push(`| ${foes} | ${cells.join(" | ")} |`);
}
const newbieRate = (100 * newbieWins) / newbieFights;
// the same newbie with an early-biased sloppy jump (never later than the old exact timing): the gate's margin
let altWins = 0, altFights = 0;
for (const foes of [...Object.keys(ENEMIES).filter((k) => !k.endsWith("-bare")), ...GROUPS]) for (let i = 0; i < runs; i++) { altFights++; if (fight(foes, "newbie", 500 + i, { jumpLead: [6, 24] }).won) altWins++; }
const altRate = (100 * altWins) / altFights;
const md = `# G2 metrics (${runs} fights per cell, bots from src/sim/bot.ts)

Each cell: win rate / median time to kill / perfect parries per foe swing met.

| foes | newbie | skilled | expert |
|---|---|---|---|
${rows.join("\n")}

Newbie (mashes parry, slow reactions) overall win rate: **${newbieRate.toFixed(1)}%** (gate: under 25%).
Same newbie with an early-biased jump (6-24 f before impact): ${altRate.toFixed(1)}% (the gate's margin); mean of the two models: ${((newbieRate + altRate) / 2).toFixed(1)}%.
`;
mkdirSync("docs/reviews/G2", { recursive: true });
writeFileSync("docs/reviews/G2/metrics.md", md);
console.log(md);
process.exit(newbieRate < 25 ? 0 : 1);
