// g8.music-*, g8.mix, g8.gate: the songs are well formed and render the same every time, each a seamless loop of whole
// bars, long enough not to wear (a sea song at least a minute); held notes sound for as long as they are written;
// each sea's battle layer is its song's length and tempo and puts its pulse on the song's own bass, bar by bar; the
// important hits stand clear of the loudest music, measured as heard (50 ms windows, the effects' pan law, battle layer
// in); each place has its song (home on a win, silence on a loss); the music ducks fast and deeper for heavier hits.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SONGS, battleLayer, flagshipLayer, BATTLE_ROOT, INST, FIGHT_SONG, CAPTAIN_SONG, type SongId, type Song } from "../src/data/music.ts";
import { renderSong, renderForGame, noteHz, tokens, songSteps, stepSeconds, SAMPLE_RATE, SONG_RATE, MUSIC_BASE, DUCK, duckDepth, panFrom } from "../src/audio/music.ts";
import { SFX } from "../src/data/sfx.ts";
import { startRun, musicFor, boardingWorld } from "../src/ui/runflow.ts";
import { createHub } from "../src/sim/hub.ts";
import { createWorld } from "../src/sim/world.ts";

(globalThis as Record<string, unknown>).AudioContext = class { sampleRate = 44100; };
const zsrc = readFileSync("node_modules/zzfx/ZzFX.js", "utf8").replace(/export /g, "");
const ZZFX = new Function(`${zsrc}; return ZZFX;`)() as { buildSamples(...p: number[]): number[] };
const build = (...p: number[]) => ZZFX.buildSamples(...p);
const ids = Object.keys(SONGS) as SongId[];
const RENDERED = new Map<string, [Float32Array, Float32Array]>();
/** A song as the game plays it (renderForGame: built at the full rate, halved): every check of the sound is on this. */
const rendered = (key: string, s: Song) => { let r = RENDERED.get(key); if (!r) { r = renderForGame(s, build); RENDERED.set(key, r); } return r; };
/** 50 ms windows of a signal's level (the louder channel's RMS). */
const windows = (ch: ArrayLike<number>[], rate = SAMPLE_RATE) => {
  const n = Math.round(rate * 0.05), out: number[] = [];
  for (let i = 0; i + n <= ch[0]!.length; i += n) out.push(Math.max(...ch.map((c) => { let s = 0; for (let j = i; j < i + n; j++) s += c[j]! * c[j]!; return Math.sqrt(s / n); })));
  return out;
};
const db = (x: number) => 20 * Math.log10(x);

