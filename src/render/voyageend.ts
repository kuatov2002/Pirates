// The end of a won voyage, after the third flagship: no words, no tally. Out of the dark, dusk at sea; the three
// captains he felled come up one by one, each with his own voice (the admiral's horn, the abbot's great bell, the
// commodore's far thunder); under them, in two gold frames, the blows he carries home (a blow taken from one of them
// glints down from his emblem; a slot he left empty stays dark); then his ship comes in from the edge under the dawn
// and eases in under the harbour light, which answers; if the voyage opened something in his log, it is waiting on the
// quay. A press, once she is in, takes him home (VOYAGE_WON). One scale for the scene, one for the icons.
import type { RunFlow } from "../ui/runflow.ts";
import { END } from "../ui/runflow.ts";
import { TROPHY_ICONS, ICON_COLORS } from "./icons.ts";
import { TROPHY_SLOTS, type TrophyId } from "../data/trophies.ts";
import { wareIcon } from "./port.ts";
import { C } from "./scene.ts";
import { W, H } from "./screen.ts";

const CAPTAINS = ["anchor", "censer", "rod"] as const; // one blow of each captain: his emblem here
const OWNER: Partial<Record<TrophyId, number>> = { anchor: 0, bosun: 0, censer: 1, vault: 1, rod: 2, stance: 2 }; // whose emblem a taken blow glints from
const ICON = 3, LIGHT_X = W - 46, HORIZON = 160;

function pixels(ctx: CanvasRenderingContext2D, rows: readonly string[], x: number, y: number, scale = 1) {
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = ICON_COLORS[row[i]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + i * scale, y + j * scale, scale, scale); } } });
}
function frame(ctx: CanvasRenderingContext2D, x: number, y: number, rim: string) {
  ctx.fillStyle = C.ink; ctx.fillRect(x - 2, y - 2, 31, 31); ctx.fillStyle = rim; ctx.fillRect(x - 1, y - 1, 29, 29); ctx.fillStyle = C.sea0; ctx.fillRect(x, y, 27, 27);
}
/** Where his ship is at end-frame t: from just off the left edge, easing in under the light (null before she sails). */
export function shipAt(t: number): number | null {
  if (t < END.ship) return null;
  const u = Math.min(1, (t - END.ship) / END.sail), ease = 1 - (1 - u) * (1 - u) * (1 - u);
  return Math.round(-30 + ease * (LIGHT_X - 34 + 30));
}

