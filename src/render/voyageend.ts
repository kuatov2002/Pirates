// The end of a won voyage, after the third flagship: no words, no tally. Out of the dark, dusk at sea; the three
// captains he felled come up one by one, each with his own voice (the admiral's horn, the abbot's great bell, the
// commodore's lightning, with its bolt); under them, in two gold frames, the blows he carries home (a blow taken from
// one of them glints down from his emblem; a slot he left empty stays dark); then his ship comes in from the edge under
// the dawn and eases in under the harbour light, which answers; whatever the voyage opened in his log lands in the
// log's own cells, each glinting from where it was won (a flagship's captain, or his ship). Every beat's frame arrives
// first; its picture snaps in whole, with a flash, on the frame its sound plays. A press, once she is in and all has
// landed, takes him home (wonHold). One scale for the scene, one for the icons.
import type { RunFlow } from "../ui/runflow.ts";
import { END, endUnlocks, unlockLands } from "../ui/runflow.ts";
import { TROPHY_ICONS, ICON_COLORS } from "./icons.ts";
import { TROPHY_SLOTS, CAPTAIN_OF } from "../data/trophies.ts";
import type { Unlock } from "../data/journal.ts";
import { drawUnlock } from "./journal.ts";
import { C } from "./scene.ts";
import { W, H } from "./screen.ts";

const CAPTAINS = ["anchor", "censer", "rod"] as const; // one blow of each captain: his emblem here
const DEED_CAPTAIN: Record<string, number> = { flagship: 0, skerries: 1, voyage: 2 }; // a flagship's deed glints from her captain
const ICON = 3, LIGHT_X = W - 46, HORIZON = 160, FRAME = 27, SUN_X = W - 120;

/** Where each beat sits: a captain's emblem, a carried blow's frame, a cell of what was opened (n of them). */
export const captainBox = (i: number) => ({ x: W / 2 - 73 + i * 60, y: 30, size: FRAME });
export const carriedBox = (i: number) => ({ x: W / 2 - 34 + i * 40, y: 76, size: FRAME });
export function unlockBox(i: number, n: number) {
  // up to four: one row at 3x on the horizon; more (a first win after many voyages unopened) would run into the sun
  // and his ship: then rows of five at 2x out on the water, clear of the sun's road
  if (n <= 4) { const size = 14 * ICON + 4, gap = 8; return { x: Math.round(W / 2 - (n * (size + gap) - gap) / 2) + i * (size + gap), y: HORIZON - 4 - size, size, s: ICON }; }
  const size = 14 * 2 + 4, gap = 8, row = Math.floor(i / 5), inRow = Math.min(5, n - row * 5), k = i % 5;
  return { x: Math.round(W / 2 - 24 - (inRow * (size + gap) - gap) / 2) + k * (size + gap), y: HORIZON + 14 + row * (size + gap), size, s: 2 };
}

function pixels(ctx: CanvasRenderingContext2D, rows: readonly string[], x: number, y: number, scale = 1) {
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = ICON_COLORS[row[i]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + i * scale, y + j * scale, scale, scale); } } });
}
function frame(ctx: CanvasRenderingContext2D, x: number, y: number, rim: string, size = FRAME, fill: string = C.sea0) {
  ctx.fillStyle = C.ink; ctx.fillRect(x - 2, y - 2, size + 4, size + 4); ctx.fillStyle = rim; ctx.fillRect(x - 1, y - 1, size + 2, size + 2); ctx.fillStyle = fill; ctx.fillRect(x, y, size, size);
}
/** A beat landing: its frame filled with light for 2 frames, then a gold line above and below it for 6. */
function land(ctx: CanvasRenderingContext2D, x: number, y: number, since: number, size = FRAME, light: string = C.gold3) {
  if (since < 2) { ctx.fillStyle = light; ctx.fillRect(x, y, size, size); }
  if (since < 6) { ctx.fillStyle = C.gold3; ctx.fillRect(x - 3, y - 3, size + 6, 1); ctx.fillRect(x - 3, y + size + 2, size + 6, 1); }
}
/** A frame arriving before its beat: sliding down 8 px into place (opaque: a translucent frame read olive on the gold). */
const arriving = (t: number, beat: number) => Math.max(0, Math.round(((beat - t) / END.rise) * 8));
/** A star of light on its way from (fx, fy) to (tx, ty), u of the way; `bow`: px its path bends out to the side
 * (round what lies between, so it never seems to come from that). */
