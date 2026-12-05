// Whole voyages played headless by the bot, through the same flow the game runs (chart, legs, boardings, storms,
// ports, flagships, the strongroom pick): npm run run-bot -- --runs 20 --policy skilled [--sturdy]
// Prints per voyage: how it ended, where, how long in real time (one flow step is one 60 Hz frame, as in the game),
// and per sea; then the spread. Any exception is a failure of the voyage and is printed with its seed.
import type { Policy } from "../src/sim/bot.ts";
import { voyage, type Voyage } from "./voyage.ts";

const args = process.argv.slice(2), flag = (k: string, d: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? d : args[i + 1] ?? d; };
const runs = Number(flag("runs", "10")), base = Number(flag("seed", "7000")), policy = flag("policy", "skilled") as Policy;
// --sturdy: the hero's wounds are undone as they come, so every voyage sails all three seas (a check of the flow
// itself: every kind of node, every sea's flagship, the ports and the strongroom; not a measure of difficulty)
const sturdy = args.includes("--sturdy");

const min = (f: number) => (f / 3600).toFixed(1);
const out: Voyage[] = [];
for (let i = 0; i < runs; i++) {
  const v = voyage(base + i, policy, sturdy);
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
