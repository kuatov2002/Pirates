// The quay: harbour water, stone, three stalls under striped awnings, the wares on crates as the same pixel icons the
// chain and the charms use, each price a row of coins beneath it (dim when the purse is short), a bell on its post to
// restock and the gangplank down to the hero's boat. No text.
import type { RunFlow } from "../ui/runflow.ts";
import { BELL, PLANK, price, usable, type Port, type Ware } from "../ui/port.ts";
import { ICONS, COLORS } from "./chainui.ts";
import { TALISMAN_ICONS, TROPHY_ICONS, ICON_COLORS } from "./icons.ts";
import { C } from "./scene.ts";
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
  ctx.fillStyle = C.sky; ctx.fillRect(0, 0, W, 120);
  ctx.fillStyle = C.sea4; ctx.fillRect(0, 120, W, 2);
  ctx.fillStyle = C.sea3; ctx.fillRect(0, 122, W, QUAY_Y - 122);
  for (let x = (tick >> 2) % 17; x < W; x += 17) { ctx.fillStyle = C.sea5; ctx.fillRect(x, 130 + ((x * 7) % 40), 5, 1); }
  ctx.fillStyle = C.steel1; ctx.fillRect(0, QUAY_Y, W, H - QUAY_Y);
  for (let y = QUAY_Y + 6; y < H; y += 8) for (let x = ((y >> 3) % 2) * 12; x < W; x += 24) { ctx.fillStyle = C.steel0; ctx.fillRect(x, y, 23, 1); ctx.fillRect(x, y - 7, 1, 7); }
  ctx.fillStyle = C.steel2; ctx.fillRect(0, QUAY_Y, W, 1);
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
  for (let i = 0; i < run.gold && i < 30; i++) coin(ctx, 9 + i * 6, 30, true);
  for (let i = 0; i < run.maxHp; i++) { const x = 10 + i * 10, y = 10, full = i < run.hp; ctx.fillStyle = C.ink; for (let r = -4; r <= 4; r++) ctx.fillRect(x - (4 - Math.abs(r)), y + r, (4 - Math.abs(r)) * 2 + 1, 1); ctx.fillStyle = full ? C.red2 : C.red0; for (let r = -3; r <= 3; r++) ctx.fillRect(x - (3 - Math.abs(r)), y + r, (3 - Math.abs(r)) * 2 + 1, 1); }
  for (let i = 0; i < run.provisions && i < 20; i++) storesBarrel(ctx, 9 + i * 8, 40);
}
