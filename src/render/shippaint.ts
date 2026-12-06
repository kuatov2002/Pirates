// Paints a generated ship once into a canvas the size of its level: hull in cutaway (holds lit dark inside), raised
// decks, the main deck with hatches, masts with yards and furled sails, shrouds, crates. Same palette and density
// rules as the duel deck: the things you stand on and use read brightest.
import type { Level } from "../data/arena.ts";
import type { ShipLayout } from "../sim/shipgen.ts";
import { DECK_Y } from "../sim/shipgen.ts";
import { HOLD_FLOOR, DECK_THICK, WATERLINE } from "../data/modules.ts";
import { C } from "./scene.ts";
import type { SeaId } from "../data/seas.ts";

const WATER = DECK_Y + WATERLINE; // the sea's surface along the hull (the sim's level.seaY)

// each ship type reads differently from across the water: hull wood, sails, trim, pennant
const STYLE = {
  merchant: { hull: C.wood2, line: C.wood1, lip: C.wood4, sail: [C.steel3, C.steel2], trim: null, pennant: C.gold2, belly: 0 },
  warship: { hull: C.wood1, line: C.wood0, lip: C.gold2, sail: [C.steel3, C.steel2], trim: C.gold1, pennant: C.red2, belly: 0 },
  fireship: { hull: C.ink, line: C.wood0, lip: C.wood1, sail: [C.steel1, C.steel0], trim: null, pennant: C.steel1, belly: 0 },
  cog: { hull: C.wood2, line: C.wood0, lip: C.wood3, sail: [C.wood4, C.wood3], trim: null, pennant: C.green2, belly: 10 },
  ghost: { hull: C.green0, line: C.ink, lip: C.green1, sail: [C.sea4, C.sea3], trim: null, pennant: C.sea5, belly: 0 },
} as const;

/** Sail colours for a level's yards (the presenter draws yards live: they can come down). */
export function SAIL(level: Level): readonly [string, string] {
  return level.ship ? STYLE[level.ship.type].sail : [C.steel3, C.steel2];
}

const onYard = (level: Level, x0: number, x1: number, y: number) => (level.yards ?? []).some((d) => Math.abs(d.y - y) < 8 && x0 >= d.x0 - 6 && x1 <= d.x1 + 6);