function star(ctx: CanvasRenderingContext2D, fx: number, fy: number, tx: number, ty: number, u: number, bow = 0) {
  const cx = (fx + tx) / 2 + bow, cy = (fy + ty) / 2, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
  const gx = Math.round(a * fx + b * cx + c * tx), gy = Math.round(a * fy + b * cy + c * ty);
  ctx.fillStyle = C.gold2; ctx.fillRect(gx - 1, gy - 3, 3, 7); ctx.fillRect(gx - 3, gy - 1, 7, 3); ctx.fillStyle = C.gold3; ctx.fillRect(gx - 1, gy - 1, 3, 3);
}
/** The bounds of an unlock's picture at 1x, to centre it in its cell. */
function bounds(u: Unlock, keepsake: RunFlow["keepsake"]) {
  let x0 = 99, y0 = 99, x1 = 0, y1 = 0;
  const rec = { fillStyle: "", fillRect: (x: number, y: number, w: number, h: number) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); } };
  drawUnlock(rec as unknown as CanvasRenderingContext2D, u, keepsake, 0, 0);
  return { x0, y0, w: x1 - x0, h: y1 - y0 };
}
/** His ship at 2× (each of her pixels two of the scene's), her waterline at y: hull strakes, mast and yard, sail (white
 * by day, grey by night), pennant; the hero on her bow, his blade raised (lowered and raised again as she rocks in). */
function drawHomeShip(ctx: CanvasRenderingContext2D, x: number, y: number, day: boolean, arrived: boolean, tick: number) {
  const P = (dx: number, dy: number, col: string, w = 1, h = 1) => { ctx.fillStyle = col; ctx.fillRect(x + dx * 2, y + dy * 2, w * 2, h * 2); };
  for (let dx = -12; dx <= 12; dx++) P(dx, -1, C.ink);
  for (let r = 0; r < 3; r++) { const half = 12 - r * 2; P(-half, r, C.ink); P(half, r, C.ink); P(-half + 1, r, r === 0 ? C.wood3 : C.wood2, half * 2 - 1); }
  P(-5, 3, C.ink, 11);
  P(0, -18, C.ink, 1, 17); P(-7, -15, C.ink, 15);
  P(-7, -14, C.ink, 14, 9); P(-6, -14, day ? C.wood4 : C.steel1, 12, 8); P(-6, -14, C.wood3, 12);
  P(1, -19, C.red2, 4, 1); P(1, -18, C.red1, 3, 1); // his pennant
  // the hero on the bow: red cap, coat, legs braced; his blade up, and up again as she comes in
  const raised = arrived || (tick >> 4) % 3 !== 0;
  P(8, -7, C.red2, 2); P(8, -6, C.ink, 2); P(7, -5, C.sea4, 3, 3); P(7, -2, C.ink, 1); P(9, -2, C.ink, 1);
  if (raised) { P(10, -6, C.steel2); P(11, -8, C.steel3, 1, 2); P(12, -11, C.steel3, 1, 3); P(11, -7, C.gold2); }
  else { P(10, -4, C.steel2); P(11, -4, C.steel3, 3); }
  if (!arrived) { ctx.fillStyle = C.sea4; ctx.fillRect(x - 36, y + 3, 10, 1); ctx.fillRect(x - 48, y + 5, 8, 1); } // her wake
}
/** Gulls over the harbour once it is light: three wheeling over the headland. */
function gulls(ctx: CanvasRenderingContext2D, tick: number) {
  for (let k = 0; k < 3; k++) {
    const a = tick / (40 + k * 9) + k * 2.1, gx = Math.round(LIGHT_X - 30 + Math.cos(a) * (26 + k * 8)), gy = Math.round(HORIZON - 70 + Math.sin(a * 1.3) * 10 + k * 6), up = (tick >> 3) % 2 === k % 2;
    ctx.fillStyle = C.steel3; ctx.fillRect(gx - 2, gy + (up ? 0 : 1), 2, 1); ctx.fillRect(gx + 1, gy + (up ? 0 : 1), 2, 1); ctx.fillStyle = C.ink; ctx.fillRect(gx, gy + 1, 1, 1);
  }
}
/** Where his ship is at end-frame t: from just off the left edge, easing in under the light (null before she sails). */
export function shipAt(t: number): number | null {
  if (t < END.ship) return null;
  const u = Math.min(1, (t - END.ship) / END.sail), ease = 1 - (1 - u) * (1 - u) * (1 - u);
  return Math.round(-30 + ease * (LIGHT_X - 34 + 30));
}

