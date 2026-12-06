// The ship's log, open on its lectern: one mark per entry, in two rows on a parchment page. A deed done shows what it
// opened, in its own colours (a charm, a blow, a kind of ship, an heirloom); one not yet done shows only its dark
// outline, a place waiting to be filled. No text.
import { ENTRIES, type Unlock } from "../data/journal.ts";
import type { Journal } from "../ui/journal.ts";
import { wareIcon } from "./port.ts";
import { SHIP_ICONS, SHIP_PAL } from "./chart.ts";
import { TROPHY_ICONS, ICON_COLORS } from "./icons.ts";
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

// each deed as a picture (what earns the entry, shown before it is done: the goal hung in view, sakurai #023): a ship
// taken, a captain's blow, a chest, a storm, the quay, a yard down, the Baltic flagship, the second sea (two anchors),
// the Skerries flagship (her cog), the Strait flagship (her warship)
const OWN_PAL = () => ({ "#": C.ink, w: C.wood3, o: C.gold2, k: C.steel2, a: C.gold1 }) as Record<string, string>;
// (built on first use: the chart's icons are not yet there while the modules are still loading, chart → voyage end → log)
let deedArt: Record<string, { rows: readonly string[]; pal: Record<string, string> }> | null = null;
const DEED_ART = () => (deedArt ??= {
  "first-ship": { rows: SHIP_ICONS.merchant!, pal: SHIP_PAL },
  "first-trophy": { rows: TROPHY_ICONS.cleave, pal: ICON_COLORS },
  chest: { rows: ["...........", ".#########.", "#wwwwwwwww#", "#ooooooooo#", "#www#o#www#", "#wwwwwwwww#", ".#########."], pal: OWN_PAL() },
  storm: { rows: SHIP_ICONS.storm!, pal: SHIP_PAL },
  port: { rows: SHIP_ICONS.port!, pal: SHIP_PAL },
  yard: { rows: ["#..........", ".#.........", "..###......", "...#k#.....", "....###....", ".....#.#...", "......#..#.", "........##."], pal: OWN_PAL() },
  flagship: { rows: SHIP_ICONS.flagship!, pal: SHIP_PAL },
  deep: { rows: ["..a.....a..", ".aaa...aaa.", "..a.....a..", "..a.....a..", "a.a.a.a.a.a", ".aaa...aaa."], pal: OWN_PAL() },
  skerries: { rows: SHIP_ICONS.cog!, pal: SHIP_PAL },
  voyage: { rows: SHIP_ICONS.warship!, pal: SHIP_PAL },
});
/** A deed's picture, centred on (x, y). */
export function drawDeed(ctx: CanvasRenderingContext2D, id: string, x: number, y: number): void {
  const art = DEED_ART()[id]; if (!art) return;
  const w = art.rows[0]!.length, h = art.rows.length, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  art.rows.forEach((row, j) => { for (let k = 0; k < row.length; k++) { const c = art.pal[row[k]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x0 + k, y0 + j, 1, 1); } } });
}
/** An entry as the log and the death chart show it: its deed's picture over what it opens. Undone, the deed is shown
 * plainly and what it opens faintly (the goal); done, what it opens plainly and its deed faintly (the record). */
export function drawEntry(ctx: CanvasRenderingContext2D, e: (typeof ENTRIES)[number], done: boolean, keepsake: TrophyId | null, x: number, y: number): void {
  ctx.fillStyle = done ? C.wood3 : C.wood1; ctx.fillRect(x, y, 18, 30);
  ctx.fillStyle = C.ink; ctx.fillRect(x + 2, y + 2, 14, 11); ctx.fillRect(x + 2, y + 14, 14, 14);
  const before = ctx.globalAlpha;
  ctx.globalAlpha = before * (done ? 0.35 : 1); drawDeed(ctx, e.id, x + 9, y + 7);
  ctx.globalAlpha = before * (done ? 1 : 0.22); drawUnlock(ctx, e.unlock, keepsake, x + 3, y + 15);
  ctx.globalAlpha = before;
}

export function drawJournal(ctx: CanvasRenderingContext2D, j: Journal, tick: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const cols = 5, cell = 22, rowH = 34, pw = cols * cell + 16, ph = 2 * rowH + 12, x0 = Math.round(W / 2 - pw / 2), y0 = 24;
  // the open book: two parchment pages and a spine
  ctx.fillStyle = C.wood0; ctx.fillRect(x0 - 3, y0 - 3, pw + 6, ph + 6);
  ctx.fillStyle = C.gold3; ctx.fillRect(x0, y0, pw, ph);
  ctx.fillStyle = C.wood3; ctx.fillRect(x0 + pw / 2 - 1, y0, 2, ph);
  ENTRIES.forEach((e, i) => {
    const x = x0 + 8 + (i % cols) * cell, y = y0 + 6 + Math.floor(i / cols) * rowH, done = j.deeds.includes(e.id);
    drawEntry(ctx, e, done, j.keepsake, x, y);
    // the newest deed glints
    if (done && j.deeds[j.deeds.length - 1] === e.id && (tick >> 3) % 2) { ctx.fillStyle = C.gold2; ctx.fillRect(x, y, 18, 1); ctx.fillRect(x, y + 29, 18, 1); }
  });
}
