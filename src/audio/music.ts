// The music: songs (data/music.ts) rendered into looping stereo buffers off the main thread (musicworker.ts), and a
// player that crossfades between places and brings the sea's battle layer in over its song while a ship is fought
// (both loops start together and are the same length, so they stay in step). Mixing: buses for the music, the sound
// effects and the menus under a limiter (Mixer); the music ducks under hitstop and the loud blasts, deeper for the
// heavier, and steps back while a menu is open.
import { HELD, FIGHT_SONG, CAPTAIN_SONG, type Song, type SongId } from "../data/music.ts";

export const SAMPLE_RATE = 44100;
/** The rate songs are rendered at in the game: half the memory, and nothing in them needs more. */
export const SONG_RATE = 22050;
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
 * the loop is seamless). An instrument that swells in holds its note for the eighths written after it ("."), less
 * half its release. `build` makes one ZzFX sound's samples at `rate` (ZZFX.buildSamples, in the worker and in tests). */
export function renderSong(song: Song, build: (...p: number[]) => ArrayLike<number>, rate = SAMPLE_RATE): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  // (a ZzFX filter past a quarter of the rate is unstable: it rings up without bound, so refuse it outright)
  for (const v of song.voices) if (Math.abs(v.inst[20] ?? 0) >= rate / 4) throw new Error(`a filter at ${v.inst[20]} Hz is unstable at ${rate} Hz`);
  const steps = songSteps(song), step = stepSeconds(song), stepLen = Math.round(step * rate), len = steps * stepLen;
  const L = new Float32Array(len), R = new Float32Array(len), cache = new Map<string, ArrayLike<number>>();
  for (const voice of song.voices) {
    const ts = tokens(voice.notes), gl = voice.gain * Math.min(1, 1 - voice.pan), gr = voice.gain * Math.min(1, 1 + voice.pan), held = HELD.includes(voice.inst);
    for (let k = 0; k < steps; k++) {
      const tok = ts[k % ts.length]!;
      if (tok === ".") continue;
      const hz = tok === "x" ? voice.inst[2]! : noteHz(tok);
      if (hz === null) throw new Error(`not a note: ${tok}`);
      let dots = 0;
      while (held && dots < ts.length - 1 && ts[(k + 1 + dots) % ts.length] === ".") dots++;
      const p = [...voice.inst]; p[2] = hz;
      if (held) p[4] = Math.max(p[4]!, (dots + 1) * step - p[3]! - (p[18] ?? 0) - p[5]! * 0.5);
      const key = `${p.join()}`;
      let s = cache.get(key);
      if (!s) { s = build(...p); cache.set(key, s); }
      const at = k * stepLen;
      for (let i = 0; i < s.length; i++) { const j = (at + i) % len, x = s[i]!; L[j] = L[j]! + x * gl; R[j] = R[j]! + x * gr; }
    }
  }
  return [L, R];
}

/** A song as the game plays it: rendered at the full rate (where every instrument's filter is stable and nothing
 * folds back), then halved to SONG_RATE through a smoothing filter (half the memory). */
export function renderForGame(song: Song, build: (...p: number[]) => ArrayLike<number>): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  return renderSong(song, build, SAMPLE_RATE).map((c) => {
    const n = Math.floor(c.length / 2), out = new Float32Array(n);
    // a 1-2-1 average round each kept sample: it takes away what would fold back above the new half-rate (the loop wraps)
    for (let i = 0; i < n; i++) out[i] = 0.25 * c[(2 * i - 1 + c.length) % c.length]! + 0.5 * c[2 * i]! + 0.25 * c[2 * i + 1]!;
    return out;
  }) as [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];
}

/** The master limiter's threshold (dB): above it the mix is held down hard, so it never clips. */
export const LIMIT = { threshold: -6 };
/** The pan of a sound from world x, with the camera's left edge at camX: where it is on screen, held off the far sides. */
export const panFrom = (x: number, camX: number, width = 480) => Math.max(-0.8, Math.min(0.8, (x - camX - width / 2) / (width / 2)));
/** The music bus's level against the sound effects at full: the music sits under the fight. */
export const MUSIC_BASE = 0.4;
/** The music's dip: in (a 3 ms ramp, before the hit's transient has passed) and back (a time constant, seconds). */
export const DUCK = { in: 0.003, release: 0.12 };
/** How deep the music dips (its level × this) for a hitstop of so many frames: a light hit, a heavy one, a parry or a finisher. */
export const duckDepth = (frames: number) => (frames >= 8 ? 0.35 : frames >= 6 ? 0.5 : 0.7);
/** The music and the effects while a menu is open: stepped back, so the menu's own sounds are heard over them. */
export const MENU_DIP = 0.5;

