// The ship's articles, drawn: a parchment page of lines. Each action's line: its picture, the keys it is on (the one
// place on screen a key is named), its pad button drawn as the button; then four levels with their pictures and a
// bar of ten. The line the cursor is on is lit; a line waiting for its new key blinks. No words.
import type { Prefs, Articles } from "../ui/settings.ts";
import { BOUND, LEVELS, RESET_HOLD, ROWS, HEARTS_ROW, HEARTS } from "../ui/settings.ts";
import type { ActionName } from "../sim/actions.ts";
import { drawText, keyName } from "./font.ts";
import { ICON_COLORS } from "./icons.ts";
import { C } from "./scene.ts";
import { W } from "./screen.ts";
import { SHAKE } from "../data/combat.ts";

// 9x9 pictures of the actions and levels: # steel, o gold, w wood
const PICTURE: Record<ActionName | (typeof LEVELS)[number], readonly string[]> = {
  left: ["....#....", "...##....", "..###....", ".########", "#########", ".########", "..###....", "...##....", "....#...."],
  right: ["....#....", "....##...", "....###..", "########.", "#########", "########.", "....###..", "....##...", "....#...."],
  up: ["....#....", "...###...", "..#####..", ".#######.", "#########", "...###...", "...###...", "...###...", "...###..."],
  down: ["...###...", "...###...", "...###...", "...###...", "#########", ".#######.", "..#####..", "...###...", "....#...."],
  jump: ["....o....", "...ooo...", "..o.o.o..", "....o....", "....o....", ".........", ".w.....w.", "..w...w..", "wwwwwwwww"], // up off the planks
  light: [".........", "........#", ".......#.", "......#..", ".....#...", "..o.#....", "...o.....", "..w.o....", ".w......."], // a quick cut
  heavy: ["......###", ".....####", "....####.", "...####..", "..####...", ".o###....", "..oo.....", ".w.oo....", "w........"], // a broad heavy blade
  parry: ["#.......#", ".#.....#.", "..#...#..", "...#o#...", "....o....", "...#o#...", "..#...#..", ".w.....w.", "w.......w"], // two blades crossed
  shoot: [".........", "o.o......", ".o.######", "o.o######", "...ww....", "...ww....", "..ww.....", "..ww.....", "........."], // a pistol's flash
  hook: ["...o.o...", "..o.o.o..", "...ooo...", "....#....", "....#....", "....#....", "#...#...#", ".#.#.#.#.", "..#...#.."], // a grapnel
  pause: [".........", ".##...##.", ".##...##.", ".##...##.", ".##...##.", ".##...##.", ".##...##.", ".##...##.", "........."],
  music: ["....oooo.", "....o..o.", "....o..o.", "....o..o.", "....o..o.", "..ooo.ooo", ".oooo.ooo", ".ooo..oo.", "........."], // a note
  sfx: ["....#....", "...##..o.", "####...o.", "####.o.o.", "####.o.o.", "####...o.", "...##..o.", "....#....", "........."], // a bell's mouth sounding
  shake: [".........", "#.#####.#", ".#.....#.", "#.#####.#", ".#.....#.", "#.#####.#", ".#.....#.", "#.#####.#", "........."], // a frame shaking
  flash: ["....o....", ".o..o..o.", "..o.o.o..", "...ooo...", "ooooooooo", "...ooo...", "..o.o.o..", ".o..o..o.", "....o...."], // a burst
};
const PAD_FACE = ["A", "B", "X", "Y"], PAD_NAME: Record<number, string> = { 4: "LB", 5: "RB", 6: "LT", 7: "RT", 8: "BK", 9: "ST", 10: "LS", 11: "RS" };

