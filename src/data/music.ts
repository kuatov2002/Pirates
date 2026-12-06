// The music, as data: each place has a looping song of 32 bars of 4/4 in eighths (an A section, a B section, A again
// with its tune an octave up, then B), and each sea a battle layer in its own tempo that comes in over its song while
// a ship is fought, following the song's own bass bar by bar. Instruments are ZzFX parameter arrays with no
// randomness (a song renders the same every time). A voice is one token per eighth: a note (D4, F#3, Bb2), "x" for
// a drum at its own pitch, "." to hold the last note on (an instrument that swells in, bowed, blown or squeezed,
// holds for as long as it is written; a struck or plucked one rings out its own way). "|" only separates bars.
//   hub: his own ship at anchor: D mixolydian, slow, a fiddle over a drone; B goes to G and back.
//   port: the quay: G major, an accordion oom-pah under a bright tune; B goes to E minor.
//   baltic: the first sea: D dorian, a steady shanty; B climbs through F and G.
//   skerries: the fog: E phrygian, slow and sparse, a far bell and a low drone; B sinks to A and D.
//   strait: the storm: A minor, fast, a driving bass; B breaks into C and back through E.
export type SongId = "hub" | "port" | "baltic" | "skerries" | "strait";
export interface Voice { inst: readonly number[]; gain: number; pan: number; notes: string }
export interface Song { bpm: number; voices: Voice[] }