/** The buses: the music, the sound effects, the menus; each with the player's level on it, all under a limiter. */
export class Mixer {
  readonly music: GainNode; readonly sfx: GainNode; readonly ui: GainNode; readonly ctx: AudioContext;
  private musicLevel = MUSIC_BASE; private sfxLevel = 1; private depth = 1; private menuOpen = false;
  /** master: the whole mix's level (ZzFX's own master volume, so the effects keep the loudness they were made at). */
  constructor(ctx: AudioContext, master: number) {
    this.ctx = ctx;
    // the whole mix through a limiter: stacked heavy sounds (a heavy blow, his hurt, an explosion) would clip summed
    const out = ctx.createGain(), limit = ctx.createDynamicsCompressor();
    out.gain.value = master; out.connect(limit); limit.connect(ctx.destination);
    limit.threshold.value = LIMIT.threshold; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.002; limit.release.value = 0.08;
    const bus = () => { const g = ctx.createGain(); g.connect(out); return g; };
    this.music = bus(); this.sfx = bus(); this.ui = bus();
    this.music.gain.value = MUSIC_BASE;
  }
  private musicTarget() { return this.musicLevel * this.depth * (this.menuOpen ? MENU_DIP : 1); }
  /** The player's levels (0..1): music, and sound (the effects and the menus). */
  levels(music: number, sfx: number): void {
    this.musicLevel = MUSIC_BASE * music; this.sfxLevel = sfx; this.ui.gain.value = sfx;
    this.sfx.gain.value = sfx * (this.menuOpen ? MENU_DIP : 1);
    this.music.gain.setTargetAtTime(this.musicTarget(), this.ctx.currentTime, 0.02);
  }
  /** The music dips to `depth` of its level (1: back up): fast in, before the hit's transient is over; gently out. */
  duck(depth: number): void {
    if (depth === this.depth) return;
    const g = this.music.gain, now = this.ctx.currentTime, down = depth < this.depth;
    this.depth = depth;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    if (down) g.linearRampToValueAtTime(this.musicTarget(), now + DUCK.in); else g.setTargetAtTime(this.musicTarget(), now, DUCK.release);
  }
  /** A menu open (the chain at rest, the articles): the music and the effects step back under the menu's own sounds. */
  menu(open: boolean): void {
    if (open === this.menuOpen) return;
    this.menuOpen = open;
    const now = this.ctx.currentTime;
    this.music.gain.setTargetAtTime(this.musicTarget(), now, 0.05); this.sfx.gain.setTargetAtTime(this.sfxLevel * (open ? MENU_DIP : 1), now, 0.05);
  }
}

type Loop = { src: AudioBufferSourceNode; gain: GainNode };
type Rendered = { key: string; left: Float32Array<ArrayBuffer>; right: Float32Array<ArrayBuffer>; rate: number };
/** Plays the place's song, crossfading when the place changes, with the sea's battle layer faded in and out on top.
 * Songs are rendered by a worker as they are first wanted; only the place's own (and its layer) are kept. */
export class Music {
  private buffers = new Map<string, AudioBuffer>();
  // rendered songs on their way into the game: copied in 24 s of sound per frame (all at once was a stutter)
  private arriving: (Rendered & { buf: AudioBuffer | null; at: number })[] = [];
  private copyIn(): void {
    const job = this.arriving[0];
    if (!job) return;
    job.buf ??= this.mixer.ctx.createBuffer(2, job.left.length, job.rate);
    const end = Math.min(job.left.length, job.at + job.rate * 24); // (24 s of sound a frame: a fraction of a millisecond, done in a few frames)
    job.buf.copyToChannel(job.left.subarray(job.at, end), 0, job.at); job.buf.copyToChannel(job.right.subarray(job.at, end), 1, job.at);
    job.at = end;
    if (end === job.left.length) { this.arriving.shift(); this.asked.delete(job.key); if (job.key.split(":")[0] === this.want) this.buffers.set(job.key, job.buf); }
  }
  private asked = new Set<string>();
  private want: SongId | null = null;
  private now: { id: SongId; song: Loop; battle: Loop | null; flag: Loop | null; from: number } | null = null; // (from: when her loop began)
  private up = ""; // which of the song, the fight and the captain's layer is up
  private mixer: Mixer; private worker: Worker | null;
  constructor(mixer: Mixer, worker: Worker | null) {
    this.mixer = mixer; this.worker = worker;
    worker?.addEventListener("message", (e: MessageEvent<Rendered>) => {
      // (still "asked" until it is copied in: else it would be asked for again every frame meanwhile)
      const r = e.data;
      if (r.key === this.want || r.key === `${this.want}:battle` || r.key === `${this.want}:flagship`) this.arriving.push({ ...r, buf: null, at: 0 }); else this.asked.delete(r.key); // (a place left meanwhile: dropped)
    });
    worker?.addEventListener("error", (e) => console.error("the music could not be rendered", e)); // (the game plays on without it)
  }
  private ask(k: string): void { if (!this.buffers.has(k) && !this.asked.has(k)) { this.asked.add(k); this.worker?.postMessage(k); } }
  private has(id: SongId): boolean {
    const keys = [id, ...(battleOf(id) ? [`${id}:battle`] : [])];
    for (const k of keys) this.ask(k);
    return keys.every((k) => this.buffers.has(k));
  }
  private loop(buf: AudioBuffer, level: number, at: number, fadeIn: boolean, offset = 0): Loop {
    const ctx = this.mixer.ctx, gain = ctx.createGain(), src = ctx.createBufferSource();
    gain.gain.value = fadeIn ? 0 : level; if (fadeIn) gain.gain.setTargetAtTime(level, at, 0.15);
    src.buffer = buf; src.loop = true; src.connect(gain); gain.connect(this.mixer.music); src.start(at, offset);
    return { src, gain };
  }
  private fadeOut(l: Loop, t: number) {
    const ctx = this.mixer.ctx;
    l.gain.gain.cancelScheduledValues(ctx.currentTime); l.gain.gain.setTargetAtTime(0, ctx.currentTime, t / 3); l.src.stop(ctx.currentTime + t * 2);
  }