function rect(ctx: CanvasRenderingContext2D, c: string, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function planks(ctx: CanvasRenderingContext2D, x0: number, x1: number, y0: number, y1: number, base: string, line: string) {
  rect(ctx, base, x0, y0, x1 - x0, y1 - y0);
  for (let y = y0 + 5; y < y1; y += 5) rect(ctx, line, x0, y, x1 - x0, 1);
  for (let y = y0; y < y1; y += 5) for (let x = x0 + ((y * 7) % 23); x < x1; x += 29) rect(ctx, line, x, y, 1, 5);
}

export function paintShip(level: Level, L: ShipLayout): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = level.w;
  cv.height = level.h;
  const ctx = cv.getContext("2d")!;
  // sky, sea and the waterline are drawn live (paintSea, paintWaterline): when the ship settles by one end they tilt

  const deckTop = DECK_Y, holdFloor = DECK_Y + HOLD_FLOOR, x0 = level.left, x1 = level.right;
  const st = STYLE[L.type];
  // hull: outer planking below the deck, tapering at bow and stern to the keel (a cog bellies out)
  ctx.fillStyle = st.hull;
  ctx.beginPath();
  ctx.moveTo(x0 - 6 - st.belly, deckTop - 10);
  ctx.lineTo(x1 + 6 + st.belly, deckTop - 10);
  ctx.lineTo(x1 - 10 + st.belly, holdFloor + 16);
  ctx.lineTo(x0 + 14 - st.belly, holdFloor + 16);
  ctx.closePath();
  ctx.fill();
  for (let y = deckTop - 6; y < holdFloor + 16; y += L.type === "cog" ? 9 : 6) rect(ctx, st.line, x0 - 6 + (y - deckTop) * 0.2, y, x1 - x0 + 12 - (y - deckTop) * 0.5, 1);
  rect(ctx, st.lip, x0 - 6 - st.belly, deckTop - 10, x1 - x0 + 12 + st.belly * 2, 1);
  // a warship's gun deck: a gold strake and a row of ports
  if (st.trim) {
    rect(ctx, st.trim, x0, deckTop + 18, x1 - x0, 2);
    for (let x = x0 + 40; x < x1 - 30; x += 46) { rect(ctx, C.ink, x, deckTop + 22, 8, 7); rect(ctx, st.trim, x - 1, deckTop + 21, 10, 1); }
  }
  // a ghost ship's hull is eaten through in places, sea-green light in the gaps
  if (L.type === "ghost") for (let x = x0 + 30; x < x1 - 20; x += 57) { rect(ctx, C.ink, x, deckTop + 30 + (x % 17), 9, 5); rect(ctx, C.sea4, x + 3, deckTop + 32 + (x % 17), 3, 1); }
  // cutaway holds: dark interior, ribs, a lit floor
  for (const s of L.sections) if (s.below) {
    rect(ctx, C.wood0, s.x0, deckTop + DECK_THICK, s.x1 - s.x0, HOLD_FLOOR - DECK_THICK);
    for (let x = s.x0 + 10; x < s.x1; x += 24) rect(ctx, C.ink, x, deckTop + DECK_THICK, 2, HOLD_FLOOR - DECK_THICK);
    rect(ctx, C.ink, s.x0, deckTop + DECK_THICK, s.x1 - s.x0, 2);
  }

  // masts behind everything that stands on deck: a pole from the deck to above the top yard, sails under yards
  for (const s of L.sections) if (s.kind === "mast") {
    const yards = level.platforms.filter((p) => p.x0 >= s.x0 && p.x1 <= s.x1 && p.y < deckTop - 60);
    const top = Math.min(...yards.map((p) => p.y), deckTop - 90) - 40, mx = Math.round((s.x0 + s.x1) / 2);
    rect(ctx, C.wood1, mx - 3, top, 7, deckTop - top);
    rect(ctx, C.wood2, mx - 3, top, 2, deckTop - top);
    rect(ctx, C.wood0, mx + 3, top, 1, deckTop - top);
    for (const y of yards) if (!onYard(level, y.x0, y.x1, y.y)) for (let x = y.x0 - 4; x < y.x1 + 4; x++) {
      if (L.type === "ghost" && (x * 13) % 7 < 2) continue; // tattered
      const sag = 3 + Math.round(Math.sin((x - y.x0) / 9) * 1.5);
      rect(ctx, x % 9 === 0 ? st.sail[1] : st.sail[0], x, y.y + 5, 1, sag);
      rect(ctx, C.steel1, x, y.y + 5 + sag, 1, 1);
    }
    // a pennant at the masthead in the ship's colour
    for (let i = 0; i < 5; i++) rect(ctx, st.pennant, mx + 1 + i * 3, top + 2 + (i % 2), 3, 4 - Math.floor(i / 2));
  }
  // shrouds: rope ladders from the rail to the lowest yard
  ctx.strokeStyle = C.wood0;
  ctx.lineWidth = 1;
  for (const r of L.shrouds) {
    ctx.beginPath(); ctx.moveTo(r.x0 + 0.5, r.y0 + 0.5); ctx.lineTo(r.x1 + 0.5, r.y1 + 0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x0 + 6.5, r.y0 + 0.5); ctx.lineTo(r.x1 + 4.5, r.y1 + 0.5); ctx.stroke();
    for (let k = 1; k < 8; k++) { const t = k / 8; rect(ctx, C.wood0, r.x0 + (r.x1 - r.x0) * t, r.y0 + (r.y1 - r.y0) * t, 6 - t * 2, 1); }
  }
  // the low bulwark along the open deck, behind the fighters
  rect(ctx, C.wood0, x0, deckTop - 16, x1 - x0, 16);
  rect(ctx, C.wood1, x0, deckTop - 16, x1 - x0, 3);
  for (let x = x0 + 6; x < x1; x += 32) rect(ctx, C.wood1, x, deckTop - 13, 2, 13);

  // solids: raised decks and castles get plank faces and a bright lip; crates in holds read as boxes
  for (const b of level.solids) {
    const w = b.x1 - b.x0, h = b.y1 - b.y0;
    if (b.y0 >= deckTop && b.y1 <= deckTop + DECK_THICK + 0.5) { planks(ctx, b.x0, b.x1, b.y0, b.y1, C.wood2, C.wood1); rect(ctx, C.wood4, b.x0, b.y0, w, 1); continue; } // main deck
    if (b.y0 >= deckTop && h > 40) continue; // solid hull below a section: already painted
    if (b.y0 >= holdFloor - 0.5) { planks(ctx, b.x0, b.x1, b.y0, b.y1, C.wood1, C.wood0); rect(ctx, C.wood3, b.x0, b.y0, w, 1); continue; } // hold floor
    if (b.y0 > deckTop) { // crates in a hold
      rect(ctx, C.wood2, b.x0, b.y0, w, h); rect(ctx, C.ink, b.x0, b.y0, w, 1); rect(ctx, C.ink, b.x0, b.y0, 1, h); rect(ctx, C.ink, b.x1 - 1, b.y0, 1, h);
      for (let y = b.y0 + 13; y < b.y1; y += 14) rect(ctx, C.wood1, b.x0 + 1, y, w - 2, 1);
      rect(ctx, C.wood4, b.x0 + 1, b.y0 + 1, w - 2, 1);
      continue;
    }
    planks(ctx, b.x0, b.x1, b.y0, b.y1, C.wood2, C.wood1); // a raised deck above the main one
    rect(ctx, C.wood4, b.x0, b.y0, w, 1);
    rect(ctx, C.ink, b.x0, b.y0, 1, h); rect(ctx, C.ink, b.x1 - 1, b.y0, 1, h);
  }
  // hatch frames and rotten holes
  for (const h of L.hatches) { rect(ctx, C.ink, h.x0 - 1, deckTop, 1, DECK_THICK); rect(ctx, C.ink, h.x1, deckTop, 1, DECK_THICK); rect(ctx, C.wood3, h.x0 - 3, deckTop - 1, 3, 1); rect(ctx, C.wood3, h.x1, deckTop - 1, 3, 1); }
  for (const h of L.holes) { rect(ctx, C.ink, h.x0, deckTop, 1, DECK_THICK); rect(ctx, C.ink, h.x1 - 1, deckTop, 1, DECK_THICK); }
  // one-way decks and yards: beams with a lit top
  for (const p of level.platforms) {
    if (onYard(level, p.x0, p.x1, p.y)) continue; // drawn live
    rect(ctx, C.wood1, p.x0, p.y, p.x1 - p.x0, 4);
    rect(ctx, C.wood3, p.x0, p.y, p.x1 - p.x0, 1);
    rect(ctx, C.wood0, p.x0, p.y + 4, p.x1 - p.x0, 1);
  }
  for (const a of level.anchors) if (!onYard(level, a.x, a.x, a.y)) { rect(ctx, C.gold1, a.x - 2, a.y - 3, 5, 1); rect(ctx, C.gold1, a.x - 2, a.y - 2, 1, 3); rect(ctx, C.gold1, a.x + 2, a.y - 2, 1, 3); rect(ctx, C.gold2, a.x - 1, a.y - 3, 2, 1); }
  return cv;
}

