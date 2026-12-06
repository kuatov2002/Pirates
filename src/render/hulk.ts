// Alongside a derelict (second stage, fact 4, D140: a stop between the fights that is a choice, not a fight;
// research/adventure.md, research/audit/critic-stage2-pass2.md): the sea of the voyage from the water, the hero's
// ship riding off at the left, the derelict listing in the swell, her mast snapped, rags of sail, the sea washing
// through holes in her side. Under her, two pictures to choose between with left and right: her strongbox (coins,
// and a cracked heart: the price of diving into her flooded hold) or her stores (barrels, no price). No words.
import type { RunFlow } from "../ui/runflow.ts";
import { RUN } from "../data/seas.ts";
import { C } from "./scene.ts";
import { W } from "./screen.ts";
import { Values, planking, outline, woodRamp } from "./material.ts";
import { drawSeaView, heroShip } from "./leg.ts";
import { drawHearts, drawHeartsPlate } from "./hearts.ts";
import { drawPurse, storesBarrel, coin } from "./port.ts";

let hulk: HTMLCanvasElement | null = null;
/** The derelict, painted once: a planked hull with holes, a snapped mast, a rag of sail. */
function derelict(): HTMLCanvasElement {
  if (hulk) return hulk;
  const w = 170, h = 110, cv = Object.assign(document.createElement("canvas"), { width: w, height: h }), ctx = cv.getContext("2d")!;
  const r = (c: string, x: number, y: number, ww: number, hh: number) => { ctx.fillStyle = c; ctx.fillRect(x, y, ww, hh); };
  // the mast, broken off half-way, and the yard hanging from it with a rag of grey sail
  r(C.wood0, 70, 30, 5, 52); r(C.wood2, 70, 30, 1, 52); for (let k = 0; k < 5; k++) r(C.ink, 69 + k, 27 + (k % 2) * 2, 1, 4); // splintered top
  for (let k = 0; k < 40; k++) r(C.wood1, 50 + k, 44 + Math.round(k * 0.45), 2, 2); // the yard, hanging askew
  for (let y = 0; y < 16; y++) for (let x = 0; x < 18; x++) if ((x * 7 + y * 3) % 11 > 1 && x < 18 - y / 2) r(y < 2 ? C.steel1 : C.steel2, 56 + x + Math.round(y * 0.4), 48 + y, 1, 1); // the rag
  const V = new Values(w, h), cx = 85, inHull = (x: number, y: number) => { const t = Math.abs(x - cx) / 80, top = 80 - Math.round(12 * t * t), bottom = 104 - Math.round(16 * t * t * t); return y >= top && y <= bottom && t <= 1; };
  planking(V, 0, w, 60, h, inHull, { seed: 9, base: 2, height: 5, run: [18, 34], sheer: (x) => -12 * ((x - cx) / 80) ** 2, shade: (_x, y) => (y > 96 ? -1 : 0) });
  // holes stove in her side, the sea showing through
  for (const [hx, hy, hw] of [[40, 86, 9], [104, 90, 7], [128, 84, 6]] as const) for (let y = 0; y < 4; y++) for (let x = 0; x < hw - (y === 0 || y === 3 ? 2 : 0); x++) V.set(hx + x + (y === 0 || y === 3 ? 1 : 0), hy + y, 0);
  outline(V, 0, w, 0, h);
  V.paint(ctx, woodRamp("merchant"));
  for (const [hx, hy] of [[42, 88], [105, 92], [129, 86]] as const) r(C.sea4, hx + 1, hy, 3, 1);
  // weed on her, long adrift
  for (let x = 12; x < 160; x += 3) if ((x * 13) % 7 < 3) r(C.green1, x, 98 - Math.round(((x - 85) / 80) ** 2 * 6), 2, 3);
  hulk = cv;
  return cv;
}

