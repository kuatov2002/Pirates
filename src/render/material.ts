// Wood as a material, painted pixel by pixel into a value buffer and coloured last through a ramp (second stage, fact 3:
// the ships read as flat geometric slabs beside hand-shaded characters; research/research_notes/Доработка Pirates пять
// направлений/pixel_environments.md: value first, ramp per sea or ship last (Dead Cells), clusters of 2-3 px not 1 px
// patterns, a lit edge on every plank, staggered butt joints, darker towards what the light does not reach, an ink
// outline on the outside edge only (Slynyrd, Lospec)).
// Values: 0 ink .. 5 the lightest wood; -1 nothing painted (transparent).
import { C } from "./scene.ts";

export type Ramp = readonly [string, string, string, string, string, string];
// one ramp per hull, all from the game's own palette (the characters are drawn in it): the same planks, other woods
export function woodRamp(type: string): Ramp {
  // (built on call: scene.ts, which holds the palette, paints with these too, and a module-level table would read the
  // palette before it is defined when scene.ts is loaded first)
  const R: Record<string, Ramp> = {
    merchant: [C.ink, C.wood0, C.wood1, C.wood2, C.wood3, C.wood4],
    cog: [C.ink, C.wood0, C.wood1, C.wood2, C.wood3, C.wood4],
    warship: [C.ink, C.ink, C.wood0, C.wood1, C.wood2, C.wood3],
    fireship: [C.ink, C.ink, C.ink, C.wood0, C.wood1, C.wood2],
    ghost: [C.ink, C.ink, C.green0, C.green1, C.green2, C.sea4],
  };
  return R[type] ?? R.merchant!;
}

export class Values {
  readonly v: Int8Array; readonly w: number; readonly h: number;
  constructor(w: number, h: number) { this.w = w; this.h = h; this.v = new Int8Array(w * h).fill(-1); }
  set(x: number, y: number, val: number): void { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.v[(y | 0) * this.w + (x | 0)] = Math.max(0, Math.min(5, val)); }
  get(x: number, y: number): number { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.v[(y | 0) * this.w + (x | 0)]! : -1; }
  /** Onto a canvas through a ramp (painted values only: what is under them stays). */
  paint(ctx: CanvasRenderingContext2D, ramp: Ramp): void {
    // (written into a fresh image and drawn over: no read-back of the canvas, which the browser warns about)
    const img = ctx.createImageData(this.w, this.h), rgb = ramp.map((c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
    for (let i = 0; i < this.v.length; i++) { const k = this.v[i]!; if (k < 0) continue; const c = rgb[k]!; img.data[i * 4] = c[0]!; img.data[i * 4 + 1] = c[1]!; img.data[i * 4 + 2] = c[2]!; img.data[i * 4 + 3] = 255; }
    const off = Object.assign(document.createElement("canvas"), { width: this.w, height: this.h });
    off.getContext("2d")!.putImageData(img, 0, 0);
    ctx.drawImage(off, 0, 0);
  }
}

/** A small, stable hash: the same plank looks the same every time the ship is painted. */
const hash = (a: number, b: number, s: number) => { let h = (a * 374761393 + b * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export interface Strakes {
  seed: number;
  base: number; // the plank's own value (3 for a hull in the light)
  height?: number; // px a strake, seam included (5)
  run?: readonly [number, number]; // a plank's length range in px, for the butt joints
  sheer?: (x: number) => number; // the strakes' rise at x (a hull's planks sweep up to bow and stern)
  shade?: (x: number, y: number) => number; // value to add at (x, y): the light falling off
}

/** Planking over every pixel `inside(x, y)` says is the surface: strakes with a lit top row and a dark seam, planks
 * of varied length whose butt joints stagger from one strake to the next, now and then a plank a value off its
 * neighbours, short grain dashes of 2-3 px, a nail pair at each joint. */
export function planking(V: Values, x0: number, x1: number, y0: number, y1: number, inside: (x: number, y: number) => boolean, o: Strakes): void {
  const H = o.height ?? 5, [r0, r1] = o.run ?? [26, 52];
  for (let x = Math.floor(x0); x < x1; x++) for (let y = Math.floor(y0); y < y1; y++) {
    if (!inside(x, y)) continue;
    const u = y - Math.round(o.sheer?.(x) ?? 0), row = Math.floor(u / H), r = u - row * H; // (whole pixels: a fractional sheer left no row exactly on a seam away from midships)
    // this strake's planks: cut at lengths from the run, offset per strake (the joints never line up)
    const len = r0 + Math.floor(hash(row, 0, o.seed) * (r1 - r0)), off = Math.floor(hash(row, 1, o.seed) * len), plank = Math.floor((x + off) / len), along = (x + off) - plank * len;
    let v = o.base + (hash(row, plank, o.seed) < 0.07 ? -1 : 0) + (o.shade?.(x, y) ?? 0);
    if (r === H - 1) v = Math.min(v, o.base) - 2; // the seam under it
    else if (r === 0) v += 1; // its upper edge in the light
    else if (along === 0) v = o.base - 2; // a butt joint
    else if (along === 1 && r < H - 2) v += 1; // the joint's lit side
    else if ((along === 3 || along === len - 3) && (r === 1 || r === H - 2)) v = o.base - 1; // the nails
    else if (r === 2 && hash(x >> 2, row, o.seed + 7) < 0.12) v -= 1; // grain, in 4 px dashes
    V.set(x, y, v);
  }
}

/** An ink line round the outside of what is painted, where it meets nothing (the exterior only: Lospec). */
export function outline(V: Values, x0: number, x1: number, y0: number, y1: number): void {
  const edge: number[] = [];
  for (let y = Math.max(0, y0); y < Math.min(V.h, y1); y++) for (let x = Math.max(0, x0); x < Math.min(V.w, x1); x++) {
    if (V.get(x, y) < 0) continue;
    if (V.get(x - 1, y) < 0 || V.get(x + 1, y) < 0 || V.get(x, y - 1) < 0 || V.get(x, y + 1) < 0) edge.push(x, y);
  }
  for (let i = 0; i < edge.length; i += 2) V.set(edge[i]!, edge[i + 1]!, 0);
}

/** A crate: an ink frame, planked sides, a diagonal brace, its top and left edges caught by the light. */
export function crate(V: Values, x0: number, y0: number, x1: number, y1: number, seed: number): void {
  const w = x1 - x0, h = y1 - y0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const ex = x === x0 || x === x1 - 1 || y === y0 || y === y1 - 1, rim = x === x0 + 1 || x === x1 - 2 || y === y0 + 1 || y === y1 - 2;
    const fy = (y - y0) / h, fx = (x - x0) / w, brace = Math.abs(fx - fy) < 2.2 / Math.max(w, h);
    let v = ex ? 0 : rim ? 2 : brace ? 2 : (y - y0) % 6 === 5 ? 1 : 3;
    if (!ex && (y === y0 + 1 || x === x0 + 1)) v = 4; // the light from up and to the left
    if (!ex && !rim && !brace && hash(x >> 1, y >> 1, seed) < 0.07) v = 2;
    V.set(x, y, v);
  }
  V.set(x0 + 2, y0 + 2, 1); V.set(x1 - 3, y0 + 2, 1); V.set(x0 + 2, y1 - 3, 1); V.set(x1 - 3, y1 - 3, 1); // nails at the corners
}