/** A band that runs level across the world: on screen it tilts against a ship settling by one end. */
function band(ctx: CanvasRenderingContext2D, c: string, x0: number, x1: number, y: number, h: number, cx: number, tan: number) {
  ctx.fillStyle = c;
  if (tan === 0) { ctx.fillRect(x0, y, x1 - x0, h); return; }
  for (let x = x0; x < x1; x += 2) ctx.fillRect(x, Math.round(y - (x - cx) * tan), 2, h);
}

/** Sky and open sea behind the ship, over the visible span x0..x1. The horizon tilts with the ship's list. */
export function paintSea(ctx: CanvasRenderingContext2D, level: Level, x0: number, x1: number, angle: number, sea?: SeaId, tick = 0, bell = 0): void {
  const tan = Math.tan(angle), cx = (level.left + level.right) / 2, pad = Math.ceil(Math.abs(tan) * level.w) + 4;
  ctx.fillStyle = C.sky; ctx.fillRect(x0, -pad, x1 - x0, 110 + pad * 2);
  for (let i = 0; i < 6; i += 2) band(ctx, C.sea5, x0, x1, 104 + i, 1, cx, tan);
  band(ctx, C.sea5, x0, x1, 110, 40, cx, tan);
  band(ctx, C.sea3, x0, x1, 150, 20, cx, tan);
  band(ctx, C.sea4, x0, x1, 150, 1, cx, tan);
  band(ctx, C.sea2, x0, x1, 170, level.h - 170 + pad, cx, tan);
  if (sea === "skerries") { paintSkerries(ctx, level, x0, x1, tan, cx, pad, tick, bell); return; }
  if (sea === "strait") { paintStrait(ctx, level, x0, x1, tan, cx, pad, tick, bell); return; }
  // far ships on the horizon: hull, masts and two sails in two values, a few per ship's seed, drifting at a fifth of
  // the camera's pace so they read as far off
  const seed = level.ship?.seed ?? 1, par = x0 * 0.8;
  for (let k = 0; k < 3; k++) {
    const sx = Math.round(par + ((seed * 97 + k * 211) % 520) - 20), big = (seed + k) % 3 === 0 ? 1 : 0;
    if (sx + 24 < x0 || sx - 24 > x1) continue;
    const sy = 150 + Math.round(-(sx - cx) * tan) - 2;
    rect(ctx, C.sea1, sx - 18 - big * 4, sy - 4, 36 + big * 8, 5); rect(ctx, C.sea1, sx - 14, sy - 6, 6, 2);
    rect(ctx, C.sea1, sx - 1, sy - 30 - big * 6, 1, 26 + big * 6); rect(ctx, C.sea1, sx + 9, sy - 22, 1, 18);
    rect(ctx, C.sea2, sx - 9, sy - 27 - big * 6, 16, 10 + big * 4); rect(ctx, C.sea2, sx + 3, sy - 19, 12, 8);
  }
}

