// The music: songs (data/music.ts) rendered once into looping stereo buffers, and a player that crossfades between
// places and brings the sea's battle layer in over its song while a ship is fought (both loops start together and
// are the same length, so they stay in step). Mixing: the music has its own bus (Mixer) and ducks under hitstop.
import { SONGS, battleLayer, BATTLE_ROOT, type Song, type SongId } from "../data/music.ts";

export const SAMPLE_RATE = 44100;
const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** A note name (D4, F#3, Bb2) as its frequency; null for anything else. */
export function noteHz(n: string): number | null {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(n);
  if (!m) return null;
  const midi = 12 * (Number(m[3]) + 1) + NOTE[m[1]!]! + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * 2 ** ((midi - 69) / 12);
}
/** A voice's tokens, one per eighth ("|" only separates bars for reading). */
export const tokens = (notes: string) => notes.split(/\s+/).filter((t) => t && t !== "|");
/** A song's length in eighths: its longest voice (the shorter ones loop under it). */
export const songSteps = (s: Song) => Math.max(...s.voices.map((v) => tokens(v.notes).length));
export const stepSeconds = (s: Song) => 60 / s.bpm / 2;

/** Render a song into two channels of samples, one loop long; notes ringing past the end wrap round to its start (so
 * the loop is seamless). `build` makes one ZzFX sound's samples (ZZFX.buildSamples in the browser and in tests). */
export function renderSong(song: Song, build: (...p: number[]) => ArrayLike<number>): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  const steps = songSteps(song), stepLen = Math.round(stepSeconds(song) * SAMPLE_RATE), len = steps * stepLen;
  const L = new Float32Array(len), R = new Float32Array(len), cache = new Map<string, ArrayLike<number>>();
  for (const voice of song.voices) {
    const ts = tokens(voice.notes), gl = voice.gain * Math.min(1, 1 - voice.pan), gr = voice.gain * Math.min(1, 1 + voice.pan);
    for (let k = 0; k < steps; k++) {
      const tok = ts[k % ts.length]!;
      if (tok === ".") continue;
      const hz = tok === "x" ? voice.inst[2]! : noteHz(tok);
      if (hz === null) throw new Error(`not a note: ${tok}`);
      const key = `${voice.inst.join()}@${hz}`;
      let s = cache.get(key);
      if (!s) { const p = [...voice.inst]; p[2] = hz; s = build(...p); cache.set(key, s); }
      const at = k * stepLen;
      for (let i = 0; i < s.length; i++) { const j = (at + i) % len, x = s[i]!; L[j] = L[j]! + x * gl; R[j] = R[j]! + x * gr; }
    }
  }
  return [L, R];
}

/** The music bus's level against the sound effects at full: the music sits under the fight. */
export const MUSIC_BASE = 0.45;
/** How far the music dips under hitstop, and how fast it comes back (seconds, as a time constant). */
export const DUCK = { level: 0.4, attack: 0.01, release: 0.12 };

/** The buses: the music, the sound effects, the menus; each with the player's level on it. */
export class Mixer {
  readonly music: GainNode; readonly sfx: GainNode; readonly ui: GainNode;
  private musicLevel = MUSIC_BASE; private ducked = false;
  /** master: the whole mix's level (ZzFX's own master volume, so the effects keep the loudness they were made at). */
  readonly ctx: AudioContext;
  constructor(ctx: AudioContext, master: number) {
    this.ctx = ctx;
    const out = ctx.createGain(); out.gain.value = master; out.connect(ctx.destination);
    const bus = () => { const g = ctx.createGain(); g.connect(out); return g; };
    this.music = bus(); this.sfx = bus(); this.ui = bus();
    this.music.gain.value = MUSIC_BASE;
  }
  /** The player's levels (0..1): music, and sound (the effects and the menus). */
  levels(music: number, sfx: number): void {
    this.musicLevel = MUSIC_BASE * music; this.sfx.gain.value = sfx; this.ui.gain.value = sfx;
    this.music.gain.setTargetAtTime(this.musicLevel * (this.ducked ? DUCK.level : 1), this.ctx.currentTime, 0.02);
  }
  /** Called every frame: under hitstop the music dips so the hit is heard; it comes back once the clash moves on. */
  duck(on: boolean): void {
    if (on === this.ducked) return;
    this.ducked = on;
    this.music.gain.setTargetAtTime(this.musicLevel * (on ? DUCK.level : 1), this.ctx.currentTime, on ? DUCK.attack : DUCK.release);
  }
}