export function drawVoyageEnd(ctx: CanvasRenderingContext2D, fl: RunFlow, tick: number): void {
  const t = fl.endT, dawn = Math.min(1, Math.max(0, (t - END.dawn) / END.sail)), inAt = END.ship + END.sail, arrived = t >= inAt;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // the sky: dusk navy warming to dawn
  ctx.fillStyle = C.sea0; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = dawn * 0.55; ctx.fillStyle = C.sea2; ctx.fillRect(0, 0, W, HORIZON); ctx.globalAlpha = 1;
  // the glow: opaque bands that climb as the dawn comes (gold on the water's edge, then gold1, then rose in alternate
  // rows; thin, so the sun stands out of it), and brighter under the sun itself, so it is a glow, not a banner
  for (let y = 0; y < 24; y += 2) if (dawn * 26 > y + 2 && (y < 10 || (y / 2) % 2 === 0)) {
    ctx.fillStyle = y < 4 ? C.gold2 : y < 10 ? C.gold1 : C.red2; ctx.fillRect(0, HORIZON - 2 - y, W, 2);
    if (y < 10) { const wd = 120 - y * 10; ctx.fillStyle = y < 4 ? C.gold3 : C.gold2; ctx.fillRect(SUN_X - wd / 2, HORIZON - 2 - y, wd, 2); }
  }
  // the sun up out of the sea: red-rimmed while it is low, gold as it climbs
  const sy = HORIZON + 14 - Math.round(dawn * 52), low = dawn < 0.5;
  for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const r = x * x + y * y; if (r > 121 || sy + y >= HORIZON) continue; ctx.fillStyle = r > 72 ? (low ? C.red2 : C.gold1) : r > 40 ? C.gold2 : C.gold3; ctx.fillRect(SUN_X + x, sy + y, 1, 1); }
  // the sea, its swell catching the light, and the sun's road on it
  ctx.fillStyle = C.sea1; ctx.fillRect(0, HORIZON, W, H - HORIZON);
  for (let k = 0; k < 40; k++) { const x = (k * 53 + Math.floor(tick / 3) * (k % 2 ? 1 : -1)) % W, y = HORIZON + 4 + ((k * 17) % 100); ctx.fillStyle = k % 3 ? C.sea2 : dawn > 0.4 ? C.gold1 : C.sea3; ctx.fillRect((x + W) % W, y, 3 + (k % 4), 1); }
  if (dawn > 0.3) { ctx.fillStyle = C.gold2; for (let k = 0; k < 12; k++) if ((k + (tick >> 4)) % 3) ctx.fillRect(SUN_X - 8 + ((k * 7) % 18), HORIZON + 3 + k * 3, 5 + (k % 3) * 4, 1); }
  // the harbour: a low headland, its quay and its light (flashing gold; as she comes in under it, it answers in rays)
  ctx.fillStyle = C.ink; ctx.fillRect(LIGHT_X - 22, HORIZON - 8, W - LIGHT_X + 22, 10); ctx.fillRect(LIGHT_X - 3, HORIZON - 30, 6, 22);
  const answer = arrived && t - inAt < 40;
  ctx.fillStyle = answer ? C.steel3 : (tick >> 4) % 2 ? C.gold3 : C.gold2; ctx.fillRect(LIGHT_X - 2, HORIZON - 34, 4, 4);
  if (answer) for (let k = 0; k < 6; k++) { const g = t - inAt, ang = k * 1.05 + g * 0.05, r = 4 + g * 0.6; if (g < 30) { ctx.fillStyle = k % 2 ? C.gold3 : C.gold2; ctx.fillRect(Math.round(LIGHT_X + Math.cos(ang) * r), Math.round(HORIZON - 32 + Math.sin(ang) * r * 0.6), 1, 1); } } // (sparks off the light as it answers)
  if (answer && (t - inAt) % 8 < 5) { ctx.fillStyle = C.gold3; ctx.fillRect(LIGHT_X - 14, HORIZON - 32, 10, 1); ctx.fillRect(LIGHT_X + 4, HORIZON - 32, 10, 1); ctx.fillRect(LIGHT_X - 9, HORIZON - 36, 5, 1); ctx.fillRect(LIGHT_X + 4, HORIZON - 36, 5, 1); }
  // the captains he felled, one by one: each frame arrives, then his emblem snaps in with his voice
  CAPTAINS.forEach((id, i) => {
    const beat = END.captain + i * END.gap; if (t < beat - END.rise) return;
    const b = captainBox(i), y = b.y - arriving(t, beat);
    frame(ctx, b.x, y, C.gold0);
    if (t < beat) return;
    pixels(ctx, TROPHY_ICONS[id], b.x, y, ICON);
    land(ctx, b.x, y, t - beat, FRAME, i === 2 ? C.steel3 : C.gold3);
    // the commodore's voice is lightning: it comes down out of the sky onto his frame, as his rod's did on the deck
    if (i === 2 && t - beat < 5) {
      let x = b.x + 13;
      // a 2 px core in a 1 px edge, jagging 3 px aside every 5 rows
      for (let yy = 0; yy < y - 2; yy += 5) {
        const nx = x + ((yy / 5) % 2 ? -3 : 3);
        for (let r = 0; r < 5; r++) { const px = Math.round(x + ((nx - x) * r) / 5); ctx.fillStyle = C.steel1; ctx.fillRect(px - 1, yy + r, 4, 1); ctx.fillStyle = C.steel3; ctx.fillRect(px, yy + r, 2, 1); }
        x = nx;
      }
    }
  });
  // what he carries home: two frames, the same size as theirs, his blows in gold (a slot he left empty stays dark)
  if (t >= END.carried - END.rise) for (let i = 0; i < TROPHY_SLOTS; i++) {
    const id = fl.build.trophies[i], b = carriedBox(i), y = b.y - arriving(t, END.carried);
    frame(ctx, b.x, y, id ? C.gold2 : C.wood0);
    if (!id) continue;
    // taken from one of them: a glint runs down from his emblem, and the blow is there only once it lands
    const own = CAPTAIN_OF[id], lands = END.carried + (own === undefined ? 0 : END.glint);
    if (t >= lands) { pixels(ctx, TROPHY_ICONS[id], b.x, y, ICON); land(ctx, b.x, y, t - lands); }
    else if (own !== undefined && t >= END.carried) { const c = captainBox(own); star(ctx, c.x + 13, c.y + 28, b.x + 13, b.y + 13, (t - END.carried) / END.glint); }
  }
  // his ship: in from the edge, easing in under the light, in the hull and sail of his ship on the chart at twice the
  // scene's pixel, and the hero on her bow with his blade up (the voyage's last picture is his: sakurai #095)
  const sx = shipAt(t);
  if (sx !== null) {
    const y = HORIZON + 2 + Math.round(Math.sin(tick / 18)), x = sx;
    drawHomeShip(ctx, x, y, dawn > 0.3, arrived, tick);
  }
  if (dawn > 0.3) gulls(ctx, tick);
  // what the voyage opened in his log: the log's own cells (wood rim, as on its page) rise as she comes in; each one's
  // glint comes from where it was won (a flagship's captain, or his ship) and the thing snaps in with the log's sound
  const opened = endUnlocks(fl), cellsAt = inAt + END.rise;
  if (opened.length && t >= inAt) opened.forEach((e, i) => {
    const b = unlockBox(i, opened.length), y = b.y + Math.round(Math.max(0, cellsAt - t) / END.rise * 10), at = unlockLands(i);
    frame(ctx, b.x, y, C.wood3, b.size, C.sea2);
    if (t >= at) {
      const bd = bounds(e.unlock, fl.keepsake), ox = Math.floor((14 - bd.w) / 2) - bd.x0, oy = Math.floor((14 - bd.h) / 2) - bd.y0;
      ctx.setTransform(b.s, 0, 0, b.s, b.x + 2 + ox * b.s, y + 2 + oy * b.s); drawUnlock(ctx, e.unlock, fl.keepsake, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0);
      land(ctx, b.x, y, t - at, b.size);
    } else if (t >= at - END.glint) {
      const c = DEED_CAPTAIN[e.id], from = c === undefined ? { x: (shipAt(t) ?? LIGHT_X - 34), y: HORIZON - 12 } : { x: captainBox(c).x + 13, y: captainBox(c).y + 28 };
      star(ctx, from.x, from.y, b.x + b.size / 2, b.y + b.size / 2, (t - (at - END.glint)) / END.glint, c === undefined ? 0 : b.x + b.size / 2 < W / 2 ? -60 : 60); // (out round the blows he carries)
    }
  });
  // out of the dark: the fight's last frame gives way to the sea
  if (t < END.fade) { ctx.globalAlpha = 1 - t / END.fade; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}
