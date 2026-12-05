// Renders every ZzFX sound in Node and measures it: peak (clipping above 1.0 at the bank's gain), time to peak
// (attack), length, and for hit sounds how much of the energy lands inside the hitstop. Writes WAVs for listening.
//   node scripts/sfx-report.ts [--wav dir] [--out file]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { SFX } from "../src/data/sfx.ts";

// ZzFX builds samples with plain math; give it a stub AudioContext so the module loads outside a browser.
(globalThis as Record<string, unknown>).AudioContext = class { sampleRate = 44100; };
// ZzFX varies each render with Math.random; a fixed sequence makes the measurement repeatable
let seed = 12345;
Math.random = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
const src = readFileSync("node_modules/zzfx/ZzFX.js", "utf8").replace(/export /g, "");
const ZZFX = new Function(`${src}; return ZZFX;`)() as { volume: number; buildSamples(...p: number[]): number[] };
const args = process.argv.slice(2), arg = (k: string) => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1] ?? null; };
const HITSTOP: Record<string, number> = { hit: 4, hitHeavy: 8, hurt: 7, block: 4, parry: 9, finisher: 14, guardbreak: 6, shot: 5 };
const SR = 44100, master = ZZFX.volume;
const rows: string[] = [], bad: string[] = [];
const wavDir = arg("--wav");
if (wavDir) mkdirSync(wavDir, { recursive: true });
for (const [name, params] of Object.entries(SFX)) {
  const s = ZZFX.buildSamples(...(params as readonly number[] as number[]));
  let peak = 0, peakAt = 0, energy = 0;
  s.forEach((v, i) => { const a = Math.abs(v) * master; if (a > peak) { peak = a; peakAt = i; } energy += v * v; });
  const stop = HITSTOP[name];
  let inStop = 0;
  if (stop) for (let i = 0; i < Math.min(s.length, Math.round((stop / 60) * SR)); i++) inStop += s[i]! * s[i]!;
  const attackMs = (peakAt / SR) * 1000, lenMs = (s.length / SR) * 1000;
  if (peak > 1) bad.push(`${name} clips (peak ${peak.toFixed(2)})`);
  if (stop && attackMs > 25) bad.push(`${name} attack ${attackMs.toFixed(0)} ms is soft for a hit`);
  rows.push(`| ${name} | ${peak.toFixed(2)} | ${attackMs.toFixed(0)} | ${lenMs.toFixed(0)} | ${stop ? `${((100 * inStop) / energy).toFixed(0)}% in ${stop} f` : "-"} |`);
  if (wavDir) {
    const pcm = Buffer.alloc(44 + s.length * 2);
    pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + s.length * 2, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20);
    pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34);
    pcm.write("data", 36); pcm.writeUInt32LE(s.length * 2, 40);
    s.forEach((v, i) => pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * master * 32767))), 44 + i * 2));
    writeFileSync(`${wavDir}/${name}.wav`, pcm);
  }
}
const md = `# SFX measurements (rendered in Node, not heard)\n\nMaster volume ${master}. Peak above 1.00 clips. Attack = time to peak.\n\n| sound | peak | attack ms | length ms | energy inside hitstop |\n|---|---|---|---|---|\n${rows.join("\n")}\n\n${bad.length ? "Problems:\n" + bad.map((b) => `- ${b}`).join("\n") : "No clipping; every hit sound peaks within 25 ms."}\n`;
const out = arg("--out");
if (out) writeFileSync(out, md);
console.log(md);
process.exit(bad.length ? 1 : 0);
