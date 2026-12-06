// The sea chart between boardings. No text: each node is a small hand-drawn ship (by type), a storm cloud, a harbour
// light or the flagship; legs are dotted lines with a barrel pip per provision they cost (two against the wind);
// the wind is pale streaks drifting across the whole chart; the hero's boat sits where he is and sails the leg he
// chose. The stores are a row of barrels, his health the hearts, both top left.
import type { RunFlow } from "../ui/runflow.ts";
import { SAIL_FRAMES, DEATH_END, MEND_FRAMES, NEW_STORES_FRAMES, crewOnChart } from "../ui/runflow.ts";
import { choices, legCost, legFind, fairLegs, type SeaNode } from "../sim/run.ts";
import { C } from "./scene.ts";
import { W, H } from "./screen.ts";
import { drawVoyageEnd } from "./voyageend.ts";
import { storesBarrel, coin, drawPurse } from "./port.ts";
import { drawHearts, drawHeartsPlate } from "./hearts.ts";
import { chartSea } from "./chartsea.ts";
import { HEART } from "../data/combat.ts";

// 13x9 icons: # ink outline, w hull wood, s sail, r red, o gold, g pale ghost-green, k storm grey, l lamp
export const SHIP_ICONS: Record<string, readonly string[]> = {
  merchant: [".....#.......", "....#s#......", "...#sss#.....", "...#sss#.....", "....#w#......", "#wwwwwwwwwww#", ".#wwwwwwwww#.", "..#########..", "............."],
  cog: ["......#......", ".....#s#.....", "....#sss#....", "##..#sss#..##", "#w#..#w#..#w#", "#wwwwwwwwwww#", ".#wwwwwwwww#.", "..#########..", "............."],
  warship: ["...#.....#...", "..#s#...#s#..", "..#ss#..#ss#.", "...#w#..#w#..", "#wwwwwwwwwww#", "#w#w#w#w#w#w#", ".#wwwwwwwww#.", "..#########..", "............."],
  fireship: ["..r..o..r....", ".roro.r.or...", "..#sor#.r....", "...#s#.......", "....#w#......", "#wwwwwwwwwww#", ".#wwwwwwwww#.", "..#########..", "............."],
  ghost: [".....#.......", "....#g.#.....", "...#g.g#.....", "...#.gg#.....", "....#w#......", "#w.wwww.www.#", ".#ww.wwwww#..", "..##.###.##..", "............."],
  storm: ["...#####.....", "..#kkkkk##...", ".#kkkkkkkk#..", "#kkkkkkkkkk#.", ".##########..", "....#o#......", "...#o#.......", "....#o#......", ".....#......."],
  port: [".....###.....", ".....#l#.....", "....#####....", ".....#w#.....", ".....#w#.....", "....#www#....", "#####www#####", "#sssssssssss#", "#############"],
  hulk: [".....#.......", "....#w#......", "....#w#..#...", "...#.w#.#k#..", "#w.#ww##wkw#.", ".#ww.wwwww.#.", "..#w#ww.w#w#.", "...##.#####..", "............."], // a derelict: a snapped mast, a rag, holes
  flagship: ["..o#..o#..o#.", ".#s#.#s#.#s#.", "#sss#sss#sss#", "#sss#sss#sss#", ".#w#.#w#.#w#.", "#wwwwwwwwwww#", "#o#w#o#w#o#w#", ".#wwwwwwwww#.", "..#########.."],
};
export const SHIP_PAL: Record<string, string> = { "#": C.ink, w: C.wood2, s: C.steel3, r: C.red2, o: C.gold2, g: C.sea5, k: C.steel1, l: C.gold3 };

const X0 = 60, X1 = W - 40, Y0 = 70, LANE = 42;
export function nodeXY(fl: RunFlow, n: SeaNode): { x: number; y: number } {
  const cols = fl.run.seas[fl.run.sea]!.cols;
  return { x: Math.round(X0 + (n.col * (X1 - X0)) / Math.max(1, cols - 1)), y: Y0 + n.row * LANE };
}

