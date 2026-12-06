// g8.music-*, g8.mix, g8.gate: the songs are well formed and render the same every time, each a seamless loop of whole
// bars; each sea's battle layer is its song's length and tempo, so the two stay in step; the music sits well under the
// fight (the quietest important hit stands at least 15 dB over the loudest music, battle layer in); each place has its
// song (and the voyage's ends theirs: home on a win, silence on a loss); the music ducks under hitstop.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SONGS, battleLayer, BATTLE_ROOT, type SongId } from "../src/data/music.ts";
import { renderSong, noteHz, tokens, songSteps, stepSeconds, SAMPLE_RATE, MUSIC_BASE, DUCK } from "../src/audio/music.ts";
import { SFX } from "../src/data/sfx.ts";
import { startRun, musicFor } from "../src/ui/runflow.ts";
import { createHub } from "../src/sim/hub.ts";
import { createWorld } from "../src/sim/world.ts";

(globalThis as Record<string, unknown>).AudioContext = class { sampleRate = 44100; };
const zsrc = readFileSync("node_modules/zzfx/ZzFX.js", "utf8").replace(/export /g, "");
const ZZFX = new Function(`${zsrc}; return ZZFX;`)() as { buildSamples(...p: number[]): number[] };
const build = (...p: number[]) => ZZFX.buildSamples(...p);
const ids = Object.keys(SONGS) as SongId[];
const rms = (ch: Float32Array[]) => { let s = 0, n = 0; for (const c of ch) for (const v of c) { s += v * v; n++; } return Math.sqrt(s / n); };
const peak = (ch: ArrayLike<number>[]) => { let p = 0; for (const c of ch) for (let i = 0; i < c.length; i++) p = Math.max(p, Math.abs(c[i]!)); return p; };

describe("the music", () => {
  it("every voice is whole bars of eighths, of notes, drum hits and rests, and loops evenly under its song", () => {
    for (const id of ids) for (const song of [SONGS[id], ...(BATTLE_ROOT[id] ? [battleLayer(id)] : [])]) {
      const steps = songSteps(song);
      expect(steps % 8, id).toBe(0);
      for (const v of song.voices) {
        const ts = tokens(v.notes);
        expect(steps % ts.length, id).toBe(0);
        for (const t of ts) expect(t === "." || t === "x" || noteHz(t) !== null, `${id}: ${t}`).toBe(true);
        expect(v.inst[1], `${id}: no randomness`).toBe(0);
      }
    }
  });
  it("renders the same every time, one loop long", () => {
    for (const id of ids) {
      const a = renderSong(SONGS[id], build), b = renderSong(SONGS[id], build);
      expect(a[0].length).toBe(songSteps(SONGS[id]) * Math.round(stepSeconds(SONGS[id]) * SAMPLE_RATE));
      expect(Array.from(a[0].subarray(0, 4000))).toEqual(Array.from(b[0].subarray(0, 4000)));
    }
  });
  it("each sea's battle layer is its song's length and tempo, so they stay in step", () => {
    for (const id of ids) if (BATTLE_ROOT[id]) {
      expect(battleLayer(id).bpm).toBe(SONGS[id].bpm);
      expect(renderSong(battleLayer(id), build)[0].length).toBe(renderSong(SONGS[id], build)[0].length);
    }
  });
  it("sits well under the fight: the quietest important hit at least 15 dB over the loudest music, and the music never clips", () => {
    const hit = Math.min(...(["hit", "hitHeavy", "parry", "finisher"] as const).map((n) => peak([build(...(SFX[n] as unknown as number[]))])));
    for (const id of ids) {
      const song = renderSong(SONGS[id], build), ch = BATTLE_ROOT[id] ? (() => { const b = renderSong(battleLayer(id), build); return [0, 1].map((c) => song[c]!.map((v, i) => v + b[c]![i]!)); })() : song;
      expect(20 * Math.log10(hit / (rms(ch) * MUSIC_BASE)), id).toBeGreaterThan(15);
      expect(peak(ch) * MUSIC_BASE, id).toBeLessThan(1);
    }
  });
  it("each place has its song: home, the quay, each sea (its battle layer while a ship is fought); home on a win, silence on a loss", () => {
    expect(musicFor(null, createHub())).toEqual(["hub", false]);
    const fl = startRun(3);
    expect(musicFor(fl, createWorld(1))).toEqual(["baltic", false]);
    fl.run.sea = 1; expect(musicFor(fl, createWorld(1))[0]).toBe("skerries");
    fl.run.sea = 2; expect(musicFor(fl, createWorld(1))[0]).toBe("strait");
    fl.world = createWorld(1); fl.world.phase = "fight"; expect(musicFor(fl, fl.world)).toEqual(["strait", true]);
    fl.world.phase = "won"; expect(musicFor(fl, fl.world)).toEqual(["strait", false]);
    fl.world = null; fl.port = {} as never; expect(musicFor(fl, createWorld(1))).toEqual(["port", false]);
    fl.port = null; fl.run.state = "won"; expect(musicFor(fl, createWorld(1))).toEqual(["hub", false]);
    fl.run.state = "dead"; expect(musicFor(fl, createWorld(1))).toEqual([null, false]);
  });
  it("ducks under hitstop, quickly in and gently out", () => {
    expect(DUCK.level).toBeLessThan(0.6);
    expect(DUCK.attack).toBeLessThan(DUCK.release);
    const main = readFileSync("src/main.ts", "utf8");
    expect(main).toMatch(/mixer\.duck\(fighting && g\.world\.player\.freeze > 0\)/);
  });
});