type Loop = { src: AudioBufferSourceNode; gain: GainNode };
/** Plays the place's song, crossfading when the place changes, with the sea's battle layer faded in and out on top. */
export class Music {
  private buffers = new Map<string, AudioBuffer>();
  private now: { id: SongId; song: Loop; battle: Loop | null } | null = null;
  private fighting = false;
  private mixer: Mixer; private build: (...p: number[]) => ArrayLike<number>;
  constructor(mixer: Mixer, build: (...p: number[]) => ArrayLike<number>) { this.mixer = mixer; this.build = build; }

  /** The songs not yet heard, rendered one at a time while nothing else is (so a new sea starts without a hitch). */
  private warming = false;
  private warm(): void {
    if (this.warming) return;
    this.warming = true;
    const unheard = (Object.keys(SONGS) as SongId[]).flatMap((id) => [[id, SONGS[id]], ...(BATTLE_ROOT[id] ? [[`${id}:battle`, battleLayer(id)]] : [])] as [string, Song][]).filter(([k]) => !this.buffers.has(k));
    const next = () => { const job = unheard.shift(); if (!job) return; this.buffer(job[0], job[1]); setTimeout(next, 400); };
    setTimeout(next, 1000);
  }
  private buffer(key: string, song: Song): AudioBuffer {
    let b = this.buffers.get(key);
    if (!b) {
      const [l, r] = renderSong(song, this.build);
      b = this.mixer.ctx.createBuffer(2, l.length, SAMPLE_RATE); b.copyToChannel(l, 0); b.copyToChannel(r, 1);
      this.buffers.set(key, b);
    }
    return b;
  }
  private loop(buf: AudioBuffer, level: number, at: number): Loop {
    const ctx = this.mixer.ctx, gain = ctx.createGain(), src = ctx.createBufferSource();
    gain.gain.value = level; src.buffer = buf; src.loop = true; src.connect(gain); gain.connect(this.mixer.music); src.start(at);
    return { src, gain };
  }
  private fadeOut(l: Loop, t: number) {
    const ctx = this.mixer.ctx;
    l.gain.gain.setTargetAtTime(0, ctx.currentTime, t / 3); l.src.stop(ctx.currentTime + t * 2);
  }

  /** Each frame: where he is (null: silence) and whether a ship is being fought. */
  set(id: SongId | null, fighting: boolean): void {
    const ctx = this.mixer.ctx;
    if (ctx.state !== "running") return;
    if (id !== (this.now?.id ?? null)) {
      if (this.now) { this.fadeOut(this.now.song, 1); if (this.now.battle) this.fadeOut(this.now.battle, 1); }
      this.now = null; this.fighting = false;
      if (id) {
        const at = ctx.currentTime + 0.05, layer = BATTLE_ROOT[id] !== undefined;
        this.now = { id, song: this.loop(this.buffer(id, SONGS[id]), 1, at), battle: layer ? this.loop(this.buffer(`${id}:battle`, battleLayer(id)), 0, at) : null };
        this.warm();
      }
    }
    if (this.now?.battle && fighting !== this.fighting) {
      this.fighting = fighting;
      this.now.battle.gain.gain.setTargetAtTime(fighting ? 1 : 0, ctx.currentTime, fighting ? 0.15 : 0.8);
    }
  }
}