  /** What is playing, for the dev hook and the checks: the context's state, the place wanted, the song playing, what is rendered and what is asked for. */
  state() { return { ctx: this.mixer.ctx.state, want: this.want, playing: this.now?.id ?? null, layer: this.up, rendered: [...this.buffers.keys()], asked: [...this.asked], worker: !!this.worker }; }
  /** Each frame: where he is (null: silence) and whether a ship is being fought. */
  set(id: SongId | null, fighting: boolean, captain = false): void {
    const ctx = this.mixer.ctx;
    if (ctx.state !== "running") return;
    this.copyIn();
    const own = (k: string) => k === id || k === `${id}:battle` || k === `${id}:flagship`;
    if (id !== this.want) {
      this.want = id;
      if (this.now) { this.fadeOut(this.now.song, 1); if (this.now.battle) this.fadeOut(this.now.battle, 1); if (this.now.flag) this.fadeOut(this.now.flag, 1); this.now = null; }
      this.up = "";
      for (const k of [...this.buffers.keys()]) if (!own(k)) this.buffers.delete(k); // (only the place's own are kept)
      for (const j of this.arriving) if (!own(j.key)) this.asked.delete(j.key);
      this.arriving = this.arriving.filter((j) => own(j.key));
    }
    // the song starts as soon as it is in; its layers join when they land, at the song's place in the loop (all are
    // the same length, so they stay in step); a flagship captain's layer is asked for only once one is met
    if (id) { this.has(id); if (captain) this.ask(`${id}:flagship`); }
    if (id && !this.now && this.buffers.has(id)) this.now = { id, song: this.loop(this.buffers.get(id)!, 1, ctx.currentTime + 0.05, true), battle: null, flag: null, from: ctx.currentTime + 0.05 };
    const join = (k: string) => { const b = this.buffers.get(k)!, at = ctx.currentTime + 0.05; this.up = ""; return this.loop(b, 0, at, false, (at - this.now!.from) % b.duration); };
    if (id && this.now && !this.now.battle && this.buffers.has(`${id}:battle`)) this.now.battle = join(`${id}:battle`);
    if (id && this.now && !this.now.flag && this.buffers.has(`${id}:flagship`)) this.now.flag = join(`${id}:flagship`);
    // the levels: a captain in the fight brings his layer in over the song (the battle layer gives way); any other
    // fight, the battle layer; else the song alone
    const state = captain && this.now?.flag ? "captain" : fighting && this.now?.battle ? "fight" : "song";
    if (this.now && state !== this.up) {
      this.up = state;
      const set = (l: Loop | null, v: number, up: boolean) => l?.gain.gain.setTargetAtTime(v, ctx.currentTime, up ? 0.15 : 0.8);
      set(this.now.flag, state === "captain" ? 1 : 0, state === "captain");
      set(this.now.battle, state === "fight" ? 1 : 0, state === "fight");
      set(this.now.song, state === "captain" ? CAPTAIN_SONG : state === "fight" ? FIGHT_SONG : 1, state === "song");
    }
  }
}
const battleOf = (id: SongId) => id === "baltic" || id === "skerries" || id === "strait";