/** The Fog Skerries behind the ship: a grey veil over the sky, low rock islets with a few pines, one of them with
 * a monastery and its belfry (a glint in the belfry while its bell tolls), and fog banks drifting across their feet.
 * All of it behind the hull and in sea and steel values only, so nothing here competes with a fighter. */
function paintSkerries(ctx: CanvasRenderingContext2D, level: Level, x0: number, x1: number, tan: number, cx: number, pad: number, tick: number, bell: number) {
  ctx.globalAlpha = 0.45; ctx.fillStyle = C.steel2; ctx.fillRect(x0, -pad, x1 - x0, 150 + pad); ctx.globalAlpha = 1;
  const seed = level.ship?.seed ?? 1, par = x0 * 0.8;
  const horizon = (x: number) => 150 + Math.round(-(x - cx) * tan);
  // the islets: humps of rock, the nearer ones a value darker, at a fifth of the camera's pace like the far ships
  for (let k = 0; k < 4; k++) {
    const sx = Math.round(par + (k === 1 ? SKERRY_MONASTERY : ((seed * 61 + k * 149) % 480) - 10)), wd = 34 + ((seed + k * 7) % 4) * 10, ht = 9 + ((seed + k) % 3) * 4;
    if (sx + wd < x0 || sx - wd > x1) continue;
    const base = horizon(sx) + 1, rock = k % 2 ? C.sea1 : C.steel1;
    for (let y = 0; y < ht; y++) { const half = Math.round((wd / 2) * Math.sqrt(1 - y / ht)); rect(ctx, rock, sx - half, base - y - 1, half * 2, 1); }
    // pines along the crown: dark wedges
    for (let i = 0; i < 3 + (k % 2); i++) {
      const px = sx - wd / 4 + i * 7 + ((seed + i) % 3), top = base - ht - 5 - ((i + k) % 3) * 2;
      if (k === 1 && Math.abs(px - sx) < 10) continue; // the monastery stands there
      for (let y = 0; y < base - ht + 2 - top; y++) rect(ctx, C.green0, px - Math.floor(y / 3), top + y, 1 + 2 * Math.floor(y / 3), 1);
    }
    if (k === 1) {
      // the monastery: a chapel with a pitched roof, and a belfry with its spire; the bell's mouth glints as it tolls
      const by = base - ht;
      rect(ctx, C.steel0, sx - 8, by - 9, 14, 9); for (let y = 0; y < 4; y++) rect(ctx, C.steel0, sx - 9 + y, by - 13 + y, 16 - 2 * y, 1);
      rect(ctx, C.steel0, sx + 6, by - 20, 6, 20); for (let y = 0; y < 6; y++) rect(ctx, C.steel0, sx + 9 - Math.floor(y / 2), by - 26 + y, 1 + 2 * Math.floor(y / 2), 1);
      rect(ctx, bell > 0 && (bell >> 3) % 2 === 0 ? C.gold2 : C.ink, sx + 8, by - 18, 2, 3);
      rect(ctx, C.steel1, sx - 5, by - 6, 2, 3); rect(ctx, C.steel1, sx - 1, by - 6, 2, 3); // two lit slits of windows
    }
  }
  // fog banks over the islets' feet and the horizon, drifting slowly downwind; a thinner layer higher up
  for (let k = 0; k < 6; k++) {
    const lane = k % 3, w = 70 + ((seed + k * 13) % 5) * 16, y = (lane === 2 ? 118 : 141 + lane * 6) + ((seed + k) % 3);
    const drift = (tick * (0.05 + lane * 0.03)) % (x1 - x0 + w * 2), x = x0 + ((((seed * 31 + k * 97) % 480) + drift) % (x1 - x0 + w * 2)) - w;
    ctx.globalAlpha = lane === 2 ? 0.4 : 0.7;
    for (let r = 0; r < 7; r++) { const inset = Math.abs(r - 3) * 8; rect(ctx, r < 2 ? C.steel3 : C.sea5, x + inset, y - 2 + r - Math.round((x + w / 2 - cx) * tan), w - inset * 2, 1); }
    ctx.globalAlpha = 1;
  }
  // and a haze lying on the water at the horizon, the whole way across
  ctx.globalAlpha = 0.45; band(ctx, C.sea5, x0, x1, 146, 8, cx, tan); ctx.globalAlpha = 0.25; band(ctx, C.sea5, x0, x1, 154, 6, cx, tan); ctx.globalAlpha = 1;
}
/** The Storm Strait behind the ship: a low lid of cloud scudding across, the haze gone a cold green, whitecaps
 * breaking on the swell, men-of-war on the horizon with their rows of ports; now and then lightning far off (flash:
 * frames left of it), the sky lit and a bolt to the sea. Behind the hull and in dark values: the fighters on the
 * yards stay lighter than all of it. */