export function drawVoyageEnd(ctx: CanvasRenderingContext2D, fl: RunFlow, tick: number): void {
  const t = fl.endT, dawn = Math.min(1, Math.max(0, (t - END.dawn) / END.sail)), arrived = t >= END.ship + END.sail;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // the sky: dusk navy warming to dawn, rose high up and gold at the horizon
  ctx.fillStyle = C.sea0; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = dawn * 0.55; ctx.fillStyle = C.sea2; ctx.fillRect(0, 0, W, HORIZON); ctx.globalAlpha = 1;
  for (let y = 0; y < 60; y += 2) { ctx.globalAlpha = dawn * 0.5 * (1 - y / 60); ctx.fillStyle = y < 20 ? C.gold2 : C.red2; ctx.fillRect(0, HORIZON - 2 - y, W, 2); }
  ctx.globalAlpha = 1;
  // the sun up out of the sea: red-rimmed while it is low, gold as it climbs
  const sy = HORIZON + 14 - Math.round(dawn * 52), low = dawn < 0.5;
  for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const r = x * x + y * y; if (r > 121 || sy + y >= HORIZON) continue; ctx.fillStyle = r > 72 ? (low ? C.red2 : C.gold1) : r > 40 ? C.gold2 : C.gold3; ctx.fillRect(W - 120 + x, sy + y, 1, 1); }
  // the sea, its swell catching the light, and the sun's road on it
  ctx.fillStyle = C.sea1; ctx.fillRect(0, HORIZON, W, H - HORIZON);
  for (let k = 0; k < 40; k++) { const x = (k * 53 + Math.floor(tick / 3) * (k % 2 ? 1 : -1)) % W, y = HORIZON + 4 + ((k * 17) % 100); ctx.fillStyle = k % 3 ? C.sea2 : dawn > 0.4 ? C.gold1 : C.sea3; ctx.fillRect((x + W) % W, y, 3 + (k % 4), 1); }
  ctx.globalAlpha = 0.55 * dawn; ctx.fillStyle = C.gold2; for (let k = 0; k < 12; k++) ctx.fillRect(W - 128 + ((k * 7) % 18), HORIZON + 3 + k * 3, 5 + (k % 3) * 4, 1); ctx.globalAlpha = 1;
  // the harbour: a low headland, its quay and its light (flashing gold, and brighter as she comes in under it)
  ctx.fillStyle = C.ink; ctx.fillRect(LIGHT_X - 22, HORIZON - 8, W - LIGHT_X + 22, 10); ctx.fillRect(LIGHT_X - 3, HORIZON - 30, 6, 22);
  const answer = arrived && t - (END.ship + END.sail) < 40;
  ctx.fillStyle = answer ? C.steel3 : (tick >> 4) % 2 ? C.gold3 : C.gold2; ctx.fillRect(LIGHT_X - 2, HORIZON - 34, 4, 4);
  if (answer) { ctx.globalAlpha = 0.5; ctx.fillStyle = C.gold3; ctx.fillRect(LIGHT_X - 14, HORIZON - 33, 28, 2); ctx.globalAlpha = 1; }
  // the captains he felled, one by one
  const ex = (i: number) => W / 2 - 60 + i * 60 - 13;
  CAPTAINS.forEach((id, i) => {
    const at = END.captain + i * END.gap; if (t < at) return;
    const k = Math.min(1, (t - at) / 12), x = ex(i), y = 30 - Math.round((1 - k) * 8);
    ctx.globalAlpha = k; frame(ctx, x, y, C.gold0); pixels(ctx, TROPHY_ICONS[id], x, y, ICON); ctx.globalAlpha = 1;
    if (t - at < 6) { ctx.fillStyle = C.gold3; ctx.fillRect(x - 3, y - 3, 33, 1); ctx.fillRect(x - 3, y + 29, 33, 1); } // the stroke
  });
  // what he carries home: two frames, the same size as theirs, his blows in gold (a slot he left empty stays dark)
  if (t >= END.carried) for (let i = 0; i < TROPHY_SLOTS; i++) {
    const id = fl.build.trophies[i], x = W / 2 - 34 + i * 40, y = 76, k = Math.min(1, (t - END.carried) / 12);
    ctx.globalAlpha = k; frame(ctx, x, y, id ? C.gold2 : C.wood0); if (id) pixels(ctx, TROPHY_ICONS[id], x, y, ICON); ctx.globalAlpha = 1;
    // taken from one of them: a glint runs down from his emblem to it
    const own = id ? OWNER[id] : undefined, g = t - END.carried;
    if (own !== undefined && g < 24) { const fx = ex(own) + 13, fy = 58, tx = x + 13, ty = y - 2, u = g / 24; ctx.fillStyle = C.gold3; ctx.fillRect(Math.round(fx + (tx - fx) * u) - 1, Math.round(fy + (ty - fy) * u) - 1, 3, 3); }
  }
  // his ship: in from the edge, easing in under the light; drawn at the scene's own scale, her masthead clear of the frames
  const sx = shipAt(t);
  if (sx !== null) {
    const y = HORIZON + 2 + Math.round(Math.sin(tick / 18)), x = sx;
    ctx.fillStyle = C.ink; ctx.fillRect(x - 16, y - 5, 34, 6); ctx.fillRect(x - 13, y - 8, 7, 3); ctx.fillRect(x + 12, y - 7, 6, 2);
    ctx.fillStyle = C.wood1; ctx.fillRect(x - 15, y - 4, 32, 2);
    ctx.fillStyle = C.ink; ctx.fillRect(x, y - 34, 1, 29); ctx.fillRect(x - 10, y - 28, 21, 1);
    ctx.fillStyle = dawn > 0.3 ? C.wood4 : C.steel1; ctx.fillRect(x - 9, y - 27, 18, 11); ctx.fillRect(x - 7, y - 15, 14, 8);
    ctx.fillStyle = C.wood3; ctx.fillRect(x - 9, y - 27, 18, 1);
    ctx.fillStyle = C.red2; ctx.fillRect(x + 1, y - 37, 5, 2); // his pennant
    if (!arrived) { ctx.globalAlpha = 0.5; ctx.fillStyle = C.sea4; ctx.fillRect(x - 26, y + 1, 9, 1); ctx.fillRect(x - 36, y + 2, 7, 1); ctx.globalAlpha = 1; } // her wake
  }
  // what the voyage opened in his log, waiting on the quay as she comes in
  if (arrived && fl.deeds.includes("voyage") && fl.locked.has("tech:corkscrew")) {
    const k = Math.min(1, (t - END.ship - END.sail) / 20); ctx.globalAlpha = k;
    ctx.fillStyle = C.gold2; ctx.fillRect(LIGHT_X - 22, HORIZON - 30, 20, 20); ctx.fillStyle = C.ink; ctx.fillRect(LIGHT_X - 21, HORIZON - 29, 18, 18);
    wareIcon(ctx, { kind: "tech", id: "corkscrew" }, LIGHT_X - 20, HORIZON - 28); ctx.globalAlpha = 1;
  }
  // out of the dark: the fight's last frame gives way to the sea
  if (t < END.fade) { ctx.globalAlpha = 1 - t / END.fade; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}
