// Input is a bitmask of held actions, sampled once per sim step. Edges are derived inside the sim.
export const A = {
  left: 1 << 0,
  right: 1 << 1,
  up: 1 << 2,
  down: 1 << 3,
  jump: 1 << 4,
  light: 1 << 5,
  heavy: 1 << 6,
  parry: 1 << 7,
  shoot: 1 << 8,
  hook: 1 << 9,
  pause: 1 << 10, // read outside the sim: opens the chain at rest (the sim never sees it)
} as const;

export type ActionName = keyof typeof A;
export const ACTION_NAMES = Object.keys(A) as ActionName[];