describe("the music", () => {
  it("every voice is whole bars of eighths, of notes, drum hits and rests, and loops evenly under its song", () => {
    for (const id of ids) for (const song of [SONGS[id], ...(BATTLE_ROOT[id] !== undefined ? [battleLayer(id)] : [])]) {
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
  it("each song is long enough not to wear thin: a sea's and home's at least a minute, the quay's at least 40 s", () => {
    for (const id of ids) expect(songSteps(SONGS[id]) * stepSeconds(SONGS[id]), id).toBeGreaterThanOrEqual(id === "port" ? 40 : 60);
  });
  it("every song and battle layer, as the game plays it, is finite and never near clipping", () => {
    for (const id of ids) for (const [key, song] of [[id, SONGS[id]], ...(BATTLE_ROOT[id] !== undefined ? [[`${id}:battle`, battleLayer(id)]] : [])] as [string, Song][]) {
      let peak = 0, bad = 0; for (const c of rendered(key, song)) for (const v of c) { if (!Number.isFinite(v)) bad++; else peak = Math.max(peak, Math.abs(v)); }
      expect(bad, key).toBe(0); expect(peak, key).toBeLessThan(1.2);
    }
  }, 30000); // (it renders every song and layer: heavy beside the rest of the suite)
  it("refuses an instrument whose filter would be unstable at the rate it is built at", () => {
    const hat: Song = { bpm: 96, voices: [{ inst: INST.hat, gain: 1, pan: 0, notes: "x . . . . . . ." }] };
    expect(() => renderSong(hat, build, 22050)).toThrow(/unstable/);
    expect(() => renderSong(hat, build, SAMPLE_RATE)).not.toThrow();
  });
  it("renders the same every time, one loop long", () => {
    const a = renderSong(SONGS.strait, build), b = renderSong(SONGS.strait, build);
    expect(a[0].length).toBe(songSteps(SONGS.strait) * Math.round(stepSeconds(SONGS.strait) * SAMPLE_RATE));
    expect(rendered("strait", SONGS.strait)[0].length).toBe(Math.floor(a[0].length / 2));
    expect(Array.from(a[0].subarray(0, 4000))).toEqual(Array.from(b[0].subarray(0, 4000)));
  });
  it("a held note sounds for as long as it is written (a bowed, blown or squeezed one); a plucked one rings its own way", () => {
    for (const inst of [INST.fiddle, INST.flute, INST.accordion]) {
      const song: Song = { bpm: 84, voices: [{ inst, gain: 1, pan: 0, notes: "E4 . . . . . . . | . . . . . . . ." }] };
      const w = windows(renderSong(song, build)), bar = w.length / 2;
      expect(w[Math.floor(bar * 0.8)]! / w[Math.floor(bar * 0.2)]!).toBeGreaterThan(0.5);
    }
  });
  it("each sea's battle layer is its song's length and tempo, its pulse on the song's own bass under each bar", () => {
    for (const id of ids) if (BATTLE_ROOT[id] !== undefined) {
      const layer = battleLayer(id), song = SONGS[id];
      expect(layer.bpm).toBe(song.bpm);
      expect(songSteps(layer)).toBe(songSteps(song));
      const bass = song.voices[BATTLE_ROOT[id]!]!.notes.split("|"), pulse = layer.voices.at(-1)!.notes.split("|");
      let root = "";
      bass.forEach((b, i) => { root = /[A-G][#b]?\d/.exec(b)?.[0] ?? root; expect(/[A-G][#b]?\d/.exec(pulse[i]!)?.[0], `${id} bar ${i + 1}`).toBe(root); });
    }
  });
  it("the important hits stand clear of the loudest music, as heard: 9 dB over its loudest 5%, battle layer in, before any duck", () => {
    const hits = (["hit", "hitHeavy", "hurt", "block", "parry", "finisher", "guardbreak", "shot"] as const).map((n) => [n, Math.max(...windows([build(...(SFX[n] as unknown as number[]))])) * Math.SQRT1_2] as const); // (the effects' centre pan: -3 dB)
    for (const id of ["baltic", "skerries", "strait"] as const) {
      const song = rendered(id, SONGS[id]), layer = rendered(`${id}:battle`, battleLayer(id));
      const w = windows([0, 1].map((c) => song[c]!.map((v, i) => v * FIGHT_SONG + layer[c]![i]!)), SONG_RATE).sort((a, b) => b - a), loud = w[Math.floor(w.length * 0.05)]! * MUSIC_BASE;
      for (const [n, level] of hits) expect(db(level / loud), `${n} over ${id}`).toBeGreaterThan(9);
    }
  });
  it("a flagship captain in the fight brings his own layer: the sea's tune an octave up over every beat, in step, and the hits still clear", () => {
    const hits = (["hit", "hurt", "block", "parry"] as const).map((n) => [n, Math.max(...windows([build(...(SFX[n] as unknown as number[]))])) * Math.SQRT1_2] as const);
    for (const id of ["baltic", "skerries", "strait"] as const) {
      const layer = flagshipLayer(id);
      expect(layer.bpm).toBe(SONGS[id].bpm); expect(songSteps(layer)).toBe(songSteps(SONGS[id]));
      const song = rendered(id, SONGS[id]), fl = rendered(`${id}:flagship`, layer);
      let bad = 0; for (const c of fl) for (const v of c) if (!Number.isFinite(v)) bad++;
      expect(bad, id).toBe(0);
      const w = windows([0, 1].map((c) => song[c]!.map((v, i) => v * CAPTAIN_SONG + fl[c]![i]!)), SONG_RATE).sort((a, b) => b - a), loud = w[Math.floor(w.length * 0.05)]! * MUSIC_BASE;
      for (const [n, level] of hits) expect(db(level / loud), `${n} over ${id}'s captain`).toBeGreaterThan(9);
    }
    const fl = startRun(3); fl.run.sea = 0; fl.run.at = fl.run.seas[0]!.nodes.findIndex((n) => n.kind === "flagship");
    const w = boardingWorld(fl, fl.run.seas[0]!.nodes[fl.run.at]!); fl.world = w; w.phase = "fight";
    const cap = w.foes.find((f) => f.type === "admiral")!;
    cap.brain.passive = true; expect(musicFor(fl, w)).toEqual(["baltic", true, false]);
    cap.brain.passive = false; expect(musicFor(fl, w)).toEqual(["baltic", true, true]);
  });
  it("each place has its song: home, the quay, each sea (its battle layer while a ship is fought); home on a win, silence on a loss", () => {
    expect(musicFor(null, createHub())).toEqual(["hub", false, false]);
    const fl = startRun(3);
    expect(musicFor(fl, createWorld(1))).toEqual(["baltic", false, false]);
    fl.run.sea = 1; expect(musicFor(fl, createWorld(1))[0]).toBe("skerries");
    fl.run.sea = 2; expect(musicFor(fl, createWorld(1))[0]).toBe("strait");
    fl.world = createWorld(1); fl.world.phase = "fight"; expect(musicFor(fl, fl.world)).toEqual(["strait", true, false]);
    fl.world.phase = "won"; expect(musicFor(fl, fl.world)).toEqual(["strait", false, false]);
    fl.world = null; fl.port = {} as never; expect(musicFor(fl, createWorld(1))).toEqual(["port", false, false]);
    fl.port = null; fl.run.state = "won"; expect(musicFor(fl, createWorld(1))).toEqual(["hub", false, false]);
    fl.run.state = "dead"; expect(musicFor(fl, createWorld(1))).toEqual([null, false, false]);
  });
  it("ducks in 3 ms, before a hit's transient has passed, deeper for a longer hitstop, and under the blasts", () => {
    expect(DUCK.in).toBeLessThanOrEqual(0.003);
    expect(duckDepth(3)).toBeGreaterThan(duckDepth(7)); expect(duckDepth(7)).toBeGreaterThan(duckDepth(10));
    const pres = readFileSync("src/render/presenter.ts", "utf8");
    expect(pres).toMatch(/e\.t === "explosion" \|\| e\.t === "cannon" \|\| e\.t === "yardLand"\)\) this\.duckFor/);
  });
  it("a sound is panned where it is on screen, not where it is on the ship", () => {
    expect(panFrom(500 + 240, 500)).toBe(0); // (the camera far along a wide ship: the middle of the screen is the middle)
    expect(panFrom(500, 500)).toBeLessThan(-0.7); expect(panFrom(980, 500)).toBeGreaterThan(0.7);
  });
});