function paintStrait(ctx: CanvasRenderingContext2D, level: Level, x0: number, x1: number, tan: number, cx: number, pad: number, tick: number, flash: number) {
  ctx.globalAlpha = 0.4; ctx.fillStyle = C.steel1; ctx.fillRect(x0, -pad, x1 - x0, 150 + pad); ctx.globalAlpha = 1;
  ctx.globalAlpha = 0.35; band(ctx, C.sea3, x0, x1, 112, 38, cx, tan); ctx.globalAlpha = 1;
  const seed = level.ship?.seed ?? 1, span = x1 - x0;
  // the cloud: ragged dark rows driven across, the lower ones faster
  // (the lid itself heavy at the top, where nobody climbs; thinning down towards the yards and the horizon)
  for (let y = 0; y < 34; y += 2) { ctx.globalAlpha = 0.5 * (1 - y / 34); ctx.fillStyle = C.sea0; ctx.fillRect(x0, y - pad, span, 2 + (y === 0 ? pad : 0)); }
  ctx.globalAlpha = 1;
  for (let k = 0; k < 12; k++) {
    const y = 2 + k * 7 + ((seed + k * 5) % 5), w = 100 + ((seed * 7 + k * 31) % 6) * 20, speed = 0.25 + (k % 3) * 0.15;
    const x = x0 + ((((seed * 41 + k * 113) % 520) + tick * speed) % (span + w * 2)) - w;
    ctx.globalAlpha = k < 5 ? 0.6 : 0.4;
    for (let r = 0; r < 6; r++) { const inset = Math.abs(r - 2.5) * 10 + ((k + r) % 2) * 4; rect(ctx, r < 2 ? C.steel0 : C.sea0, x + inset, y + r, w - inset * 2, 1); }
    ctx.globalAlpha = 1;
  }
  // men-of-war on the horizon: a long hull with a row of ports, three masts, close-reefed
  const par = x0 * 0.8;
  for (let k = 0; k < 2; k++) {
    const sx = Math.round(par + ((seed * 89 + k * 233) % 500) - 10);
    if (sx + 30 < x0 || sx - 30 > x1) continue;
    const sy = 150 + Math.round(-(sx - cx) * tan) - 2;
    rect(ctx, C.sea0, sx - 26, sy - 6, 52, 7); rect(ctx, C.sea0, sx - 22, sy - 9, 14, 3); rect(ctx, C.sea0, sx + 14, sy - 8, 10, 2);
    for (let i = 0; i < 8; i++) rect(ctx, C.steel1, sx - 21 + i * 6, sy - 4, 2, 1);
    for (const [mx, mh] of [[-12, 30], [2, 36], [15, 26]] as const) { rect(ctx, C.sea0, sx + mx, sy - 6 - mh, 1, mh); rect(ctx, C.sea1, sx + mx - 5, sy - 2 - mh, 11, 3); }
  }
  // whitecaps on the swell: short bright dashes that break and fade
  for (let k = 0; k < 28; k++) {
    const life = (tick + k * 23) % 90; if (life > 40) continue;
    const x = x0 + ((k * 67 + Math.floor((tick + k * 23) / 90) * 151) % Math.max(1, span)), y = 152 + ((k * 13) % 16) + Math.round(-(x - cx) * tan);
    ctx.globalAlpha = life < 10 ? 0.9 : 0.9 - (life - 10) / 34; rect(ctx, C.sea5, x, y, 3 + (k % 3), 1); ctx.globalAlpha = 1;
  }
  if (flash > 0) {
    // the far strike: the sky lit for a moment, a thin bolt from the cloud to the sea at a fixed spot of the horizon
    ctx.globalAlpha = Math.min(0.5, flash / 12); ctx.fillStyle = C.steel3; ctx.fillRect(x0, -pad, span, 150 + pad); ctx.globalAlpha = 1;
    if (flash > 4) { let x = x0 + span * 0.72, y = 40; ctx.fillStyle = C.steel3; while (y < 148) { const nx = x + ((Math.round(y) * 7 + seed) % 9) - 4; for (let i = 0; i < 6; i++) ctx.fillRect(Math.round(x + ((nx - x) * i) / 6), Math.round(y + i), 1, 1); x = nx; y += 6; } }
  }
}