function pic(ctx: CanvasRenderingContext2D, rows: readonly string[], x: number, y: number) {
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = ICON_COLORS[row[i]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + i, y + j, 1, 1); } } });
}
/** A keyboard key: a little keycap with its name, or a drawn arrow for the arrow keys. */
function keycap(ctx: CanvasRenderingContext2D, code: string, x: number, y: number): number {
  const name = keyName(code), w = name ? name.length * 4 + 3 : 9;
  ctx.fillStyle = C.wood1; ctx.fillRect(x, y, w, 9); ctx.fillStyle = C.wood4; ctx.fillRect(x, y, w, 8);
  if (name) drawText(ctx, name, x + 2, y + 2, C.ink);
  else { const dir = code.slice(5); ctx.fillStyle = C.ink; const cx = x + 4, cy = y + 4; for (let k = -2; k <= 2; k++) { const a = 2 - Math.abs(k); if (dir === "Left" || dir === "Right") ctx.fillRect(cx + (dir === "Left" ? -a + 1 : a - 1), cy + k, 1, 1); else ctx.fillRect(cx + k, cy + (dir === "Up" ? -a + 1 : a - 1), 1, 1); } }
  return w;
}
/** A pad button: a round face button with its letter, a shoulder or trigger as a wide tab, the d-pad as its cross. */
function padButton(ctx: CanvasRenderingContext2D, b: number, x: number, y: number) {
  if (b <= 3) { ctx.fillStyle = C.steel1; ctx.fillRect(x + 1, y, 7, 9); ctx.fillRect(x, y + 1, 9, 7); drawText(ctx, PAD_FACE[b]!, x + 3, y + 2, C.ink); return; }
  if (b >= 12 && b <= 15) { ctx.fillStyle = C.steel1; ctx.fillRect(x + 3, y, 3, 9); ctx.fillRect(x, y + 3, 9, 3); ctx.fillStyle = C.gold2; const [dx, dy] = ([[4, 1], [4, 6], [1, 4], [6, 4]] as const)[b - 12]!; ctx.fillRect(x + dx - 1, y + dy - 1, 2, 2); return; }
  const n = PAD_NAME[b] ?? String(b); ctx.fillStyle = C.steel1; ctx.fillRect(x, y + 1, n.length * 4 + 3, 7); drawText(ctx, n, x + 2, y + 2, C.ink);
}

/** A heart as the HUD draws it, full or empty, centred at (x, y). */
function heart(ctx: CanvasRenderingContext2D, x: number, y: number, full: boolean) {
  ctx.fillStyle = C.ink; for (let r = -4; r <= 4; r++) ctx.fillRect(x - (4 - Math.abs(r)), y + r, (4 - Math.abs(r)) * 2 + 1, 1);
  ctx.fillStyle = full ? C.red2 : C.red0; for (let r = -3; r <= 3; r++) ctx.fillRect(x - (3 - Math.abs(r)), y + r, (3 - Math.abs(r)) * 2 + 1, 1);
}
/** The first launch's articles: the action lines alone, twice the size (second stage: the newcomer read the whole page
// as tiny at 960x540; research/audit/newcomer-playtest-1.md). The same lines as the page, copied from it and doubled. */
const FIRST_ROWS = [0, 1, 4, 5, 6, 7, 8, 9]; // left, right, jump, light, heavy, parry, shoot, hook
let page: HTMLCanvasElement | null = null;
function drawFirst(ctx: CanvasRenderingContext2D, p: Prefs, m: Articles, tick: number): void {
  page ??= Object.assign(document.createElement("canvas"), { width: W, height: 270 });
  const pc = page.getContext("2d")!; pc.clearRect(0, 0, W, 270);
  drawSettings(pc, p, { ...m, first: false, row: -1 }, tick);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 0.6; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, 270); ctx.globalAlpha = 1;
  const sx = W / 2 - 110, row = 14, X = W / 2 - 220, Y = (270 - FIRST_ROWS.length * row * 2) / 2;
  ctx.fillStyle = C.wood0; ctx.fillRect(X - 4, Y - 6, 448, FIRST_ROWS.length * row * 2 + 10); ctx.fillStyle = C.gold3; ctx.fillRect(X - 1, Y - 3, 442, FIRST_ROWS.length * row * 2 + 4);
  ctx.imageSmoothingEnabled = false;
  FIRST_ROWS.forEach((r, k) => ctx.drawImage(page!, sx, 8 + 7 + r * row - 3, 220, row, X, Y + k * row * 2, 440, row * 2));
}

