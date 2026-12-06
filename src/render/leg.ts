// A leg of the voyage, seen from the water (second stage, fact 4: a leg was a dot sliding along a dotted line for a
// second; research/audit/critic-stage2.md, blocker 1; research/adventure.md): the hero's own ship under full sail on
// the sea she is crossing, the sea's own sky and water, the far shore going by, and ahead on the horizon what she is
// sailing for (a ship, the rival's under his red pennant, a storm, the harbour, the flagship), growing as she closes.
// What floats on the leg drifts past her bow and is hauled in half-way. A press hurries her in, as on the chart.
import type { RunFlow } from "../ui/runflow.ts";
import { SAIL_FRAMES } from "../ui/runflow.ts";
import { legFind } from "../sim/run.ts";
import { C } from "./scene.ts";
import { W, H } from "./screen.ts";
import { Values, planking, outline, woodRamp } from "./material.ts";
import { drawHearts, drawHeartsPlate } from "./hearts.ts";

const HORIZON = 150;
let ship: HTMLCanvasElement | null = null;

/** The hero's ship in profile, painted once: a planked hull on the sheer, two masts, full sails bellied by the wind. */
export function heroShip(): HTMLCanvasElement {
  if (ship) return ship;
  const w = 150, h = 120, cv = Object.assign(document.createElement("canvas"), { width: w, height: h }), ctx = cv.getContext("2d")!;
  const r = (c: string, x: number, y: number, ww: number, hh: number) => { ctx.fillStyle = c; ctx.fillRect(x, y, ww, hh); };
  // masts and sails first (the hull stands in front of the masts' feet)
  for (const [mx, top, sw] of [[52, 8, 26], [98, 22, 22]] as const) {
    r(C.wood0, mx - 1, top, 4, 92 - top); r(C.wood2, mx - 1, top, 1, 92 - top);
    for (const [y0, hh] of [[top + 8, 26], [top + 38, 24]] as const) {
      r(C.wood1, mx - sw - 2, y0 - 2, sw * 2 + 6, 2); // the yard
      for (let y = 0; y < hh; y++) { const belly = Math.round(Math.sin((y / hh) * Math.PI) * 4), x0 = mx - sw + belly, ww = sw * 2; r(y < 2 ? C.steel2 : C.steel3, x0, y0 + y, ww, 1); r(C.steel2, x0 + ww - 3, y0 + y, 3, 1); if (y % 7 === 3) r(C.steel2, x0 + 4, y0 + y, ww - 8, 1); }
      r(C.steel1, mx - sw + 2, y0 + hh, sw * 2, 1);
    }
  }
  r(C.ink, 52, 1, 1, 8); r(C.red2, 53, 1, 9, 3); r(C.red1, 53, 4, 7, 1); // the hero's colours at the masthead
  const V = new Values(w, h), cx = 75, inHull = (x: number, y: number) => { const t = Math.abs(x - cx) / 72, top = 88 - Math.round(10 * t * t), bottom = 112 - Math.round(16 * t * t * t); return y >= top && y <= bottom && t <= 1; };
  planking(V, 0, w, 70, h, inHull, { seed: 5, base: 3, height: 5, run: [22, 40], sheer: (x) => -10 * ((x - cx) / 72) ** 2, shade: (_x, y) => (y > 104 ? -1 : 0) });
  for (let x = 4; x < w - 4; x++) { const t = Math.abs(x - cx) / 72, y = 91 - Math.round(10 * t * t); if (inHull(x, y)) { V.set(x, y, 4); for (let k = 1; k < 4; k++) V.set(x, y + k, 2); V.set(x, y + 4, 0); } } // the wale
  outline(V, 0, w, 0, h);
  V.paint(ctx, woodRamp("merchant"));
  for (let k = 0; k < 4; k++) r(C.ink, 40 + k * 22, 98, 4, 3); // ports along her side
  ship = cv;
  return cv;
}

