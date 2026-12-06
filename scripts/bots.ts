// Headless duels: npm run bots -- --runs 200 --policy all
// Prints per policy: win rate, median duel length, perfect-parry share of foe swings met with a parry.
import { createWorld, step } from "../src/sim/world.ts";
import { createBot, botInput, type Policy } from "../src/sim/bot.ts";

const args = process.argv.slice(2), flag = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1] ?? d; };

// --mode draft: whole drafted runs, every bot policy times every pick policy (scripts/draft-sim.ts), the anti-dominance
// reading printed and written to docs/balance/draft.md
if (flag("mode", "duel") === "draft") {
  const { draftRun, readDraft, PICKS } = await import("./draft-sim.ts");
  const { writeFileSync, mkdirSync } = await import("node:fs");
  const runs = Number(flag("runs", "2000")), bots: Policy[] = flag("policy", "all") === "all" ? ["newbie", "skilled", "expert"] : [flag("policy", "skilled") as Policy];
  const out: import("./draft-sim.ts").DraftRun[] = [];
  for (let i = 0; i < runs; i++) out.push(draftRun(20000 + i, bots[i % bots.length]!, PICKS[Math.floor(i / bots.length) % PICKS.length]!));
  const NL = String.fromCharCode(10), rd = readDraft(out), pct = (x: number) => `${(100 * x).toFixed(1)}%`;
  const by = (k: "policy" | "pick") => [...new Set(out.map((x) => x[k]))].map((v) => { const xs = out.filter((x) => x[k] === v); return `${v} ${pct(xs.filter((x) => x.won).length / xs.length)} (ships ${(xs.reduce((a, x) => a + x.ships, 0) / xs.length).toFixed(2)})`; }).join(", ");
  const lines = [
    `# Draft runs: ${runs} (bots ${bots.join("/")}, picks ${PICKS.join("/")})`, "",
    `Won ${pct(rd.winRate)}. By bot: ${by("policy")}. By pick: ${by("pick")}.`, "",
    `Anti-dominance: modifiers in >35% of winning runs while picked in <20%: ${rd.dominant.map((m) => m.id).join(", ") || "none"}; archetypes winning >1.5x the median (${pct(rd.median)}) beyond chance: ${rd.tooStrong.map((a) => `${a.archetype} ${pct(a.winRate)}`).join(", ") || "none"}${rd.above.length > rd.tooStrong.length ? ` (above it on a handful of wins, within chance: ${rd.above.filter((a) => !rd.tooStrong.includes(a)).map((a) => `${a.archetype} ${pct(a.winRate)}, low end ${pct(a.low)}`).join("; ")})` : ""}.`, "",
    "| archetype | runs with 2+ | win rate | low end (90%) |", "|---|---|---|---|", ...rd.archetypes.map((a) => `| ${a.archetype} | ${a.runs} | ${pct(a.winRate)} | ${pct(a.low)} |`), "",
    "| modifier | picked | share of wins | win rate when picked |", "|---|---|---|---|",
    ...[...rd.mods].sort((a, b) => b.winShare - a.winShare).map((m) => `| ${m.id} | ${pct(m.pickRate)} | ${pct(m.winShare)} | ${pct(m.winRate)} |`), "",
  ];
  mkdirSync("docs/balance", { recursive: true });
  writeFileSync("docs/balance/draft.md", lines.join(NL));
  console.log(lines.slice(0, 6).join(NL));
  process.exit(rd.dominant.length || rd.tooStrong.length ? 1 : 0);
}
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