/** A card to choose: its frame, raised and ringed in gold when it is the one picked. */
function card(ctx: CanvasRenderingContext2D, x: number, y: number, on: boolean, tick: number): void {
  const lift = on ? 3 : 0;
  ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y - 1 - lift, 66, 46); ctx.fillStyle = on ? C.wood3 : C.wood1; ctx.fillRect(x, y - lift, 64, 44); ctx.fillStyle = C.wood4; ctx.fillRect(x, y - lift, 64, 1);
  if (on) { ctx.fillStyle = (tick >> 3) % 2 ? C.gold3 : C.gold2; for (const [cx, cy] of [[x - 3, y - 3 - lift], [x + 64, y - 3 - lift], [x - 3, y + 42 - lift], [x + 64, y + 42 - lift]] as const) { ctx.fillRect(cx, cy, 3, 1); ctx.fillRect(cx, cy, 1, 3); ctx.fillRect(cx + 2, cy, 1, 3); ctx.fillRect(cx, cy + 2, 3, 1); } }
}

export function drawHulk(ctx: CanvasRenderingContext2D, fl: RunFlow, tick: number): void {
  const h = fl.hulk!, sea = fl.run.sea;
  drawSeaView(ctx, sea, tick);
  const bob = Math.round(Math.sin(tick / 14) * 2), roll = Math.round(Math.sin(tick / 23) * 2);
  ctx.drawImage(heroShip(), 6, 150 + 66 - 112 + bob - 18); // his own ship, riding off at the left
  ctx.globalAlpha = 0.75; ctx.fillStyle = sea === 2 ? C.sea0 : C.sea2; ctx.fillRect(6, 150 + 66 - 112 + bob - 18 + 103, 150, 12); ctx.globalAlpha = 1;
  const dx = 230, dy = 104 + roll;
  ctx.drawImage(derelict(), dx, dy); // the derelict, listing in the swell
  ctx.globalAlpha = 0.8; ctx.fillStyle = sea === 2 ? C.sea0 : C.sea2; ctx.fillRect(dx, dy + 96, 170, 14); ctx.globalAlpha = 1;
  for (let k = 0; k < 10; k++) { const life = (tick + k * 9) % 36; ctx.fillStyle = life < 12 ? C.steel3 : C.sea5; ctx.fillRect(dx + 8 + k * 16 + (life >> 3), dy + 95 + (k % 2), 4, 1); } // the sea slapping her side
  // the choice: her strongbox for a heart, or her stores for nothing
  const y = 214, x0 = W / 2 - 74, x1 = W / 2 + 10;
  card(ctx, x0, y, h.cursor === 0, tick); card(ctx, x1, y, h.cursor === 1, tick);
  const l0 = h.cursor === 0 ? 3 : 0, l1 = h.cursor === 1 ? 3 : 0;
  // the strongbox: an iron-banded chest, coins spilling over its lip, and the cracked heart it costs
  ctx.fillStyle = C.ink; ctx.fillRect(x0 + 8, y + 14 - l0, 26, 20); ctx.fillStyle = C.wood2; ctx.fillRect(x0 + 9, y + 15 - l0, 24, 18); ctx.fillStyle = C.steel1; ctx.fillRect(x0 + 9, y + 21 - l0, 24, 2); ctx.fillRect(x0 + 19, y + 15 - l0, 4, 18); ctx.fillStyle = C.gold2; ctx.fillRect(x0 + 20, y + 22 - l0, 2, 3);
  for (let k = 0; k < Math.min(6, RUN.hulkGold[sea]!); k++) coin(ctx, x0 + 10 + k * 4, y + 9 - l0 - (k % 2) * 2, true);
  drawHearts(ctx, 2, 2, x0 + 49, y + 22 - l0, () => null); ctx.fillStyle = C.ink; ctx.fillRect(x0 + 49, y + 17 - l0, 1, 3); ctx.fillRect(x0 + 50, y + 20 - l0, 1, 3); ctx.fillRect(x0 + 49, y + 23 - l0, 1, 2); // (the crack)
  // her stores: barrels, three, no price
  for (let k = 0; k < RUN.hulkStores; k++) storesBarrel(ctx, x1 + 14 + k * 13, y + 18 - l1 - (k === 1 ? 4 : 0));
  drawHeartsPlate(ctx, fl.run.maxHp); drawHearts(ctx, fl.run.hp, fl.run.maxHp, 10, 10);
  drawPurse(ctx, fl.run.gold, fl.run.provisions);
}
