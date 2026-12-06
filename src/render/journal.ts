// The ship's log, open on its lectern: one mark per entry, in two rows on a parchment page. A deed done shows what it
// opened, in its own colours (a charm, a blow, a kind of ship, an heirloom); one not yet done shows only its dark
// outline, a place waiting to be filled. No text.
import { ENTRIES, type Unlock } from "../data/journal.ts";
import type { Journal } from "../ui/journal.ts";
import { wareIcon } from "./port.ts";
import { SHIP_ICONS, SHIP_PAL } from "./chart.ts";
import type { Ware } from "../ui/port.ts";
import type { TechId, ChainModId } from "../data/chain.ts";
import type { TrophyId } from "../data/trophies.ts";
import { C } from "./scene.ts";
import { W } from "./screen.ts";

function asWare(u: Unlock, keepsake: TrophyId | null): Ware | null {
  if (u.kind === "talisman") return { kind: "talisman", id: u.id };
  if (u.kind === "tech") return { kind: "tech", id: u.id as TechId };
  if (u.kind === "chainMod") return { kind: "chainMod", id: u.id as ChainModId };
  if (u.kind !== "heirloom") return null;
  return u.id === "purse" ? { kind: "coins" } : u.id === "hanger" ? { kind: "slot" } : u.id === "keepsake" ? { kind: "trophy", id: keepsake ?? "thrust" } : { kind: "stores" };
}

/** What a log entry opens, in its own colours, in a 14 px cell at (x, y): a charm, a blow, a kind of ship, an heirloom. */
export function drawUnlock(ctx: CanvasRenderingContext2D, u: Unlock, keepsake: TrophyId | null, x: number, y: number): void {
  const ware = asWare(u, keepsake);
  if (ware) wareIcon(ctx, ware, x, y);
  else SHIP_ICONS[u.id]?.forEach((row, jj) => { for (let k = 0; k < row.length; k++) { const c = SHIP_PAL[row[k]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + k, y + 1 + jj, 1, 1); } } });
}

export function drawJournal(ctx: CanvasRenderingContext2D, j: Journal, tick: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const cols = 5, cell = 22, pw = cols * cell + 16, ph = 2 * cell + 16, x0 = Math.round(W / 2 - pw / 2), y0 = 24;
  // the open book: two parchment pages and a spine
  ctx.fillStyle = C.wood0; ctx.fillRect(x0 - 3, y0 - 3, pw + 6, ph + 6);
  ctx.fillStyle = C.gold3; ctx.fillRect(x0, y0, pw, ph);
  ctx.fillStyle = C.wood3; ctx.fillRect(x0 + pw / 2 - 1, y0, 2, ph);
  ENTRIES.forEach((e, i) => {
    const x = x0 + 8 + (i % cols) * cell, y = y0 + 8 + Math.floor(i / cols) * cell, done = j.deeds.includes(e.id);
    ctx.fillStyle = done ? C.wood3 : C.wood1; ctx.fillRect(x, y, 18, 18);
    ctx.fillStyle = C.ink; ctx.fillRect(x + 2, y + 2, 14, 14);
    const before = ctx.globalAlpha;
    if (!done) ctx.globalAlpha = 0.22; // a place waiting to be filled
    drawUnlock(ctx, e.unlock, j.keepsake, x + 3, y + 3);
    ctx.globalAlpha = before;
    // the newest deed glints
    if (done && j.deeds[j.deeds.length - 1] === e.id && (tick >> 3) % 2) { ctx.fillStyle = C.gold2; ctx.fillRect(x, y, 18, 1); ctx.fillRect(x, y + 17, 18, 1); }
  });
}
