// The duel deck, painted procedurally in the game palette. Background layers (sky, sea, far ship) are kept low in
// contrast and detail so the fighters and the things you can use (yard, platforms, rigging) read first.
import { ARENA } from "../data/arena.ts";
import { W, H } from "./screen.ts";

export const C = {
  ink: "#140f1c",
  sea0: "#1c2440", sea1: "#24395e", sea2: "#2c5a7c", sea3: "#3a8aa2", sea4: "#6cc4c4", sea5: "#bcecdc",
  wood0: "#3a2218", wood1: "#5e3a24", wood2: "#8c5c34", wood3: "#ba864a", wood4: "#e2bc7c",
  sky: "#92c6e2",
  red0: "#4a1426", red1: "#8e2434", red2: "#d23c3c", danger: "#ff5a32",
  gold0: "#6c4c14", gold1: "#c89428", gold2: "#f8d24a", gold3: "#fff6c0",
  steel0: "#3e3e50", steel1: "#6e7290", steel2: "#aab2c4", steel3: "#eef0f4",
  green0: "#1e3c2e", green1: "#3e6e46", green2: "#80ae5e",
} as const;

const HORIZON = 150;

function rect(ctx: CanvasRenderingContext2D, c: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** A flat band that hands over to the next colour through a few alternating rows: calm, no pixel noise. */
function band(ctx: CanvasRenderingContext2D, a: string, b: string, y0: number, y1: number, blend = 6) {
  rect(ctx, a, 0, y0, W, y1 - y0);
  for (let i = 0; i < blend; i++) if (i % 2 === 0 || i >= blend - 2) rect(ctx, b, 0, y1 - blend + i, W, 1);
}

function paintSky(ctx: CanvasRenderingContext2D) {
  band(ctx, C.sky, C.sea5, 0, 96, 8);
  rect(ctx, C.sea5, 0, 96, W, HORIZON - 96);
  // the sun, high on the left: the one light source
  ctx.fillStyle = C.gold3;
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y <= 72) ctx.fillRect(62 + x, 34 + y, 1, 1);
  // clouds: flat, pale, few
  for (const [cx, cy, n] of [[140, 46, 5], [330, 30, 7], [420, 70, 4], [250, 88, 3]] as const) {
    for (let i = 0; i < n; i++) {
      const r = 5 + ((i * 7) % 5), x = cx + i * 9 - n * 4, y = cy - (i % 2) * 3;
      ctx.fillStyle = C.steel3;
      for (let yy = -r; yy <= 0; yy++) for (let xx = -r * 1.6; xx <= r * 1.6; xx++) if ((xx * xx) / 2.56 + yy * yy <= r * r) ctx.fillRect(x + xx, y + yy, 1, 1);
    }
    rect(ctx, C.sea5, cx - n * 6, cy + 1, n * 11, 1);
  }
}

function paintSea(ctx: CanvasRenderingContext2D) {
  band(ctx, C.sea3, C.sea2, HORIZON, HORIZON + 18, 6);
  band(ctx, C.sea2, C.sea1, HORIZON + 18, HORIZON + 40, 6);
  rect(ctx, C.sea1, 0, HORIZON + 40, W, H - HORIZON - 40);
  rect(ctx, C.sea4, 0, HORIZON, W, 1);
  // a far merchant ship on the horizon: silhouette only, two values
  const sx = 380, sy = HORIZON - 2;
  rect(ctx, C.sea1, sx - 18, sy - 4, 36, 5);
  rect(ctx, C.sea1, sx - 14, sy - 6, 6, 2);
  rect(ctx, C.sea1, sx - 1, sy - 30, 1, 26);
  rect(ctx, C.sea1, sx + 9, sy - 22, 1, 18);
  rect(ctx, C.sea2, sx - 9, sy - 27, 16, 10);
  rect(ctx, C.sea2, sx + 3, sy - 19, 12, 8);
}

function plank(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, h: number) {
  rect(ctx, C.wood2, x0, y, x1 - x0, h);
  rect(ctx, C.wood3, x0, y, x1 - x0, 1);
  for (let x = x0 + ((y * 7) % 23); x < x1; x += 23 + ((x * 3) % 11)) rect(ctx, C.wood1, x, y + 1, 1, h - 1);
}

