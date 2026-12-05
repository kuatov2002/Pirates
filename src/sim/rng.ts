// Single seeded PRNG for the whole sim (mulberry32). State lives in the world so snapshots replay exactly.
export interface Rng { s: number }

export function makeRng(seed: number): Rng {
  return { s: seed >>> 0 };
}

export function next(r: Rng): number {
  r.s = (r.s + 0x6d2b79f5) >>> 0;
  let t = r.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function range(r: Rng, lo: number, hi: number): number {
  return lo + (hi - lo) * next(r);
}

export function int(r: Rng, lo: number, hiInclusive: number): number {
  return lo + Math.floor(next(r) * (hiInclusive - lo + 1));
}