// [volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide, pitchJump,
//  pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo, filter (<0 low-pass)]
export const INST = {
  fiddle: [0.5, 0, 0, 0.04, 0.18, 0.22, 2, 1, 0, 0, 0, 0, 0.09, 0, 0, 0, 0, 0.75, 0.06, 0.12, -1900],
  flute: [0.55, 0, 0, 0.06, 0.3, 0.35, 0, 1, 0, 0, 0, 0, 0.11, 0, 0, 0, 0.18, 0.8, 0.05, 0.08],
  accordion: [0.32, 0, 0, 0.015, 0.16, 0.08, 5, 0.42, 0, 0, 0, 0, 0.07, 0, 0, 0, 0, 0.8, 0.04, 0.12, -2400],
  pluck: [0.6, 0, 0, 0.003, 0.04, 0.32, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.55, 0.06],
  bass: [0.8, 0, 0, 0.004, 0.08, 0.3, 1, 1.4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.05, 0, -700],
  drone: [0.38, 0, 0, 0.4, 1.6, 0.9, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0, 0, -520],
  bell: [0.42, 0, 0, 0.001, 0, 1.5, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0.3, 1, 0.05],
  kick: [1, 0, 72, 0.001, 0.03, 0.16, 0, 1.6, -2.6, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
  tom: [0.8, 0, 130, 0.001, 0.02, 0.22, 0, 1.4, -1.2, 0, 0, 0, 0, 0.3, 0, 0, 0, 1, 0],
  snare: [0.5, 0, 260, 0.001, 0.01, 0.11, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.02, 0, 900],
  hat: [0.2, 0, 3000, 0.001, 0, 0.035, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 6000],
  pulse: [0.45, 0, 0, 0.003, 0.02, 0.12, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.03, 0, -600],
} as const;
/** Instruments that swell in (bowed, blown, squeezed): they hold a note for as long as it is written. */
export const HELD: readonly (readonly number[])[] = [INST.fiddle, INST.flute, INST.accordion, INST.drone];

const v = (inst: readonly number[], gain: number, pan: number, notes: string): Voice => ({ inst, gain, pan, notes });
const bars = (s: string) => s.split("|").map((b) => b.trim());
/** The first `n` bars of a part an octave up (A′: the tune lifted for its return). */
const lift = (s: string, n = 4) => bars(s).map((b, i) => (i < n ? b.replace(/([A-G][#b]?)(\d)/g, (_, p: string, o: string) => `${p}${Number(o) + 1}`) : b)).join(" | ");
/** A song's 32 bars: A, B, A′ (its tune lifted), B. */
const form = (a: string, b: string, tune = false) => [a, b, tune ? lift(a) : a, b].join(" | ");

const HUB = {
  tune: ["D4 . . . F#4 . E4 . | D4 . A3 . . . . . | B3 . D4 . E4 . F#4 . | E4 . . . . . . . | F#4 . A4 . G4 . F#4 . | E4 . D4 . C4 . . . | D4 . E4 . F#4 . E4 . | D4 . . . . . . .",
    "G4 . A4 . B4 . D5 . | C5 . B4 . A4 . G4 . | F#4 . G4 . A4 . . . | D4 . . . . . . . | G4 . B4 . D5 . C5 . | B4 . A4 . G4 . E4 . | F#4 . E4 . D4 . C4 . | D4 . . . . . . ."],
  bass: ["D2 . . . A2 . . . | D2 . . . A2 . . . | G2 . . . D2 . . . | A2 . . . E2 . . . | D2 . . . A2 . . . | C2 . . . G2 . . . | G2 . . . A2 . . . | D2 . . . A2 . . .",
    "G2 . . . D2 . . . | C2 . . . G2 . . . | D2 . . . A2 . . . | D2 . . . A2 . . . | G2 . . . D2 . . . | E2 . . . B2 . . . | D2 . . . C2 . . . | D2 . . . A2 . . ."],
  drone: ["D3 . . . . . . . | . . . . . . . . | D3 . . . . . . . | . . . . . . . . | D3 . . . . . . . | C3 . . . . . . . | D3 . . . . . . . | . . . . . . . .",
    "G2 . . . . . . . | . . . . . . . . | D3 . . . . . . . | . . . . . . . . | G2 . . . . . . . | E2 . . . . . . . | D3 . . . . . . . | . . . . . . . ."],
};
const PORT = {
  tune: ["G4 . B4 . D5 . B4 . | C5 . A4 . F#4 . D4 . | G4 . A4 B4 C5 . B4 . | A4 . . . D4 . . . | E4 . G4 . B4 . G4 . | C5 . B4 . A4 . G4 . | F#4 . A4 . D5 . C5 . | B4 . G4 . G4 . . .",
    "E5 . D5 . B4 . G4 . | A4 . B4 . C5 . A4 . | B4 . G4 . E4 . G4 . | F#4 . . . D4 . . . | C5 . E5 . D5 . C5 . | B4 . D5 . C5 . B4 . | A4 . F#4 . G4 . A4 . | G4 . . . . . . ."],
  bass: ["G2 . . . D2 . . . | D2 . . . A2 . . . | G2 . . . D2 . . . | D2 . . . A2 . . . | E2 . . . B2 . . . | C3 . . . G2 . . . | D2 . . . A2 . . . | G2 . . . D2 . . .",
    "E2 . . . B2 . . . | A2 . . . E2 . . . | E2 . . . B2 . . . | D2 . . . A2 . . . | C3 . . . G2 . . . | G2 . . . D2 . . . | D2 . . . A2 . . . | G2 . . . D2 . . ."],
  chords: [". . B3 . . . B3 . | . . A3 . . . A3 . | . . B3 . . . B3 . | . . A3 . . . A3 . | . . G3 . . . G3 . | . . G3 . . . G3 . | . . A3 . . . A3 . | . . B3 . . . B3 .",
    ". . G3 . . . G3 . | . . C4 . . . C4 . | . . G3 . . . G3 . | . . F#3 . . . F#3 . | . . G3 . . . G3 . | . . B3 . . . B3 . | . . A3 . . . A3 . | . . B3 . . . B3 ."],
};
const BALTIC = {
  tune: ["D4 . D4 . F4 . A4 . | G4 . F4 . E4 . C4 . | D4 . F4 . A4 . B4 . | A4 . . . . . . . | C5 . A4 . G4 . F4 . | E4 . G4 . F4 . D4 . | C4 . D4 . E4 . F4 . | D4 . . . . . . .",
    "F4 . A4 . C5 . A4 . | G4 . B4 . D5 . B4 . | A4 . C5 . E5 . C5 . | D5 . . . A4 . . . | F4 . E4 . D4 . F4 . | E4 . D4 . C4 . E4 . | D4 . E4 . F4 . G4 . | A4 . . . . . . ."],
  bass: ["D2 . A2 . D2 . A2 . | C2 . G2 . C2 . G2 . | G2 . D3 . G2 . D3 . | A2 . E2 . A2 . E2 . | F2 . C3 . F2 . C3 . | C2 . G2 . C2 . G2 . | C2 . G2 . C2 . G2 . | D2 . A2 . D2 . A2 .",
    "F2 . C3 . F2 . C3 . | G2 . D3 . G2 . D3 . | A2 . E2 . A2 . E2 . | D2 . A2 . D2 . A2 . | D2 . A2 . D2 . A2 . | C2 . G2 . C2 . G2 . | G2 . D3 . G2 . D3 . | A2 . E2 . A2 . E2 ."],
  bell: ["D5 . . . . . . . | . . . . . . . . | D5 . . . . . . . | . . . . E5 . . . | . . . . . . . . | . . . . . . . . | C5 . . . . . . . | A4 . . . . . . .",
    "F5 . . . . . . . | . . . . . . . . | A4 . . . . . . . | . . . . D5 . . . | . . . . . . . . | . . . . . . . . | G4 . . . . . . . | A4 . . . . . . ."],
};
const SKERRIES = {
  tune: ["E4 . . . . . . . | F4 . . . E4 . . . | G4 . . . F4 . E4 . | D4 . . . . . . . | E4 . . . . . . . | C4 . . . D4 . . . | F4 . . . E4 . . . | . . . . . . . .",
    "B4 . . . . . A4 . | G4 . . . F4 . . . | E4 . . . . . . . | . . . . . . . . | C5 . . . B4 . . . | A4 . . . G4 . F4 . | E4 . . . . . . . | . . . . . . . ."],
  drone: ["E2 . . . . . . . | . . . . . . . . | E2 . . . . . . . | . . . . . . . . | F2 . . . . . . . | . . . . . . . . | E2 . . . . . . . | . . . . . . . .",
    "A2 . . . . . . . | . . . . . . . . | E2 . . . . . . . | . . . . . . . . | D2 . . . . . . . | . . . . . . . . | E2 . . . . . . . | . . . . . . . ."],
  bell: [". . . . B4 . . . | . . . . . . . . | . . . . E5 . . . | . . . . . . . . | . . . . F5 . . . | . . . . . . . . | . . . . B4 . . . | . . . . . . . .",
    ". . . . E5 . . . | . . . . . . . . | . . . . B4 . . . | . . . . . . . . | . . . . D5 . . . | . . . . . . . . | . . . . E5 . . . | . . . . . . . ."],
};
const STRAIT = {
  tune: ["A4 . . . E5 . . . | D5 . C5 . B4 . A4 . | C5 . . . F5 . . . | E5 . D5 . C5 . . . | B4 . . . D5 . . . | C5 . B4 . A4 . G4 . | G#4 . . . B4 . . . | E5 . . . . . . .",
    "C5 . E5 . G5 . E5 . | D5 . F5 . A5 . F5 . | E5 . . . C5 . A4 . | B4 . . . G#4 . . . | A4 . C5 . E5 . C5 . | D5 . C5 . B4 . A4 . | G#4 . B4 . D5 . B4 . | A4 . . . E4 . . ."],
  bass: ["A2 A2 A3 A2 A2 A2 G2 A2 | A2 A2 A3 A2 A2 A2 G2 A2 | F2 F2 F3 F2 F2 F2 E2 F2 | F2 F2 F3 F2 F2 F2 E2 F2 | G2 G2 G3 G2 G2 G2 F2 G2 | G2 G2 G3 G2 G2 G2 F2 G2 | E2 E2 E3 E2 E2 E2 D2 E2 | E2 E2 G#2 E2 B2 E2 G#2 B2",
    "C2 C2 C3 C2 C2 C2 B1 C2 | D2 D2 D3 D2 D2 D2 C2 D2 | A1 A1 A2 A1 A1 A1 G1 A1 | E2 E2 E3 E2 E2 E2 D2 E2 | A1 A1 A2 A1 A1 A1 G1 A1 | D2 D2 D3 D2 D2 D2 C2 D2 | E2 E2 E3 E2 E2 E2 G#2 E2 | A2 A2 A3 A2 A2 A2 G2 A2"],
  drone: ["A2 . . . . . . . | . . . . . . . . | F2 . . . . . . . | . . . . . . . . | G2 . . . . . . . | . . . . . . . . | E2 . . . . . . . | . . . . . . . .",
    "C3 . . . . . . . | D3 . . . . . . . | A2 . . . . . . . | E2 . . . . . . . | A2 . . . . . . . | D3 . . . . . . . | E2 . . . . . . . | A2 . . . . . . ."],
};

export const SONGS: Record<SongId, Song> = {
  hub: { bpm: 84, voices: [v(INST.fiddle, 0.55, 0.15, form(HUB.tune[0]!, HUB.tune[1]!, true)), v(INST.pluck, 0.5, -0.2, form(HUB.bass[0]!, HUB.bass[1]!)), v(INST.drone, 0.36, 0, form(HUB.drone[0]!, HUB.drone[1]!))] },
  port: { bpm: 108, voices: [v(INST.accordion, 0.5, 0.1, form(PORT.tune[0]!, PORT.tune[1]!, true)), v(INST.bass, 0.55, -0.15, form(PORT.bass[0]!, PORT.bass[1]!)), v(INST.accordion, 0.2, -0.3, form(PORT.chords[0]!, PORT.chords[1]!))] },
  baltic: { bpm: 96, voices: [v(INST.fiddle, 0.55, 0.15, form(BALTIC.tune[0]!, BALTIC.tune[1]!, true)), v(INST.bass, 0.6, -0.15, form(BALTIC.bass[0]!, BALTIC.bass[1]!)), v(INST.bell, 0.22, 0.35, form(BALTIC.bell[0]!, BALTIC.bell[1]!))] },
  skerries: { bpm: 72, voices: [v(INST.flute, 0.5, 0.1, form(SKERRIES.tune[0]!, SKERRIES.tune[1]!, true)), v(INST.drone, 0.42, 0, form(SKERRIES.drone[0]!, SKERRIES.drone[1]!)), v(INST.bell, 0.28, 0.45, form(SKERRIES.bell[0]!, SKERRIES.bell[1]!))] },
  strait: { bpm: 120, voices: [v(INST.fiddle, 0.5, 0.15, form(STRAIT.tune[0]!, STRAIT.tune[1]!, true)), v(INST.bass, 0.55, -0.1, form(STRAIT.bass[0]!, STRAIT.bass[1]!)), v(INST.drone, 0.28, 0, form(STRAIT.drone[0]!, STRAIT.drone[1]!))] },
};

/** Which seas have a battle layer, and the voice of each sea's song whose notes it takes its root from. */
export const BATTLE_ROOT: Partial<Record<SongId, number>> = { baltic: 1, skerries: 1, strait: 1 };
// each sea's drums, one bar (eighths), and its last bar's fill, where the loop turns: the shanty's backbeat, the fog's
// slow toms, the storm's driving kit
const KIT: Record<"baltic" | "skerries" | "strait", { kick: string; snare: string; hat: string; tom: string; fill: string; pulse: string }> = {
  baltic: { kick: "x . . . x . . .", snare: ". . x . . . x .", hat: ". x . x . x . x", tom: ". . . . . . . .", fill: ". . x . x . x x", pulse: "R . R . R . R ." },
  skerries: { kick: "x . . . . . . .", snare: ". . . . . . . .", hat: ". . . . . . . .", tom: ". . . . x . . .", fill: ". . . . x . x x", pulse: "R . . . R . . ." },
  strait: { kick: "x . . x x . . .", snare: ". . x . . . x .", hat: "x x x x x x x x", tom: ". . . . . . . .", fill: ". . x x x x x x", pulse: "R R r R R R r R" },
};

/** The battle layer over a sea's song, in its tempo: its drums, and a low pulse on the root of the song's bass (or
 * drone) under each bar, so it never rubs against the harmony; the last bar of each eight turns with a fill. */
/** The sea's song while its battle layer plays: stepped back, so the fight's hits stand clear of the two together. */
export const FIGHT_SONG = 0.7;
export function battleLayer(sea: SongId): Song {
  const kit = KIT[sea as keyof typeof KIT], song = SONGS[sea];
  const root = bars(song.voices[BATTLE_ROOT[sea]!]!.notes), n = root.length;
  let last = "A2";
  const pulse = root.map((b) => { const m = /[A-G][#b]?\d/.exec(b); if (m) last = m[0]; const up = last.replace(/(\d)/, (o) => String(Number(o) + 1)); return kit.pulse.replace(/R/g, last).replace(/r/g, up); });
  const each = (pat: string, fill?: string) => Array.from({ length: n }, (_, i) => (fill && i % 8 === 7 ? fill : pat)).join(" | ");
  return { bpm: song.bpm, voices: [
    v(INST.kick, sea === "strait" ? 0.3 : 0.4, 0, each(kit.kick)), // (the storm's kick falls three times a bar: lighter)
    v(INST.snare, 0.38, 0.1, each(kit.snare, kit.fill)),
    v(INST.hat, sea === "strait" ? 0.2 : 0.3, -0.25, each(kit.hat)),
    v(INST.tom, 0.35, -0.1, each(kit.tom, sea === "skerries" ? kit.fill : undefined)),
    v(INST.pulse, sea === "strait" ? 0.26 : 0.34, -0.05, pulse.join(" | ")), // (the storm's pulse runs every eighth: lighter)
  ] };
}

/** The sea's song while a flagship's captain is in the fight: stepped back further, under his layer. */
export const CAPTAIN_SONG = 0.5;
/** A flagship's captain in the fight: the battle layer with every beat struck (the kick on all four, the snare's fill
 * every fourth bar) and the sea's own tune carried over it an octave up, the peak of the voyage's sound (sakurai #009,
 * #126). Same length and tempo as the song: it joins in step. */
export function flagshipLayer(sea: SongId): Song {
  const base = battleLayer(sea), n = bars(base.voices[0]!.notes).length, tune = SONGS[sea].voices[0]!;
  const each = (pat: string, fill: string) => Array.from({ length: n }, (_, i) => (i % 4 === 3 ? fill : pat)).join(" | ");
  return { bpm: base.bpm, voices: [
    v(INST.kick, sea === "strait" ? 0.26 : 0.32, 0, each("x . x . x . x .", "x . x . x x x x")),
    ...base.voices.slice(1, 4),
    v(INST.snare, 0.32, 0.12, each(". . . . . . . .", ". . x x x x x x")),
    base.voices[4]!,
    v(tune.inst, 0.3, -0.2, lift(tune.notes, n)),
  ] };
}