export function drawSettings(ctx: CanvasRenderingContext2D, p: Prefs, m: Articles, tick: number): void {
  if (m.first) { drawFirst(ctx, p, m, tick); return; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 0.55; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, 270); ctx.globalAlpha = 1;
  // a level just moved is felt where it is moved: the shake shakes the page as hard as it now will the deck
  const pv = m.preview, jolt = pv?.level === "shake" && pv.t < 16 ? Math.round(SHAKE.maxPx * p.shake * (1 - pv.t / 16) * (pv.t % 4 < 2 ? 1 : -1)) : 0;
  // (two picture lines after the bound ones: the trophy blows, heavy with up and with down, shown not bound)
  const x0 = W / 2 - 110 + jolt, y0 = 8, row = 14, pw = 220, ph = (ROWS + 2) * row + 14, vy = (r: number) => y0 + 7 + (r < BOUND.length ? r : r + 2) * row + (r >= BOUND.length ? 4 : 0);
  ctx.fillStyle = C.wood0; ctx.fillRect(x0 - 3, y0 - 3, pw + 6, ph + 6); ctx.fillStyle = C.gold3; ctx.fillRect(x0, y0, pw, ph);
  const blink = (tick >> 3) % 2 === 0;
  BOUND.forEach((a, i) => {
    const y = vy(i), on = m.row === i;
    if (on) { ctx.fillStyle = C.wood4; ctx.fillRect(x0 + 4, y - 3, pw - 8, row - 1); }
    // heavy held on it: the line fills from the left as the reset charges
    if (on && m.resetT > 0) { ctx.fillStyle = C.red1; ctx.fillRect(x0 + 4, y + row - 5, Math.round(((pw - 8) * m.resetT) / RESET_HOLD), 2); }
    // a line that just lost its key (or button) to another, or got one back in a swap: lit gold a moment, on that column
    if (m.changed?.row === i && (m.changed.t >> 2) % 2 === 0) { ctx.fillStyle = C.gold2; ctx.fillRect(m.changed.col === 0 ? x0 + 28 : x0 + 138, y - 3, m.changed.col === 0 ? 98 : 42, row - 1); }
    ctx.fillStyle = C.ink; ctx.fillRect(x0 + 8, y - 1, 11, 11); pic(ctx, PICTURE[a], x0 + 9, y);
    // its keys, then its pad button; the column the cursor is in is ringed, and blinks while it waits
    let kx = x0 + 30;
    if (on && m.col === 0) { ctx.fillStyle = m.waiting && blink ? C.danger : C.wood1; ctx.fillRect(kx - 2, y - 2, 96, 13); ctx.fillStyle = on ? C.wood4 : C.gold3; ctx.fillRect(kx - 1, y - 1, 94, 11); }
    for (const c of p.keys[a]) kx += keycap(ctx, c, kx, y) + 4;
    const px = x0 + 140;
    if (on && m.col === 1) { ctx.fillStyle = m.waiting && blink ? C.danger : C.wood1; ctx.fillRect(px - 2, y - 2, 40, 13); ctx.fillStyle = C.wood4; ctx.fillRect(px - 1, y - 1, 38, 11); }
    p.pad[a].forEach((b, k) => padButton(ctx, b, px + k * 16, y));
  });
  LEVELS.forEach((lv, i) => {
    const r = BOUND.length + i, y = vy(r), on = m.row === r;
    if (on) { ctx.fillStyle = C.wood4; ctx.fillRect(x0 + 4, y - 3, pw - 8, row - 1); }
    ctx.fillStyle = C.ink; ctx.fillRect(x0 + 8, y - 1, 11, 11); pic(ctx, PICTURE[lv], x0 + 9, y);
    for (let k = 0; k < 10; k++) { const lit = k < Math.round(p[lv] * 10); ctx.fillStyle = C.wood1; ctx.fillRect(x0 + 30 + k * 12, y, 10, 9); ctx.fillStyle = lit ? C.gold2 : C.gold3; ctx.fillRect(x0 + 31 + k * 12, y + 1, 8, 7); }
  });
  // his hearts on a new voyage: six hearts, lit to the number chosen (four as made)
  // the trophy blows: the heavy blow's key with up's (and down's), and the pad's the same, as the hands find them
  (["up", "down"] as const).forEach((dir, i) => {
    const y = y0 + 7 + (BOUND.length + i) * row;
    ctx.fillStyle = C.ink; ctx.fillRect(x0 + 8, y - 1, 11, 11); pic(ctx, PICTURE.heavy, x0 + 9, y);
    let kx = x0 + 30;
    kx += keycap(ctx, p.keys.heavy[0] ?? "", kx, y) + 2; drawText(ctx, "+", kx, y + 2, C.ink); kx += 6; keycap(ctx, p.keys[dir][0] ?? "", kx, y);
    const px = x0 + 140;
    if (p.pad.heavy[0] !== undefined) padButton(ctx, p.pad.heavy[0], px, y);
    drawText(ctx, "+", px + 11, y + 2, C.ink);
    if (p.pad[dir][0] !== undefined) padButton(ctx, p.pad[dir][0]!, px + 17, y);
  });
  { const y = vy(HEARTS_ROW), on = m.row === HEARTS_ROW;
    if (on) { ctx.fillStyle = C.wood4; ctx.fillRect(x0 + 4, y - 3, pw - 8, row - 1); }
    ctx.fillStyle = C.ink; ctx.fillRect(x0 + 8, y - 1, 11, 11); heart(ctx, x0 + 13, y + 4, true);
    for (let k = 0; k < HEARTS[1]; k++) heart(ctx, x0 + 36 + k * 12, y + 4, k < p.hearts); }
  // and the flash flashes the page as bright as it now will the deck (nothing at none)
  if (pv?.level === "flash" && pv.t < 3 && p.flash > 0) { ctx.globalAlpha = Math.min(1, 0.35 * p.flash * 1.5); ctx.fillStyle = C.steel3; ctx.fillRect(0, 0, W, 270); ctx.globalAlpha = 1; }
}
