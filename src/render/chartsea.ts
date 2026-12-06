// The chart's sea as a place (second stage, fact 4 and 3: the chart was a grid of tiles on a ruled field, a diagram;
// research/research_notes/Доработка Pirates пять направлений/adventure_structure.md: fixed landmarks, each sea its own
// frame, the route between fights a journey). Land is laid round the routes, never over a stop or a leg: the Baltic's
// green shores with the home harbour's town on the left and woods, the Skerries' grey rock islets with a monastery,
// the Strait's dark cliffs closing in from both sides. Painted once per sea of a voyage and kept.
import { C } from "./scene.ts";
import { W } from "./screen.ts";

const H = 270;
const hash = (a: number, b: number, s: number) => { let h = (a * 374761393 + b * 668265263 + s * 1013904223) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x: number, y: number, cell: number, s: number): number {
  const gx = Math.floor(x / cell), gy = Math.floor(y / cell), fx = x / cell - gx, fy = y / cell - gy, sm = (t: number) => t * t * (3 - 2 * t);
  const a = hash(gx, gy, s), b = hash(gx + 1, gy, s), c = hash(gx, gy + 1, s), d = hash(gx + 1, gy + 1, s), u = sm(fx), v = sm(fy);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export interface ChartPoint { x: number; y: number }
const cache = new Map<string, HTMLCanvasElement>();

/** The sea of chart `sea` (0 Baltic, 1 Skerries, 2 Strait) for these stops and legs; `key` names it for the cache. */
export function chartSea(key: string, sea: number, seed: number, stops: readonly ChartPoint[], legs: readonly (readonly [ChartPoint, ChartPoint])[]): HTMLCanvasElement {
  const hit = cache.get(key);
  if (hit) return hit;
  if (cache.size > 6) cache.clear();
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!;
  // distance from the nearest stop or leg: land keeps clear of the route by a margin
  const near = (x: number, y: number) => {
    let d = Infinity;
    for (const p of stops) d = Math.min(d, Math.hypot(x - p.x, y - p.y) - 6);
    for (const [a, b] of legs) { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - a.x - dx * t, y - a.y - dy * t)); }
    return d;
  };
  // the land field: > 0 is land. Each sea shapes it its own way.
  const field = (x: number, y: number) => {
    const n = noise(x, y, 38, seed) * 0.65 + noise(x, y, 13, seed + 1) * 0.35, clear = Math.min(1, Math.max(0, (near(x, y) - 10) / 22));
    const top = Math.max(0, 1 - (y - 32) / 26), bottom = Math.max(0, 1 - (H - y) / 40);
    let f: number;
    if (sea === 0) f = (top + bottom) * 0.9 + n - 0.82 + (x < 34 ? 0.5 : 0); // shores along both edges, the home harbour's coast on the left
    else if (sea === 1) f = n * 1.25 - 0.7 + (top + bottom) * 0.3; // islets everywhere the routes leave room
    else f = (top + bottom) * 1.2 + Math.max(0, 1 - Math.min(x, W - x) / 60) * 0.3 + n - 0.9; // cliffs both sides, narrowing
    return clear > 0 ? f * clear - (1 - clear) * 0.4 : -1;
  };
  const deep = sea === 0 ? C.sea2 : C.sea1, shoal = sea === 0 ? C.sea3 : C.sea2;
  const land = sea === 0 ? [C.green0, C.green1, C.green2] : sea === 1 ? [C.steel0, C.steel1, C.steel2] : [C.ink, C.wood0, C.steel0];
  const F = new Float32Array((W / 2) * (H / 2));
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) F[(y / 2) * (W / 2) + x / 2] = field(x, y);
  const at = (x: number, y: number) => F[Math.max(0, Math.min(H / 2 - 1, y >> 1)) * (W / 2) + Math.max(0, Math.min(W / 2 - 1, x >> 1))]!;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    const f = at(x, y);
    let c: string;
    if (f > 0) {
      // the land: lit on its upper-left slopes, dark on the lower-right, a pale beach where it meets the water
      const slope = at(x - 2, y - 2) - at(x + 2, y + 2), beach = at(x, y + 2) <= 0 || at(x + 2, y) <= 0 || at(x - 2, y) <= 0 || at(x, y - 2) <= 0;
      c = beach ? (sea === 0 ? C.wood4 : sea === 1 ? C.steel3 : C.steel1) : slope < -0.1 ? land[2]! : slope > 0.1 ? land[0]! : land[1]!;
    } else c = f > -0.12 ? (f > -0.04 ? C.sea4 : shoal) : (hash(x >> 3, y >> 2, seed + 9) < 0.04 ? shoal : deep);
    ctx.fillStyle = c; ctx.fillRect(x, y, 2, 2);
  }
  // what stands on the land: woods and the home harbour's roofs (Baltic), a monastery (Skerries), a fort (Strait)
  const spots: ChartPoint[] = [];
  for (let y = 36; y < H - 6; y += 6) for (let x = 6; x < W - 6; x += 6) if (at(x, y) > 0.18 && !(x < 100 && y < 56)) spots.push({ x, y }); // (none under the purse and the stores)
  spots.forEach((p, i) => {
    const r = hash(p.x, p.y, seed + 4);
    if (sea === 0 && r < 0.45) { ctx.fillStyle = C.green0; ctx.fillRect(p.x, p.y - 2, 1, 1); ctx.fillRect(p.x - 1, p.y - 1, 3, 2); ctx.fillStyle = C.green2; ctx.fillRect(p.x - 1, p.y - 1, 1, 1); }
    if (sea === 2 && r < 0.12) { ctx.fillStyle = C.ink; ctx.fillRect(p.x - 1, p.y - 1, 3, 2); }
    void i;
  });
  const home = spots.filter((p) => p.x < 60).sort((a, b) => Math.abs(a.y - 140) - Math.abs(b.y - 140))[0];
  if (sea === 0 && home) for (let k = 0; k < 5; k++) { const x = home.x - 6 + k * 4, y = home.y - (k % 2) * 3; ctx.fillStyle = C.steel3; ctx.fillRect(x, y, 3, 2); ctx.fillStyle = C.red1; ctx.fillRect(x, y - 1, 3, 1); ctx.fillRect(x + 1, y - 2, 1, 1); }
  const mid = spots.sort((a, b) => at(b.x, b.y) - at(a.x, a.y))[0];
  if (sea === 1 && mid) { ctx.fillStyle = C.steel3; ctx.fillRect(mid.x - 3, mid.y - 3, 6, 3); ctx.fillRect(mid.x + 3, mid.y - 7, 2, 7); ctx.fillStyle = C.ink; ctx.fillRect(mid.x + 3, mid.y - 8, 2, 1); ctx.fillStyle = C.gold2; ctx.fillRect(mid.x + 3, mid.y - 6, 1, 1); }
  if (sea === 2 && mid) { ctx.fillStyle = C.steel1; ctx.fillRect(mid.x - 4, mid.y - 4, 9, 4); for (let k = 0; k < 3; k++) ctx.fillRect(mid.x - 4 + k * 4, mid.y - 6, 2, 2); ctx.fillStyle = C.red2; ctx.fillRect(mid.x, mid.y - 9, 1, 3); }
  cache.set(key, cv);
  return cv;
}
