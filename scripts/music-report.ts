// Renders every song and battle layer in Node, as the game plays them (renderForGame), and measures it: length, peak (before the music bus), and how far the
// quietest important hit stands over the loudest music as heard (50 ms windows, the effects' centre pan, the song
// stepped back under its battle layer). With --wav <dir>, writes each song, and each sea's song with its battle layer
// in, as a WAV at the music bus's level, for listening.
//   node scripts/music-report.ts [--wav dir]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { SONGS, battleLayer, flagshipLayer, BATTLE_ROOT, FIGHT_SONG, CAPTAIN_SONG, type SongId } from "../src/data/music.ts";
import { renderForGame, SONG_RATE, MUSIC_BASE } from "../src/audio/music.ts";
import { SFX } from "../src/data/sfx.ts";

(globalThis as Record<string, unknown>).AudioContext = class { sampleRate = 44100; };
const src = readFileSync("node_modules/zzfx/ZzFX.js", "utf8").replace(/export /g, "");
const ZZFX = new Function(`${src}; return ZZFX;`)() as { buildSamples(...p: number[]): number[] };
const build = (...p: number[]) => ZZFX.buildSamples(...p);
const db = (x: number) => 20 * Math.log10(x);
const windows = (ch: ArrayLike<number>[], rate = 44100) => { const n = Math.round(rate * 0.05), out: number[] = []; for (let i = 0; i + n <= ch[0]!.length; i += n) out.push(Math.max(...ch.map((c) => { let s = 0; for (let j = i; j < i + n; j++) s += c[j]! * c[j]!; return Math.sqrt(s / n); }))); return out; };
const args = process.argv.slice(2), wavDir = args.includes("--wav") ? args[args.indexOf("--wav") + 1] : null;
if (wavDir) mkdirSync(wavDir, { recursive: true });
function wav(name: string, ch: Float32Array[]) {
  const n = ch[0]!.length, pcm = Buffer.alloc(44 + n * 4);
  pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + n * 4, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(2, 22); pcm.writeUInt32LE(SONG_RATE, 24); pcm.writeUInt32LE(SONG_RATE * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34);
  pcm.write("data", 36); pcm.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(ch[c]![i]! * MUSIC_BASE * 32767))), 44 + i * 4 + c * 2);
  writeFileSync(`${wavDir}/${name}.wav`, pcm);
}

const hits = (["hit", "hitHeavy", "hurt", "block", "parry", "finisher", "guardbreak", "shot"] as const).map((n) => [n, Math.max(...windows([build(...(SFX[n] as unknown as number[]))])) * Math.SQRT1_2] as const);
for (const id of Object.keys(SONGS) as SongId[]) {
  const t0 = performance.now(), song = renderForGame(SONGS[id], build), ms = performance.now() - t0;
  let peak = 0; for (const c of song) for (const v of c) peak = Math.max(peak, Math.abs(v));
  let ch: Float32Array[] = song, line = `${id.padEnd(9)} ${(song[0].length / SONG_RATE).toFixed(1)} s  peak ${peak.toFixed(2)}  render ${ms.toFixed(0)} ms`;
  if (wavDir) wav(id, song);
  if (BATTLE_ROOT[id] !== undefined) { const b = renderForGame(battleLayer(id), build); ch = [0, 1].map((c) => song[c]!.map((v, i) => v * FIGHT_SONG + b[c]![i]!)); if (wavDir) wav(`${id}-battle`, ch); line += "  | with its battle layer:"; }
  if (BATTLE_ROOT[id] !== undefined && wavDir) { const f = renderForGame(flagshipLayer(id), build); wav(`${id}-captain`, [0, 1].map((c) => song[c]!.map((v, i) => v * CAPTAIN_SONG + f[c]![i]!))); } // (a flagship's captain in the fight)
  const w = windows(ch, SONG_RATE).sort((a, b) => b - a), loud = w[Math.floor(w.length * 0.05)]! * MUSIC_BASE;
  const worst = hits.map(([n, h]) => [n, db(h / loud)] as const).sort((a, b) => a[1] - b[1])[0]!;
  console.log(`${line} quietest hit (${worst[0]}) ${worst[1].toFixed(1)} dB over the music's loudest 5%`);
}
if (wavDir) console.log(`WAVs in ${wavDir}`);