/** Where the monastery's islet stands, past the camera's left edge at a fifth of its pace (on screen at any camera). */
const SKERRY_MONASTERY = 120;

/** The hull's lower outline at x (the planking polygon drawn in the hull layer): the keel, rising along the raked
 * bow and stern to the deck; the wet skin below the waterline stops there, never a slab of dark sea under the keel. */
function hullBottom(level: Level, x: number): number {
  const belly = level.ship ? STYLE[level.ship.type].belly : 0, top = DECK_Y - 10, keel = DECK_Y + HOLD_FLOOR + 16;
  const a0 = level.left - 6 - belly, a1 = level.left + 14 - belly, b0 = level.right + 6 + belly, b1 = level.right - 10 + belly;
  if (x < a0 || x > b0) return top;
  if (x < a1) return top + ((x - a0) / (a1 - a0)) * (keel - top);
  if (x > b1) return top + ((b0 - x) / (b0 - b1)) * (keel - top);
  return keel;
}

/** The sea at the waterline: behind the ship it is the open water (paintSea); here, past the hull's ends, the sea
 * stands in front, and across the hull a bright line marks where the water meets the planks, so the cutaway holds
 * stay in view. It climbs the hull at the end she is settling by. */
export function paintWaterline(ctx: CanvasRenderingContext2D, level: Level, x0: number, x1: number, angle: number, tick: number): void {
  const tan = Math.tan(angle), cx = (level.left + level.right) / 2, hl = level.left - 8, hr = level.right + 8;
  const deep = level.h - WATER + Math.ceil(Math.abs(tan) * level.w);
  for (const [a, b] of [[x0, Math.min(x1, hl)], [Math.max(x0, hr), x1]] as const) if (b > a) {
    band(ctx, C.sea3, a, b, WATER, 2, cx, tan);
    band(ctx, C.sea2, a, b, WATER + 2, deep, cx, tan);
  }
  // the line along the hull, and a skin of sea over the outer planks below it (the cutaway holds stay clear)
  ctx.globalAlpha = 0.7; band(ctx, C.sea4, Math.max(x0, hl), Math.min(x1, hr), WATER, 1, cx, tan);
  ctx.globalAlpha = 0.45; // a dark wet skin, not a haze (G3 pass 3)
  const holds = level.holds ?? [];
  for (let x = Math.max(x0, hl) - (Math.max(x0, hl) % 2); x < Math.min(x1, hr); x += 2) {
    if (holds.some((h) => x >= h.x0 && x < h.x1)) continue;
    const top = Math.round(WATER + 1 - (x - cx) * tan), bottom = hullBottom(level, x + 1);
    if (bottom > top) { ctx.fillStyle = C.sea1; ctx.fillRect(x, top, 2, bottom - top); }
  }
  ctx.globalAlpha = 1;
  for (let x = x0 - (x0 % 17); x < x1; x += 17) if (x < hl || x > hr) rect(ctx, C.sea4, x + ((tick >> 4) % 3), WATER + 6 + ((x * 3) % 9) - (x - cx) * tan, 6, 1);
}