function icon(ctx: CanvasRenderingContext2D, key: string, x: number, y: number, dim: boolean) {
  // a pale oval of shoal water under each mark, so it stands off the dark sea, and a wake trailing behind her
  ctx.globalAlpha = dim ? 0.35 : 0.8; ctx.fillStyle = C.sea4;
  for (let dy = -8; dy <= 8; dy++) { const hw = Math.round(18 * Math.sqrt(1 - (dy / 9) ** 2)); ctx.fillRect(x - hw, y + dy, hw * 2 + 1, 1); } // (twice the size: told apart at a glance, D137)
  ctx.fillStyle = C.sea5; ctx.fillRect(x - 9, y - 8, 19, 1); ctx.fillRect(x + 19, y + 6, 5, 1); ctx.fillRect(x + 24, y + 5, 4, 1);
  ctx.globalAlpha = dim ? 0.5 : 1;
  SHIP_ICONS[key]!.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = SHIP_PAL[row[i]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x - 13 + i * 2, y - 9 + j * 2, 2, 2); } } });
  ctx.globalAlpha = 1;
}

/** What floats on a leg: stores adrift (a crate bobbing), or a wreck (a broken mast, a rag of sail, a coin's glint). */
function find(ctx: CanvasRenderingContext2D, kind: "stores" | "wreck" | null, x: number, y: number, tick: number) {
  if (!kind) return;
  const bob = (tick >> 4) % 2;
  ctx.fillStyle = C.sea4; ctx.fillRect(x - 4, y + 3, 9, 1);
  if (kind === "stores") { ctx.fillStyle = C.ink; ctx.fillRect(x - 3, y - 3 + bob, 7, 6); ctx.fillStyle = C.wood3; ctx.fillRect(x - 2, y - 2 + bob, 5, 4); ctx.fillStyle = C.wood1; ctx.fillRect(x - 2, y + bob, 5, 1); ctx.fillStyle = C.wood4; ctx.fillRect(x - 2, y - 2 + bob, 5, 1); return; }
  ctx.fillStyle = C.ink; for (let k = 0; k < 7; k++) ctx.fillRect(x - 3 + k, y + 2 - k, 1, 2); ctx.fillRect(x - 4, y + 1, 9, 2);
  ctx.fillStyle = C.steel2; ctx.fillRect(x, y - 3, 3, 3);
  if ((tick >> 3) % 3 === 0) { ctx.fillStyle = C.gold3; ctx.fillRect(x + 2, y, 1, 1); }
}

function dotted(ctx: CanvasRenderingContext2D, a: { x: number; y: number }, b: { x: number; y: number }, c: string, step: number) {
  const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / step));
  ctx.fillStyle = c;
  for (let k = 1; k < n; k++) ctx.fillRect(Math.round(a.x + ((b.x - a.x) * k) / n), Math.round(a.y + ((b.y - a.y) * k) / n), 1, 1);
}

function barrel(ctx: CanvasRenderingContext2D, x: number, y: number, full: boolean) {
  ctx.fillStyle = C.ink; ctx.fillRect(x - 1, y - 1, 6, 8);
  ctx.fillStyle = full ? C.wood2 : C.wood0; ctx.fillRect(x, y, 4, 6);
  ctx.fillStyle = full ? C.wood4 : C.wood1; ctx.fillRect(x, y + 1, 4, 1); ctx.fillRect(x, y + 4, 4, 1);
}

/** His boat on the chart at (x, y). */
function boat(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = C.ink; ctx.fillRect(x - 5, y, 11, 3); ctx.fillRect(x, y - 7, 1, 7);
  ctx.fillStyle = C.wood3; ctx.fillRect(x - 4, y, 9, 2);
  ctx.fillStyle = C.red2; ctx.fillRect(x + 1, y - 7, 4, 3);
}
/** A lost voyage: lit in the dark of the chart, at 1x and larger than the chart's little boat, his ship goes down where
 * she was: she rolls bow first, her mast snaps and falls aft, she slides under with a splash; then the rings spread,
 * the last air comes up, and the water closes (its line fades with the rings). */