/** The open sea of `sea` (0 Baltic, 1 Skerries, 2 Strait) from the water: its sky, far shore and swell. */
export function drawSeaView(ctx: CanvasRenderingContext2D, sea: number, tick: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // the sea's sky and water: the Baltic bright, the Skerries in grey haze, the Strait under a lid of cloud
  const sky = sea === 0 ? C.sky : sea === 1 ? C.steel2 : C.steel1, haze = sea === 2 ? C.sea3 : C.sea5;
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HORIZON);
  for (let i = 0; i < 14; i++) if (i % 2 === 0 || i > 9) { ctx.fillStyle = haze; ctx.fillRect(0, HORIZON - 30 + i * 2, W, 1); }
  ctx.fillStyle = haze; ctx.fillRect(0, HORIZON - 6, W, 6);
  if (sea === 2) for (let k = 0; k < 9; k++) { const y = 6 + k * 9, w = 110 + (k % 3) * 30, x = ((k * 97 + tick * (0.4 + (k % 3) * 0.2)) % (W + 160)) - 80; ctx.globalAlpha = 0.55; for (let r = 0; r < 6; r++) { const inset = Math.abs(r - 2.5) * 9 + ((k + r) % 2) * 4; ctx.fillStyle = r < 2 ? C.steel0 : C.sea0; ctx.fillRect(Math.round(x + inset), y + r, Math.round(w - inset * 2), 1); } ctx.globalAlpha = 1; } // (ragged rows, heavier underneath)
  else for (let k = 0; k < 4; k++) { const x = ((k * 149 + tick * 0.15) % (W + 80)) - 40, y = 20 + k * 17; ctx.fillStyle = C.steel3; ctx.fillRect(Math.round(x), y, 34, 3); ctx.fillRect(Math.round(x) + 6, y - 3, 20, 3); ctx.fillStyle = C.steel2; ctx.fillRect(Math.round(x) + 2, y + 3, 30, 1); }
  // the far shore going by, slowest; then the open water in bands, its crests faster the nearer
  for (let x = 0; x < W; x++) { const u = x + tick * 0.2 + sea * 300, hgt = Math.round(6 + Math.sin(u / 41) * 3 + Math.sin(u / 13) * 1.5); ctx.fillStyle = sea === 1 ? C.steel1 : sea === 2 ? C.sea1 : C.sea4; ctx.fillRect(x, HORIZON - hgt, 1, hgt); }
  ctx.fillStyle = sea === 2 ? C.sea1 : C.sea3; ctx.fillRect(0, HORIZON, W, 30);
  ctx.fillStyle = sea === 2 ? C.sea0 : C.sea2; ctx.fillRect(0, HORIZON + 30, W, H - HORIZON - 30);
  for (let k = 0; k < 70; k++) { const row = k % 10, y = HORIZON + 3 + row * 11, sp = 0.3 + row * 0.25, x = ((k * 53 + tick * sp) % (W + 20)) - 10; ctx.fillStyle = row < 3 ? C.sea4 : sea === 2 ? C.sea3 : C.sea4; ctx.fillRect(W - Math.round(x), y, 3 + (k % 4), 1); if (sea === 2 && k % 5 === 0) { ctx.fillStyle = C.sea5; ctx.fillRect(W - Math.round(x), y - 1, 2, 1); } }
}

