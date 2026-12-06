// The quay: harbour water, stone, three stalls under striped awnings, the wares on crates as the same pixel icons the
// chain and the charms use, each price a row of coins beneath it (dim when the purse is short), a bell on its post to
// restock and the gangplank down to the hero's boat. No text.
import type { RunFlow } from "../ui/runflow.ts";
import { drawHearts, drawHeartsPlate } from "./hearts.ts";
import { BELL, PLANK, price, usable, type Port, type Ware } from "../ui/port.ts";
import { ICONS, COLORS } from "./chainui.ts";
import { TALISMAN_ICONS, TROPHY_ICONS, ICON_COLORS } from "./icons.ts";
import { C } from "./scene.ts";
import { Values } from "./material.ts";
import { drawText } from "./font.ts";
import { W, H } from "./screen.ts";

const STALL_X = [70, 210, 350], QUAY_Y = 190;

function pixels(ctx: CanvasRenderingContext2D, rows: readonly string[], pal: Record<string, string>, x: number, y: number) {
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = pal[row[i]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + i, y + j, 1, 1); } } });
}
const BARREL = ["..###..", ".#www#.", "#wwwww#", "#ooooo#", "#wwwww#", "#ooooo#", "#wwwww#", ".#www#.", "..###.."];
const SURGEON = ["...#...", "..#s#..", ".##s##.", "#sssss#", ".##s##.", "..#s#..", "...#...", ".......", "......."];
const NEEDLE = [".......#.", "......#s#", ".....#s#.", "....#s#..", "...#s#...", "..#r#....", ".#rrr#...", "#rrrrr#..", ".#####..."];
const PURSE = ["...#.#...", "....#....", "..#ooo#..", ".#olood#.", "#oolooood", "#oooooood", "#ooooood#", ".#ddddd#.", "..#####.."];
const SLOT = ["#########", "#.......#", "#.......#", "#.......#", "#.......#", "#.......#", "#.......#", "#.......#", "#########"];

export function wareIcon(ctx: CanvasRenderingContext2D, w: Ware, x: number, y: number) {
  if (w.kind === "tech" || w.kind === "chainMod") pixels(ctx, ICONS[w.id], COLORS, x, y);
  else if (w.kind === "talisman") pixels(ctx, TALISMAN_ICONS[w.id] ?? [], ICON_COLORS, x + 1, y + 1);
  else if (w.kind === "stores") pixels(ctx, BARREL, { "#": C.ink, w: C.wood2, o: C.wood4 }, x + 2, y + 1);
  else if (w.kind === "surgeon") pixels(ctx, SURGEON, { "#": C.ink, s: C.red2 }, x + 2, y + 2);
  else if (w.kind === "tattoo") pixels(ctx, NEEDLE, { "#": C.ink, s: C.steel3, r: C.red1 }, x + 1, y + 1);
  else if (w.kind === "coins") pixels(ctx, PURSE, { "#": C.ink, l: C.gold3, o: C.gold2, d: C.gold1 }, x + 1, y + 1);
  else if (w.kind === "trophy") pixels(ctx, TROPHY_ICONS[w.id], ICON_COLORS, x + 1, y + 1);
  else pixels(ctx, SLOT, { "#": C.gold1 }, x + 1, y + 1);
}

/** The ware under the cursor, tried on the spot (render/preview.ts): set by main at start, so the quay's drawing does
 * not pull in a second presenter (and its sound) wherever it is drawn, a test included. */
let preview: (ctx: CanvasRenderingContext2D, w: Ware | null, x: number, y: number) => void = () => {};
export const setPreview = (f: typeof preview) => { preview = f; };
export const drawPreview = (ctx: CanvasRenderingContext2D, w: Ware | null, x: number, y: number) => preview(ctx, w, x, y);
/** One barrel of stores, as the quay and the chart both draw it. */
export const storesBarrel = (ctx: CanvasRenderingContext2D, x: number, y: number) => pixels(ctx, BARREL, { "#": C.ink, w: C.wood2, o: C.wood4 }, x, y);
/** The purse and the stores as the chart and the quay show them: a coin and its count, a barrel and its count, on a
 * dark plate under the hearts (second stage: rows of 3 px pips counted against prices, 1.05:1 against the land behind
 * them; research/audit/critic-stage2.md). `fresh`: which count blinks gold (just gained). */