function sinking(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, tick: number) {
  const under = DEATH_END.under - DEATH_END.open, u = Math.max(0, Math.min(1, t / under)), wl = y + 6;
  const roll = Math.round(u * 7), down = Math.round(u * u * 22);
  // a pixel of her, rolled (the bow, to the right, goes down first) and sunk: nothing under the water is drawn
  const px = (dx: number, dy: number, col: string) => { const yy = y + dy + down + Math.round((roll * dx) / 12); if (yy >= wl) return; ctx.fillStyle = col; ctx.fillRect(x + dx, yy, 1, 1); };
  // the hull: a gunwale, three strakes tapering to the keel, ink round it
  for (let dx = -12; dx <= 12; dx++) px(dx, 0, C.ink);
  for (let r = 1; r <= 3; r++) { const half = 12 - r * 2; for (let dx = -half; dx <= half; dx++) px(dx, r, Math.abs(dx) === half ? C.ink : r === 1 ? C.wood3 : C.wood2); }
  for (let dx = -5; dx <= 5; dx++) px(dx, 4, C.ink);
  // the mast and sail; past half-way the mast snaps above the yard and its top falls aft
  const snapped = u > 0.5, fall = snapped ? Math.min(1, (u - 0.5) * 3) : 0;
  for (let dy = -9; dy < 0; dy++) px(0, dy, C.ink);
  for (let dy = -8; dy <= -2; dy++) for (let dx = -6; dx <= 5; dx++) px(dx, dy, dx === -6 || dx === 5 || dy === -8 ? C.ink : C.wood4);
  for (let k = 0; k < 9; k++) { const a = fall * 1.3, dx = Math.round(-Math.sin(a) * k), dy = -9 - Math.round(Math.cos(a) * k); px(dx, dy, C.ink); if (k >= 7) px(dx + 1, dy, C.red2); }
  // the water she lies on, closing over her with the rings
  const g = t - under;
  if (g < 40) { ctx.fillStyle = C.sea4; for (let dx = -16; dx <= 16; dx++) if (g < 0 || (dx + g) % 3 || Math.abs(dx) < 16 - g / 3) ctx.fillRect(x + dx, wl, 1, 1); }
  if (g < 0) return;
  // the splash: spray thrown up and falling back, white then sea
  if (g < 26) for (let k = 0; k < 10; k++) { const vx = (k - 4.5) * 0.45, vy = -1.8 - (k % 3) * 0.5, sx = Math.round(x + vx * g), sy = Math.round(wl + vy * g + 0.12 * g * g); if (sy <= wl) { ctx.fillStyle = g < 8 ? C.steel3 : C.sea5; ctx.fillRect(sx, sy, k % 2 ? 2 : 1, 1); } }
  // the rings, out along the water, and the last air coming up
  for (const [r0, col] of [[0, C.sea5], [10, C.sea4]] as const) { const r = Math.floor((g - r0) / 2); if (r > 2 && r < 26) { ctx.fillStyle = col; ctx.fillRect(x - r - 3, wl + 1, 3, 1); ctx.fillRect(x + r, wl + 1, 3, 1); } }
  if (g > 6 && g < 44) { ctx.fillStyle = C.sea5; for (let k = 0; k < 3; k++) { const a = (g + k * 11) % 18; ctx.fillRect(x - 2 + k * 2 + (((tick >> 3) + k) % 2), wl - 1 - Math.floor(a / 3), 1, 1); } }
}

