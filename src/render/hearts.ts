// The hero's hearts, as the fight, the chart and the quay all draw them: one heart per HEART units of health, each full,
// half (its left half red) or empty, 11 px wide with an ink outline, so they read on the pale sky and on the dark chart
// alike (second stage: the old 7 px diamonds were under the size anything is read at a glance, research/audit/PROBLEMS.md
// #5). `flash(i)` may tint heart i (a heart just lost, a leg paid in health, a heart given back).
import { HEART } from "../data/combat.ts";
import { C } from "./scene.ts";

// k ink, r red, d its shaded underside, h the light on it; "." clear
const SHAPE = [
  ".kkk...kkk.",
  "khrrk.krrrk",
  "khrrrkrrrrk",
  "krrrrrrrrdk",
  "krrrrrrrrdk",
  ".krrrrrrdk.",
  "..krrrrdk..",
  "...krrdk...",
  "....kdk....",
  ".....k.....",
];
export const HEART_W = 11, HEART_STEP = 13;

// one small canvas per heart drawn (its fill and tint), made on first use: four hearts are four images, not 400 rects
const cache = new Map<string, HTMLCanvasElement>();
function heartImage(units: number, tint: string | null): HTMLCanvasElement {
  const key = `${units}:${tint}`, hit = cache.get(key);
  if (hit) return hit;
  const cv = Object.assign(document.createElement("canvas"), { width: HEART_W, height: SHAPE.length }), ctx = cv.getContext("2d")!;
  SHAPE.forEach((row, j) => {
    for (let k = 0; k < row.length; k++) {
      const c = row[k]!;
      if (c === ".") continue;
      const lit = units >= HEART || (units > 0 && k <= 5); // (half: its left side)
      ctx.fillStyle = c === "k" ? C.ink : tint ?? (!lit ? (c === "h" ? C.red1 : C.ink) : c === "h" ? C.gold3 : c === "d" ? C.red1 : C.red2);
      ctx.fillRect(k, j, 1, 1);
    }
  });
  cache.set(key, cv);
  return cv;
}

/** Off the deck (the chart, a leg, the quay) the hearts sit on a dark plate: empty ones are dark, and the land is too. */
export function drawHeartsPlate(ctx: CanvasRenderingContext2D, maxHp: number): void {
  const n = Math.ceil(maxHp / HEART);
  ctx.fillStyle = C.wood0; ctx.fillRect(2, 2, n * HEART_STEP + 6, 17); ctx.fillStyle = C.steel1; ctx.fillRect(3, 3, n * HEART_STEP + 4, 15);
}

export function drawHearts(ctx: CanvasRenderingContext2D, hp: number, maxHp: number, x0: number, y: number, flash?: (i: number) => string | null): void {
  const n = Math.ceil(maxHp / HEART);
  for (let i = 0; i < n; i++) ctx.drawImage(heartImage(Math.max(0, Math.min(HEART, hp - i * HEART)), flash?.(i) ?? null), x0 + i * HEART_STEP - 5, y - 5);
}