export function drawPurse(ctx: CanvasRenderingContext2D, gold: number, stores: number, fresh: { gold: boolean; stores: boolean; t: number } | null = null): void {
  const x = 4, y = 22, blink = (k: boolean) => !!fresh && k && fresh.t > 0 && (fresh.t >> 2) % 2 === 0;
  ctx.fillStyle = C.wood0; ctx.fillRect(x, y, 66, 16); ctx.fillStyle = C.ink; ctx.fillRect(x + 1, y + 1, 64, 14);
  ctx.fillStyle = C.ink; ctx.fillRect(x + 4, y + 4, 8, 8); ctx.fillStyle = C.gold1; ctx.fillRect(x + 5, y + 5, 6, 6); ctx.fillStyle = C.gold2; ctx.fillRect(x + 5, y + 5, 5, 5); ctx.fillStyle = C.gold3; ctx.fillRect(x + 6, y + 6, 2, 1);
  drawText(ctx, String(Math.max(0, gold)), x + 15, y + 3, blink(fresh?.gold ?? false) ? C.gold3 : C.gold2, 2);
  storesBarrel(ctx, x + 36, y + 4);
  drawText(ctx, String(Math.max(0, stores)), x + 46, y + 3, blink(fresh?.stores ?? false) ? C.gold3 : C.wood4, 2);
}

export function coin(ctx: CanvasRenderingContext2D, x: number, y: number, lit: boolean) {
  ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y - 1, 5, 5);
  ctx.fillStyle = lit ? C.gold2 : C.gold0; ctx.fillRect(x, y, 3, 3);
  if (lit) { ctx.fillStyle = C.gold3; ctx.fillRect(x, y, 1, 1); }
}

export function corners(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, tick: number) {
  const p = (tick >> 3) % 2; ctx.fillStyle = C.gold2;
  for (const [cx, cy, dx, dy] of [[x - p, y - p, 1, 1], [x + w + p, y - p, -1, 1], [x - p, y + h + p, 1, -1], [x + w + p, y + h + p, -1, -1]] as const) { ctx.fillRect(cx, cy, 1, 1); ctx.fillRect(cx + dx, cy, 1, 1); ctx.fillRect(cx + 2 * dx, cy, 1, 1); ctx.fillRect(cx, cy + dy, 1, 1); ctx.fillRect(cx, cy + 2 * dy, 1, 1); }
}