export function drawChart(ctx: CanvasRenderingContext2D, fl: RunFlow, tick: number): void {
  const run = fl.run, sea = run.seas[run.sea]!;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // the chart: the sea itself, its shores and islands laid round the routes (src/render/chartsea.ts)
  const home = { x: 22, y: Y0 + LANE * 1.5 }, firsts = sea.nodes.filter((n) => n.col === 0);
  const legs = [...sea.nodes.flatMap((n) => n.next.map((j) => [nodeXY(fl, n), nodeXY(fl, sea.nodes[j]!)] as const)), ...firsts.map((n) => [home, nodeXY(fl, n)] as const)];
  ctx.drawImage(chartSea(`${run.seed}:${run.sea}:${sea.nodes.length}`, run.sea, run.seed + run.sea * 101, [home, ...sea.nodes.map((n) => nodeXY(fl, n))], legs), 0, 0);
  // the wind: pale streaks drifting across the chart from where it blows
  const a = (run.wind * Math.PI) / 4, vx = -Math.cos(a), vy = Math.sin(a);
  for (let k = 0; k < 26; k++) {
    const t = ((tick * 0.6 + k * 37) % 520) - 20, bx = ((k * 97) % W), by = 34 + ((k * 61) % (H - 50));
    const x = Math.round(bx + vx * t) % W, y = Math.round(by + vy * t * 0.6);
    if (y < 30 || y > H - 4) continue;
    ctx.globalAlpha = 0.5; ctx.fillStyle = C.sea5;
    for (let i = 0; i < 6; i++) ctx.fillRect((x + Math.round(vx * i) + W) % W, y + Math.round(vy * i * 0.6), 1, 1);
    ctx.globalAlpha = 1;
  }
  // the Fog Skerries: grey banks drift slowly across the chart, under the legs and the ships
  if (run.sea === 1) for (let k = 0; k < 7; k++) {
    const w = 90 + (k % 3) * 30, y = 40 + ((k * 71) % (H - 70)), x = ((k * 131 + tick * (0.08 + (k % 3) * 0.04)) % (W + w)) - w;
    ctx.globalAlpha = 0.18;
    for (let r = 0; r < 6; r++) { const inset = Math.abs(r - 2.5) * 10; ctx.fillStyle = r % 2 ? C.steel2 : C.sea5; ctx.fillRect(Math.round(x + inset), y + r, Math.round(w - inset * 2), 1); }
    ctx.globalAlpha = 1;
  }
  // the Storm Strait: squalls of slanting rain sweep across the chart, under the legs and the ships
  if (run.sea === 2) for (let k = 0; k < 5; k++) {
    const w = 60 + (k % 2) * 30, y0 = 36 + ((k * 53) % (H - 80)), x = ((k * 149 + tick * (0.3 + (k % 3) * 0.1)) % (W + w)) - w;
    ctx.globalAlpha = 0.25; ctx.fillStyle = C.sea5;
    for (let i = 0; i < w; i += 5) for (let j = 0; j < 28; j += 7) ctx.fillRect(Math.round(x + i + ((j + tick) % 7) - j / 2), y0 + j + ((i * 3) % 5), 1, 4);
    ctx.globalAlpha = 1;
  }
  // legs: visited path solid, the legs open now dotted and bright with their cost in barrel pips, the rest faint
  const opts = run.state === "chart" && !fl.sailing ? choices(run) : [];
  const fair = run.charms?.includes("needleless-compass") ? fairLegs(run) : [];
  const from = run.at >= 0 ? sea.nodes[run.at]! : null;
  for (const n of sea.nodes) for (const j of n.next) dotted(ctx, nodeXY(fl, n), nodeXY(fl, sea.nodes[j]!), C.sea4, 4);
  for (const id of run.visited) { const n = sea.nodes[id]!; const prev = sea.nodes.find((m) => m.next.includes(id) && run.visited.includes(m.id)); if (prev) dotted(ctx, nodeXY(fl, prev), nodeXY(fl, n), C.wood4, 1); }
  const start = from ? nodeXY(fl, from) : { x: 22, y: Y0 + LANE * 1.5 };
  opts.forEach((n, i) => {
    const b = nodeXY(fl, n), on = i === fl.cursor;
    dotted(ctx, start, b, on ? C.gold2 : C.wood4, 2);
    const cost = legCost(run, n), mx = (start.x + b.x) / 2, my = (start.y + b.y) / 2;
    for (let k = 0; k < cost; k++) barrel(ctx, Math.round(mx - cost * 3.5 + k * 7), Math.round(my - 3), run.provisions > k);
    find(ctx, legFind(n), Math.round(mx + cost * 3.5 + 6), Math.round(my), tick); // (what floats on that leg)
    // («Компас без стрелки»: its needle is gone, but it leans: a leg with the wind glints along its line)
    if (fair.includes(n) && (tick >> 3) % 2) { ctx.fillStyle = C.gold3; for (let k = 1; k < 4; k++) ctx.fillRect(Math.round(start.x + ((b.x - start.x) * k) / 4), Math.round(start.y + ((b.y - start.y) * k) / 4) - 1, 2, 2); }
  });
  // the nodes
  for (const n of sea.nodes) {
    const p = nodeXY(fl, n), open = opts.includes(n), done = run.visited.includes(n.id);
    if (run.state === "dead" && run.at === n.id) continue; // (where he went down: only his ship there, nothing over her)
    icon(ctx, n.kind === "boarding" ? n.ship! : n.kind, p.x, p.y, !open && !done && run.at !== n.id);
    // the rival's ship (the man who killed him last voyage is aboard): his red pennant at her masthead, streaming
    if (n.rival && !done) { const fy = p.y - 22, fl2 = (tick >> 4) % 2; ctx.fillStyle = C.ink; ctx.fillRect(p.x - 1, fy - 1, 1, 12); ctx.fillRect(p.x, fy - 1, 8, 6); ctx.fillStyle = C.red2; ctx.fillRect(p.x, fy, 7, 4 - fl2); ctx.fillRect(p.x + 7, fy + 1 + fl2, 1, 2); ctx.fillStyle = C.steel3; ctx.fillRect(p.x + 2, fy + 1, 2, 2); }
    // a ship he may sail for: her crew as little men under her, so the bigger risk (and the richer ship) is seen
    if (open && (n.kind === "boarding" || n.kind === "storm") && n.ship) { const men = crewOnChart(fl, n), x0 = Math.round(p.x - men * 2); for (let k = 0; k < men; k++) { ctx.fillStyle = C.ink; ctx.fillRect(x0 + k * 4, p.y + 11, 3, 5); ctx.fillStyle = C.red1; ctx.fillRect(x0 + k * 4 + 1, p.y + 12, 1, 1); ctx.fillStyle = C.steel2; ctx.fillRect(x0 + k * 4 + 1, p.y + 13, 1, 3); } }
    if (open && opts[fl.cursor] === n) {
      const pulse = (tick >> 3) % 2;
      ctx.fillStyle = C.gold2;
      for (const [cx, cy, dx, dy] of [[p.x - 16 - pulse, p.y - 11 - pulse, 1, 1], [p.x + 16 + pulse, p.y - 11 - pulse, -1, 1], [p.x - 16 - pulse, p.y + 11 + pulse, 1, -1], [p.x + 16 + pulse, p.y + 11 + pulse, -1, -1]] as const) { ctx.fillRect(cx, cy, 1, 1); ctx.fillRect(cx + dx, cy, 1, 1); ctx.fillRect(cx, cy + dy, 1, 1); }
    }
  }
  // the hero's boat: at his node, or under way along the chosen leg
  let bp = start;
  if (fl.sailing) { const b = nodeXY(fl, fl.sailing.to), t = fl.sailing.t / SAIL_FRAMES; bp = { x: start.x + (b.x - start.x) * t, y: start.y + (b.y - start.y) * t + Math.sin(tick / 5) }; }
  if (fl.sailing && !fl.sailing.found) { const b = nodeXY(fl, fl.sailing.to); find(ctx, legFind(fl.sailing.to), Math.round((start.x + b.x) / 2), Math.round((start.y + b.y) / 2) + 6, tick); } // (still ahead of the boat, on the water)
  const bx = Math.round(bp.x), by = Math.round(bp.y) + 10;
  if (run.state !== "dead") boat(ctx, bx, by);
  // the purse, then the stores under it, drawn as on the quay; new ones blink (the stores pop in) while they are fresh
  drawPurse(ctx, run.gold, run.provisions, { gold: fl.goldGained > 0, stores: fl.gained > 0, t: fl.gainedT });
  // a ship just taken: her coins and barrels fly from her mark on the chart to the plate, one after another, so what
  // the fight won is seen arriving (second stage: 'no reward, I only noticed the counts', newcomer-playtest-3.md)
  if (fl.gainedT > 0 && run.at >= 0 && !fl.sailing) {
    const from = nodeXY(fl, sea.nodes[run.at]!), el = NEW_STORES_FRAMES - fl.gainedT, items = [...Array(Math.min(12, fl.goldGained)).fill("coin"), ...Array(Math.min(8, fl.gained)).fill("barrel")] as ("coin" | "barrel")[];
    items.forEach((it, k) => {
      const q = Math.min(1, Math.max(0, (el - k * 3) / 26)); if (q <= 0 || q >= 1) return;
      const to = it === "coin" ? { x: 12, y: 30 } : { x: 44, y: 30 }, x = Math.round(from.x + (to.x - from.x) * q), y = Math.round(from.y + (to.y - from.y) * q - Math.sin(q * Math.PI) * 24);
      if (it === "coin") coin(ctx, x - 1, y - 1, true); else storesBarrel(ctx, x - 3, y - 4);
    });
  }
  // (hearts a strongroom gave back fill one after the other, gold; a leg paid in health flashes them all)
  const mendFrom = Math.floor((run.hp - (fl.mended ?? 0)) / HEART);
  drawHeartsPlate(ctx, run.maxHp);
  drawHearts(ctx, fl.mendT ? run.hp - (fl.mended ?? 0) + Math.min(fl.mended ?? 0, Math.floor((MEND_FRAMES - fl.mendT) / 14) * HEART) : run.hp, run.maxHp, 10, 10, (i) =>
    fl.hungerT > 0 && (fl.hungerT >> 2) % 2 === 0 ? C.gold3 : fl.mendT && fl.mended && i >= mendFrom && (MEND_FRAMES - fl.mendT) % 14 < 6 && i === mendFrom + Math.floor((MEND_FRAMES - fl.mendT) / 14) ? C.gold3 : null);
  // which sea: one, two or three anchors top right
  for (let s = 0; s <= run.sea; s++) { const x = W - 16 - s * 12, y = 8; ctx.fillStyle = C.gold1; ctx.fillRect(x, y, 1, 8); ctx.fillRect(x - 3, y + 6, 7, 1); ctx.fillRect(x - 2, y + 1, 5, 1); ctx.fillRect(x - 3, y + 5, 1, 1); ctx.fillRect(x + 3, y + 5, 1, 1); }
  if (run.state === "dead" || run.state === "won") {
    ctx.globalAlpha = 0.6; ctx.fillStyle = C.sea0; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
    // the end of a voyage: the boat sunk; a won one has its own sequence (render/voyageend.ts)
    if (run.state === "won") { drawVoyageEnd(ctx, fl, tick); return; }
    else {
      sinking(ctx, bx, by, fl.endT - DEATH_END.open, tick); // (she starts down once the chart is out of the black)
      if (fl.endT < DEATH_END.open) { ctx.globalAlpha = 1 - fl.endT / DEATH_END.open; ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } // (out of the black his fall closed to)
    }
  }
}