/** The leg being sailed, drawn over the whole screen. */
export function drawLeg(ctx: CanvasRenderingContext2D, fl: RunFlow, tick: number): void {
  const leg = fl.sailing!, sea = fl.run.sea, t = Math.min(1, leg.t / SAIL_FRAMES), to = leg.to;
  drawSeaView(ctx, sea, tick);
  // ahead on the horizon, what she sails for, growing as she closes
  const ax = Math.round(W - 70 - t * 40), ay = HORIZON + 2, s = 0.6 + t * 0.9;
  if (to.kind === "storm") { for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? C.steel0 : C.sea0; ctx.fillRect(ax - 40 + k * 6, 40 + k * 3, 70 - k * 4, 8); } for (let k = 0; k < 14; k++) { ctx.fillStyle = C.sea4; ctx.fillRect(ax - 40 + k * 6 + ((tick + k * 3) % 6), 70 + ((tick * 3 + k * 11) % 70), 1, 5); } if ((tick % 90) < 4) { ctx.fillStyle = C.steel3; for (let y = 60; y < HORIZON; y += 6) ctx.fillRect(ax - 10 + ((y * 7) % 9), y, 1, 6); } }
  else if (to.kind === "port") { ctx.fillStyle = C.steel3; ctx.fillRect(ax, ay - 46, 6, 44); ctx.fillStyle = C.red1; ctx.fillRect(ax, ay - 36, 6, 3); ctx.fillRect(ax, ay - 24, 6, 3); ctx.fillStyle = (tick >> 4) % 2 ? C.gold3 : C.gold2; ctx.fillRect(ax + 1, ay - 51, 4, 5); for (let k = 0; k < 8; k++) { const hx = ax - 90 + k * 11, hh = 6 + (k % 3) * 2; ctx.fillStyle = C.steel2; ctx.fillRect(hx, ay - hh - 2, 9, hh); ctx.fillStyle = k % 3 ? C.wood2 : C.red1; ctx.fillRect(hx - 1, ay - hh - 4, 11, 2); } }
  else farShipAt(ctx, ax, ay, s * (to.kind === "flagship" ? 1.5 : 1), to.kind === "flagship" ? 3 : to.kind === "hulk" ? 1 : 2, to.rival ? C.red2 : null, sea); // (a derelict: one mast left)
  // what floats on the leg drifts past her bow until it is hauled in half-way
  const find = legFind(to);
  if (find && !leg.found) { const fx = Math.round(W - 20 - t * 2 * (W - 260)), fy = HORIZON + 48 + Math.round(Math.sin(tick / 9) * 2); ctx.fillStyle = C.ink; ctx.fillRect(fx - 4, fy - 4, 9, 7); ctx.fillStyle = find === "stores" ? C.wood3 : C.steel2; ctx.fillRect(fx - 3, fy - 3, 7, 5); if (find === "wreck" && (tick >> 3) % 3 === 0) { ctx.fillStyle = C.gold3; ctx.fillRect(fx + 2, fy - 2, 1, 1); } ctx.fillStyle = C.sea5; ctx.fillRect(fx - 6, fy + 3, 13, 1); }
  // the hero's ship, pitching on the swell, a bow wave and a wake
  const bob = Math.round(Math.sin(tick / 14) * 2), sx = 110, sy = HORIZON + 66 - 112 + bob;
  ctx.drawImage(heroShip(), sx, sy);
  // her keel in the water: a band of the sea in front of her lower strakes, its crests running past
  ctx.globalAlpha = 0.75; ctx.fillStyle = sea === 2 ? C.sea0 : C.sea2; ctx.fillRect(sx, sy + 103, 150, 12); ctx.globalAlpha = 1;
  ctx.fillStyle = C.sea4; ctx.fillRect(sx + 2, sy + 103, 146, 1);
  for (let k = 0; k < 9; k++) { const life = (tick + k * 11) % 40; ctx.fillStyle = life < 14 ? C.steel3 : C.sea5; ctx.fillRect(sx + 140 + (k % 3) * 3 - (life >> 2), sy + 100 + (k % 4), 3, 1); ctx.fillRect(sx - 4 - life * 2, sy + 108 + (k % 3), 4, 1); }
  // his hearts, as on the chart
  drawHeartsPlate(ctx, fl.run.maxHp);
  drawHearts(ctx, fl.run.hp, fl.run.maxHp, 10, 10);
}

/** A ship ahead: hull, `masts` masts with bellied sails, her pennant (the rival's red), in the sea's far values. */
function farShipAt(ctx: CanvasRenderingContext2D, sx: number, sy: number, k: number, masts: number, pennant: string | null, sea: number): void {
  const body = sea === 2 ? C.sea0 : C.sea1, sail = sea === 1 ? C.steel1 : C.sea2, hw = Math.round(20 * k);
  for (let y = 0; y < Math.round(7 * k); y++) { const inset = Math.round(y * 0.8); ctx.fillStyle = body; ctx.fillRect(sx - hw + inset, sy - Math.round(7 * k) + y, (hw - inset) * 2, 1); }
  for (let m = 0; m < masts; m++) {
    const x = sx - hw + Math.round(((m + 1) * hw * 2) / (masts + 1)), mh = Math.round((m === 1 ? 40 : 32) * k), sw = Math.round(8 * k);
    ctx.fillStyle = body; ctx.fillRect(x, sy - Math.round(7 * k) - mh, 1, mh);
    for (let r = 0; r < Math.round(mh * 0.6); r++) { const belly = Math.round(Math.sin((r / (mh * 0.6)) * Math.PI) * 2 * k); ctx.fillStyle = r === 0 ? C.sea3 : sail; ctx.fillRect(x - sw + belly, sy - Math.round(7 * k) - mh + 4 + r, sw * 2, 1); }
    if (pennant && m === 0) { ctx.fillStyle = pennant; ctx.fillRect(x + 1, sy - Math.round(7 * k) - mh, Math.round(7 * k), Math.max(2, Math.round(3 * k))); }
  }
}