export function drawPort(ctx: CanvasRenderingContext2D, fl: RunFlow, p: Port, tick: number): void {
  const run = fl.run;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // evening sky, the harbour water, the stone quay
  ctx.drawImage(paintHarbour(), 0, 0);
  // the harbour water between: crests in 2-3 px clusters drifting, the town's light broken on it near the shore
  ctx.fillStyle = C.sea3; ctx.fillRect(0, 121, W, QUAY_Y - 121);
  for (let k = 0; k < 40; k++) { const row = k % 8, y = 124 + row * 8, x = ((k * 61 + Math.floor(tick * (0.05 + row * 0.02))) % (W + 10)) - 5; ctx.fillStyle = row < 2 ? C.sea4 : C.sea5; ctx.fillRect(x, y, 2 + (k % 3), 1); }
  for (let k = 0; k < 12; k++) { ctx.fillStyle = C.sea4; ctx.fillRect(20 + k * 38 + ((tick >> 4) + k) % 3, 122 + (k % 3), 3, 1); }
  // three stalls: awning stripes, a counter, the wares on crates
  const perStall = [[0, 1, 2], [3, 4], [5, 6, 7]];
  let under: { w: Ware | null; x: number } = { w: null, x: 0 };
  STALL_X.forEach((sx, k) => {
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? C.steel3 : k === 1 ? C.green1 : k === 2 ? C.wood3 : C.red1; ctx.fillRect(sx - 54 + i * 12, 118, 12, 10); }
    ctx.fillStyle = C.wood0; ctx.fillRect(sx - 52, 128, 2, QUAY_Y - 128); ctx.fillRect(sx + 50, 128, 2, QUAY_Y - 128);
    ctx.fillStyle = C.wood1; ctx.fillRect(sx - 54, QUAY_Y - 22, 108, 4);
    perStall[k]!.forEach((wi, j) => {
      const n = perStall[k]!.length, x = Math.round(sx - (n * 30) / 2 + j * 30 + 4), y = QUAY_Y - 40;
      ctx.fillStyle = C.wood2; ctx.fillRect(x - 2, y + 14, 17, 8); ctx.fillStyle = C.ink; ctx.fillRect(x - 2, y + 14, 17, 1);
      const w = p.wares[wi];
      if (w) {
        wareIcon(ctx, w, x, y);
        const cost = price(w, fl), afford = run.gold >= cost && usable(fl, w);
        for (let c = 0; c < cost; c++) coin(ctx, x + 6 - Math.round((cost * 5) / 2) + c * 5, y + 26, afford);
      }
      if (p.cursor === wi) { corners(ctx, x - 4, y - 4, 20, 32, tick); under = { w: w ?? null, x }; }
    });
  });
  // the ware under the cursor, tried on the spot: a short fight with it fitted, over the stalls
  drawPreview(ctx, under.w, Math.max(104, Math.min(W - 166, under.x - 74)), 8); // (clear of the purse and stores, top left)
  // the bell on its post, and the gangplank down to the boat
  const bx = W - 60, gx = W - 26;
  ctx.fillStyle = C.wood1; ctx.fillRect(bx, QUAY_Y - 40, 2, 40); ctx.fillRect(bx - 6, QUAY_Y - 40, 14, 2);
  ctx.fillStyle = C.gold1; ctx.fillRect(bx - 3, QUAY_Y - 36, 8, 7); ctx.fillStyle = C.gold2; ctx.fillRect(bx - 2, QUAY_Y - 36, 3, 6);
  coin(ctx, bx - 1, QUAY_Y - 24, run.gold >= 1);
  if (p.cursor === BELL(p)) corners(ctx, bx - 8, QUAY_Y - 44, 18, 26, tick);
  ctx.fillStyle = C.wood2; for (let i = 0; i < 6; i++) ctx.fillRect(gx - 8 + i * 3, QUAY_Y - 2 + i * 3, 10, 2);
  ctx.fillStyle = C.ink; ctx.fillRect(gx + 6, QUAY_Y + 20, 16, 3); ctx.fillStyle = C.red2; ctx.fillRect(gx + 12, QUAY_Y + 10, 4, 3); ctx.fillStyle = C.ink; ctx.fillRect(gx + 11, QUAY_Y + 10, 1, 10);
  if (p.cursor === PLANK(p)) corners(ctx, gx - 10, QUAY_Y - 6, 34, 30, tick);
  // the tattooist at work: the hero's chain laid out on the quay, the slot to take the ink under the cursor
  if (p.inking !== null) {
    const chain = fl.build.chain, n = chain.length, x0 = Math.round(W / 2 - (n * 24) / 2), y = QUAY_Y + 30;
    ctx.globalAlpha = 0.6; ctx.fillStyle = C.sea0; ctx.fillRect(0, QUAY_Y + 20, W, 40); ctx.globalAlpha = 1;
    chain.forEach((s, i) => {
      const x = x0 + i * 24;
      ctx.fillStyle = fl.build.tattoos.includes(i) ? C.red1 : C.wood2; ctx.fillRect(x, y, 19, 19); ctx.fillStyle = C.ink; ctx.fillRect(x + 2, y + 2, 15, 15);
      if (s) pixels(ctx, ICONS[s], COLORS, x + 4, y + 4);
      if (i === p.inking) corners(ctx, x - 2, y - 2, 22, 22, tick);
    });
  }
  // the purse, the stores, the hero's health
  drawHeartsPlate(ctx, run.maxHp);
  drawHearts(ctx, run.hp, run.maxHp, 10, 10);
  drawPurse(ctx, run.gold, run.provisions);
}

/** The harbour behind the stalls and the quay under them, painted once (second stage, fact 3: the quay was a ruled
 * brick grid under a bare sky; research/pixel-environments.md): the far shore's town in the haze (gabled houses, a
 * church spire, a lighthouse, a warehouse crane), the quay's stone blocks as material, bollards and a coil of rope. */