function paintShip(ctx: CanvasRenderingContext2D) {
  const fy = ARENA.floorY;
  // bulwark behind the deck, with a rail and the tops of stanchions; sea shows above it
  rect(ctx, C.wood0, 0, fy - 22, W, 22);
  rect(ctx, C.wood1, 0, fy - 22, W, 3);
  rect(ctx, C.wood2, 0, fy - 22, W, 1);
  for (let x = 6; x < W; x += 32) rect(ctx, C.wood1, x, fy - 19, 2, 19);
  rect(ctx, C.wood0, 0, fy - 2, W, 2);
  // the mast, the yard and the shrouds
  const mx = 240;
  rect(ctx, C.wood1, mx - 4, 0, 9, fy);
  rect(ctx, C.wood2, mx - 4, 0, 3, fy);
  rect(ctx, C.wood0, mx + 4, 0, 1, fy);
  for (let y = 20; y < fy; y += 46) { rect(ctx, C.steel1, mx - 5, y, 11, 2); rect(ctx, C.steel2, mx - 5, y, 11, 1); }
  const yd = ARENA.platforms[2]!;
  rect(ctx, C.wood1, yd.x0 - 8, yd.y, yd.x1 - yd.x0 + 16, 4);
  rect(ctx, C.wood3, yd.x0 - 8, yd.y, yd.x1 - yd.x0 + 16, 1);
  rect(ctx, C.wood0, yd.x0 - 8, yd.y + 4, yd.x1 - yd.x0 + 16, 1);
  // furled sail lashed under the yard
  for (let x = yd.x0 - 6; x < yd.x1 + 6; x++) {
    const sag = 3 + Math.round(Math.sin((x - yd.x0) / 9) * 1.5);
    rect(ctx, C.steel3, x, yd.y + 5, 1, sag);
    if (x % 9 === 0) rect(ctx, C.steel2, x, yd.y + 5, 1, sag);
    rect(ctx, C.steel1, x, yd.y + 5 + sag, 1, 1);
  }
  ctx.strokeStyle = C.wood0;
  ctx.lineWidth = 1;
  for (const [x0, x1] of [[150, mx - 4], [180, mx - 4], [330, mx + 4], [300, mx + 4]] as const) {
    ctx.beginPath();
    ctx.moveTo(x0 + 0.5, fy - 21.5);
    ctx.lineTo(x1 + 0.5, 60.5);
    ctx.stroke();
  }
  for (let r = 0; r < 8; r++) {
    const t = r / 8, y = fy - 21 - t * (fy - 81);
    rect(ctx, C.wood0, 150 + t * (mx - 154), y, 30 - t * 30 + 1, 1);
    rect(ctx, C.wood0, 300 + t * (mx - 296), y, 30 - t * 30 + 1, 1);
  }
  // anchor rings on the yard ends: the things the hook bites
  for (const a of ARENA.anchors) {
    rect(ctx, C.gold1, a.x - 2, a.y - 3, 5, 1);
    rect(ctx, C.gold1, a.x - 2, a.y - 2, 1, 3);
    rect(ctx, C.gold1, a.x + 2, a.y - 2, 1, 3);
    rect(ctx, C.gold2, a.x - 1, a.y - 3, 2, 1);
  }
  // flag at the masthead
  rect(ctx, C.wood0, mx, 0, 1, 8);
  // raised fo'c'sle and quarterdeck: plank tops, a lit front face, a ladder
  for (const p of ARENA.platforms.slice(0, 2)) {
    const open = p.x0 <= ARENA.left ? 1 : -1, edge = open > 0 ? p.x1 : p.x0;
    rect(ctx, C.wood2, p.x0, p.y, p.x1 - p.x0, fy - p.y);
    for (let y = p.y + 5; y < fy; y += 5) rect(ctx, C.wood1, p.x0, y, p.x1 - p.x0, 1);
    for (let x = p.x0 + 12; x < p.x1 - 4; x += 20) rect(ctx, C.wood1, x, p.y + 3, 2, fy - p.y - 3);
    plank(ctx, p.x0, p.x1, p.y, 3);
    rect(ctx, C.wood4, p.x0, p.y, p.x1 - p.x0, 1);
    rect(ctx, C.ink, edge - (open > 0 ? 1 : 0), p.y, 1, fy - p.y);
    // a short ladder down the open edge and a rail post at its corner
    for (let y = p.y + 5; y < fy; y += 5) rect(ctx, C.wood3, edge + (open > 0 ? 1 : -6), y, 5, 1);
    rect(ctx, C.wood0, edge + (open > 0 ? 1 : -6), p.y + 2, 1, fy - p.y - 2);
    rect(ctx, C.wood0, edge + (open > 0 ? 5 : -2), p.y + 2, 1, fy - p.y - 2);
    rect(ctx, C.wood3, edge - (open > 0 ? 3 : -1), p.y - 10, 2, 10);
    rect(ctx, C.wood4, edge - (open > 0 ? 3 : -1), p.y - 10, 2, 1);
  }
  // the deck itself: the brightest wood, where the fight happens
  for (let y = fy; y < H; y += 6) plank(ctx, 0, W, y, 6);
  rect(ctx, C.wood4, 0, fy, W, 1);
  rect(ctx, C.wood0, 0, H - 4, W, 4);
  // the ship ends short of the screen edges: open water past the low rail at bow and stern
  for (const [x0, x1] of [[0, ARENA.left - 4], [ARENA.right + 4, W]] as const) {
    rect(ctx, C.sea2, x0, fy - 22, x1 - x0, H - fy + 22);
    for (let y = fy - 18; y < H; y += 7) rect(ctx, C.sea3, x0 + ((y * 3) % 5), y, Math.max(2, x1 - x0 - 6), 1);
    rect(ctx, C.sea4, x0, 262, x1 - x0, 1);
  }
  for (const x of [ARENA.left - 4, ARENA.right + 3]) { rect(ctx, C.ink, x, 190, 1, H - 190); rect(ctx, C.wood1, x + (x < 240 ? 1 : -3), 190, 3, H - 190); }
}

export function paintBackdrop(): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d")!;
  paintSky(ctx);
  paintSea(ctx);
  paintShip(ctx);
  return cv;
}

/** Live parts: glints on the sea and the pennant. t in sim frames. */
export function drawLive(ctx: CanvasRenderingContext2D, t: number): void {
  for (let i = 0; i < 18; i++) {
    const x = (i * 53 + Math.floor(t / 9) * (i % 3 === 0 ? 1 : -1) * 2 + 1000) % W;
    const y = HORIZON + 4 + ((i * 17) % 40);
    if (y > ARENA.floorY - 22) continue;
    const on = ((t + i * 13) % 90) < 50;
    if (on) rect(ctx, i % 4 === 0 ? C.sea5 : C.sea4, x, y, 2 + (i % 3), 1);
  }
  const wave = Math.floor(t / 8) % 4;
  for (let i = 0; i < 4; i++) rect(ctx, i % 2 ? C.red2 : C.steel3, 241 + i * 3, 1 + (wave === i ? 1 : 0), 3, 4 - (i === 3 ? 1 : 0));
}
