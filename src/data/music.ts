// The music, as data: each place has a short looping song (8 bars of 4/4 in eighths), and each sea a battle layer in its
// own key and tempo that comes in over its song while a ship is fought. Instruments are ZzFX parameter arrays with
// no randomness (a song renders the same every time); a voice is one token per eighth: a note (D4, F#3, Bb2), "x" for
// a drum at its own pitch, "." to let the last ring on. Bars are separated by "|" for reading; it means nothing.
//   hub: his own ship at anchor: D mixolydian, slow, a fiddle over a drone, no drums.
//   port: the quay: G major, a lively accordion oom-pah under a bright tune.
//   baltic: the first sea: D dorian, a steady shanty.
//   skerries: the fog: E phrygian, slow and sparse, a far bell and a low drone.
//   strait: the storm: A minor, fast, a driving bass.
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
  snare: [0.5, 0, 260, 0.001, 0.01, 0.11, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.8, 0.02, 0, 900],
  hat: [0.2, 0, 3000, 0.001, 0, 0.035, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 6000],
  pulse: [0.45, 0, 0, 0.003, 0.02, 0.12, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 0.03, 0, -600],
} as const;

const v = (inst: readonly number[], gain: number, pan: number, notes: string): Voice => ({ inst, gain, pan, notes });

export const SONGS: Record<SongId, Song> = {
  hub: { bpm: 84, voices: [
    v(INST.fiddle, 0.55, 0.15, "D4 . . . F#4 . E4 . | D4 . A3 . . . . . | B3 . D4 . E4 . F#4 . | E4 . . . . . . . | F#4 . A4 . G4 . F#4 . | E4 . D4 . C4 . . . | D4 . E4 . F#4 . E4 . | D4 . . . . . . ."),
    v(INST.pluck, 0.5, -0.2, "D2 . . . A2 . . . | D2 . . . A2 . . . | G2 . . . D2 . . . | A2 . . . E2 . . . | D2 . . . A2 . . . | C2 . . . G2 . . . | G2 . . . A2 . . . | D2 . . . A2 . . ."),
    v(INST.drone, 0.4, 0, "D3 . . . . . . . | . . . . . . . . | D3 . . . . . . . | . . . . . . . . | D3 . . . . . . . | C3 . . . . . . . | D3 . . . . . . . | . . . . . . . ."),
  ] },
  port: { bpm: 108, voices: [
    v(INST.accordion, 0.5, 0.1, "G4 . B4 . D5 . B4 . | C5 . A4 . F#4 . D4 . | G4 . A4 B4 C5 . B4 . | A4 . . . D4 . . . | E4 . G4 . B4 . G4 . | C5 . B4 . A4 . G4 . | F#4 . A4 . D5 . C5 . | B4 . G4 . G4 . . ."),
    v(INST.bass, 0.55, -0.15, "G2 . . . D2 . . . | D2 . . . A2 . . . | G2 . . . D2 . . . | D2 . . . A2 . . . | E2 . . . B2 . . . | C3 . . . G2 . . . | D2 . . . A2 . . . | G2 . . . D2 . . ."),
    v(INST.accordion, 0.22, -0.3, ". . B3 . . . B3 . | . . A3 . . . A3 . | . . B3 . . . B3 . | . . A3 . . . A3 . | . . G3 . . . G3 . | . . G3 . . . G3 . | . . A3 . . . A3 . | . . B3 . . . B3 ."),
  ] },
  baltic: { bpm: 96, voices: [
    v(INST.fiddle, 0.55, 0.15, "D4 . D4 . F4 . A4 . | G4 . F4 . E4 . C4 . | D4 . F4 . A4 . B4 . | A4 . . . . . . . | C5 . A4 . G4 . F4 . | E4 . G4 . F4 . D4 . | C4 . D4 . E4 . F4 . | D4 . . . . . . ."),
    v(INST.bass, 0.6, -0.15, "D2 . A2 . D2 . A2 . | C2 . G2 . C2 . G2 . | G2 . D3 . G2 . D3 . | A2 . E2 . A2 . E2 . | F2 . C3 . F2 . C3 . | C2 . G2 . C2 . G2 . | C2 . G2 . C2 . G2 . | D2 . A2 . D2 . A2 ."),
    v(INST.bell, 0.22, 0.35, "D5 . . . . . . . | . . . . . . . . | D5 . . . . . . . | . . . . E5 . . . | . . . . . . . . | . . . . . . . . | C5 . . . . . . . | A4 . . . . . . ."),
  ] },
  skerries: { bpm: 72, voices: [
    v(INST.flute, 0.5, 0.1, "E4 . . . . . . . | F4 . . . E4 . . . | G4 . . . F4 . E4 . | D4 . . . . . . . | E4 . . . . . . . | C4 . . . D4 . . . | F4 . . . E4 . . . | . . . . . . . ."),
    v(INST.drone, 0.5, 0, "E2 . . . . . . . | . . . . . . . . | E2 . . . . . . . | . . . . . . . . | F2 . . . . . . . | . . . . . . . . | E2 . . . . . . . | . . . . . . . ."),
    v(INST.bell, 0.28, 0.45, ". . . . B4 . . . | . . . . . . . . | . . . . E5 . . . | . . . . . . . . | . . . . F5 . . . | . . . . . . . . | . . . . B4 . . . | . . . . . . . ."),
  ] },
  strait: { bpm: 120, voices: [
    v(INST.fiddle, 0.5, 0.15, "A4 . . . E5 . . . | D5 . C5 . B4 . A4 . | C5 . . . F5 . . . | E5 . D5 . C5 . . . | B4 . . . D5 . . . | C5 . B4 . A4 . G4 . | G#4 . . . B4 . . . | E5 . . . . . . ."),
    v(INST.bass, 0.55, -0.1, "A2 A2 A3 A2 A2 A2 G2 A2 | A2 A2 A3 A2 A2 A2 G2 A2 | F2 F2 F3 F2 F2 F2 E2 F2 | F2 F2 F3 F2 F2 F2 E2 F2 | G2 G2 G3 G2 G2 G2 F2 G2 | G2 G2 G3 G2 G2 G2 F2 G2 | E2 E2 E3 E2 E2 E2 D2 E2 | E2 E2 G#2 E2 B2 E2 G#2 B2"),
    v(INST.drone, 0.3, 0, "A2 . . . . . . . | . . . . . . . . | F2 . . . . . . . | . . . . . . . . | G2 . . . . . . . | . . . . . . . . | E2 . . . . . . . | . . . . . . . ."),
  ] },
};

/** The battle layer over a sea's song, in its tempo and on its root: drums, and a low pulse driving the root. */
export const BATTLE_ROOT: Partial<Record<SongId, string>> = { baltic: "D", skerries: "E", strait: "A" };
export function battleLayer(sea: SongId): Song {
  const root = BATTLE_ROOT[sea]!, bar = (s: string) => Array(8).fill(s).join(" | ");
  return { bpm: SONGS[sea].bpm, voices: [
    v(INST.kick, 0.7, 0, bar("x . . . x . . .")),
    v(INST.snare, 0.45, 0.1, bar(". . x . . . x .")),
    v(INST.hat, 0.35, -0.25, bar("x x x x x x x x")),
    v(INST.pulse, 0.4, -0.05, bar(`${root}2 . ${root}2 ${root}2 . ${root}2 ${root}3 ${root}2`)),
  ] };
}
