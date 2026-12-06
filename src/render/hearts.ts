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

export function drawHearts(ctx: CanvasRenderingContext2D, hp: number, maxHp: number, x0: number, y: number, flash?: (i: number) => string | null): void {
  const n = Math.ceil(maxHp / HEART);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * HEART_STEP - 5, top = y - 5, units = Math.max(0, Math.min(HEART, hp - i * HEART)), tint = flash?.(i) ?? null;
    SHAPE.forEach((row, j) => {
      for (let k = 0; k < row.length; k++) {
        const c = row[k]!;
        if (c === ".") continue;
        const lit = units >= HEART || (units > 0 && k <= 5); // (half: its left side)
        ctx.fillStyle = c === "k" ? C.ink : tint ?? (!lit ? (c === "d" ? C.ink : C.red0) : c === "h" ? C.gold3 : c === "d" ? C.red1 : C.red2);
        ctx.fillRect(x + k, top + j, 1, 1);
      }
    });
  }
}
