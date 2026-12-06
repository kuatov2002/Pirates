// Renders every song and battle layer in Node and measures it: length, peak (before the music bus), RMS, and the
// loudness of the music at its bus level against the peaks of the important hits (the hits must stand well clear).
//   node scripts/music-report.ts
import { readFileSync } from "node:fs";
import { SONGS, battleLayer, BATTLE_ROOT, type SongId } from "../src/data/music.ts";
import { renderSong, SAMPLE_RATE, MUSIC_BASE } from "../src/audio/music.ts";
import { SFX } from "../src/data/sfx.ts";

(globalThis as Record<string, unknown>).AudioContext = class { sampleRate = 44100; };
const src = readFileSync("node_modules/zzfx/ZzFX.js", "utf8").replace(/export /g, "");
const ZZFX = new Function(`${src}; return ZZFX;`)() as { buildSamples(...p: number[]): number[] };
const build = (...p: number[]) => ZZFX.buildSamples(...p);
const db = (x: number) => 20 * Math.log10(x);
const stats = (ch: Float32Array[]) => { let peak = 0, sum = 0, n = 0; for (const c of ch) for (const v of c) { peak = Math.max(peak, Math.abs(v)); sum += v * v; n++; } return { peak, rms: Math.sqrt(sum / n) }; };

let hitPeak = Infinity;
for (const name of ["hit", "hitHeavy", "parry", "finisher"] as const) { const s = build(...(SFX[name] as unknown as number[])); let p = 0; for (const v of s) p = Math.max(p, Math.abs(v)); hitPeak = Math.min(hitPeak, p); }
console.log(`quietest important hit peak ${hitPeak.toFixed(2)} (${db(hitPeak).toFixed(1)} dB)`);
for (const id of Object.keys(SONGS) as SongId[]) {
  const t0 = performance.now(), song = renderSong(SONGS[id], build), ms = performance.now() - t0, a = stats(song);
  let line = `${id.padEnd(9)} ${(song[0].length / SAMPLE_RATE).toFixed(1)} s  peak ${a.peak.toFixed(2)}  rms ${db(a.rms).toFixed(1)} dB  render ${ms.toFixed(0)} ms`;
  if (BATTLE_ROOT[id]) {
    const b = renderSong(battleLayer(id), build), mix = [0, 1].map((c) => song[c]!.map((v, i) => v + b[c]![i]!)), m = stats(mix);
    line += `  | with battle: peak ${m.peak.toFixed(2)} rms ${db(m.rms).toFixed(1)} dB; hits over the music ${(db(hitPeak) - db(m.rms * MUSIC_BASE)).toFixed(1)} dB`;
  } else line += `  | hits over the music ${(db(hitPeak) - db(a.rms * MUSIC_BASE)).toFixed(1)} dB`;
  console.log(line);
}