let harbour: HTMLCanvasElement | null = null;
function paintHarbour(): HTMLCanvasElement {
  if (harbour) return harbour;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d")!, r = (c: string, x: number, y: number, w: number, h: number) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  r(C.sky, 0, 0, W, 120);
  for (let i = 0; i < 10; i++) if (i % 2 === 0 || i > 6) r(C.sea5, 0, 80 + i * 2, W, 1); // the sky paling to the horizon
  r(C.sea5, 0, 100, W, 20);
  // the far shore: low hills, then the town on it, all in the haze's values (lighter and bluer the farther)
  for (let x = 0; x < W; x++) { const h = Math.round(9 + Math.sin(x / 37) * 4 + Math.sin(x / 11 + 2) * 1.5); r(C.sea4, x, 120 - h, 1, h); }
  let x = 6;
  for (let k = 0; x < W - 10; k++) {
    const w = 9 + ((k * 7) % 3) * 3, h = 7 + ((k * 5) % 3) * 2, base = 118 - ((k * 3) % 2), roof = k % 3 === 0 ? C.red1 : C.wood2;
    r(C.steel2, x, base - h, w, h); r(C.steel3, x, base - h, 1, h); // the wall, its sunlit side
    for (let y = 0; y < Math.ceil(w / 2); y++) r(roof, x + y, base - h - y - 1, w - y * 2, 1); // a gable
    if ((k * 11) % 4 === 0) r(C.sea2, x + 2, base - h + 2, 2, 2); // a window
    x += w + 1 + ((k * 13) % 4);
    if (k === 6) { r(C.steel2, x, 92, 5, 26); for (let y = 0; y < 10; y++) r(C.sea2, x + 2 - Math.floor(y / 4), 82 + y, 1 + 2 * Math.floor(y / 4), 1); x += 7; } // the church's spire
  }
  r(C.steel3, 452, 88, 6, 30); r(C.red1, 452, 96, 6, 3); r(C.red1, 452, 106, 6, 3); r(C.gold2, 453, 84, 4, 4); r(C.sea2, 451, 83, 8, 1); // the lighthouse
  r(C.sea2, 300, 96, 1, 22); r(C.sea2, 300, 96, 14, 1); r(C.sea2, 313, 96, 1, 8); // a crane over a warehouse
  r(C.sea4, 0, 119, W, 2); // the shore's foot
  // the quay: stone blocks of varied length in courses, each a value of its own, lit along the top, chipped now and then
  const V = new Values(W, H), rows = 10;
  for (let row = 0; row * 8 < H - QUAY_Y; row++) {
    let bx = -((row * 13) % 22);
    for (let b = 0; bx < W; b++) {
      const bw = 16 + Math.floor(hash01(row, b) * 14), shade = hash01(b, row + 40) < 0.2 ? -1 : 0;
      for (let yy = 0; yy < 8; yy++) for (let xx = 0; xx < bw; xx++) {
        const px = bx + xx, py = QUAY_Y + 4 + row * 8 + yy;
        if (px < 0 || px >= W || py >= H) continue;
        let v = 2 + shade - (row > 4 ? 1 : 0);
        if (yy === 7 || xx === bw - 1) v = 0; // the mortar
        else if (yy === 0) v += 1; // the top edge in the light
        else if (hash01(px >> 1, py >> 1) < 0.05) v -= 1; // a chip
        V.set(px, py, v);
      }
      bx += bw;
    }
  }
  void rows;
  for (let px = 0; px < W; px++) for (let yy = 0; yy < 4; yy++) V.set(px, QUAY_Y + yy, yy === 0 ? 4 : yy === 3 ? 0 : 3); // the capstones' lip
  V.paint(ctx, [C.ink, C.steel0, C.steel1, C.steel2, C.steel3, C.steel3]);
  for (const bxp of [18, 140, 282, 420]) { r(C.ink, bxp - 1, QUAY_Y - 7, 8, 8); r(C.steel0, bxp, QUAY_Y - 6, 6, 6); r(C.steel1, bxp, QUAY_Y - 6, 2, 5); r(C.ink, bxp - 2, QUAY_Y - 8, 10, 2); } // iron bollards
  for (let k = 0; k < 3; k++) { r(C.wood1, 392 - k, QUAY_Y + 12 + k * 2, 14 + k * 2, 2); r(C.wood3, 392 - k, QUAY_Y + 12 + k * 2, 14 + k * 2, 1); } // a coil of rope
  harbour = cv;
  return cv;
}
const hash01 = (a: number, b: number) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
