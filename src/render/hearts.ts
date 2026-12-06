// The hero's hearts, as the fight, the chart and the quay all draw them: one heart per HEART units of health, each full,
// half (its left half red) or empty; `flash(i)` may tint heart i (a leg paid in health, a heart given back).
import { HEART } from "../data/combat.ts";
import { C } from "./scene.ts";

export function drawHearts(ctx: CanvasRenderingContext2D, hp: number, maxHp: number, x0: number, y: number, flash?: (i: number) => string | null): void {
  const n = Math.ceil(maxHp / HEART);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 10, units = Math.max(0, Math.min(HEART, hp - i * HEART)), tint = flash?.(i) ?? null;
    ctx.fillStyle = C.ink; for (let r = -4; r <= 4; r++) ctx.fillRect(x - (4 - Math.abs(r)), y + r, (4 - Math.abs(r)) * 2 + 1, 1);
    for (let r = -3; r <= 3; r++) {
      const half = 3 - Math.abs(r), l = x - half, w = half * 2 + 1;
      ctx.fillStyle = tint ?? C.red0; ctx.fillRect(l, y + r, w, 1); // empty
      if (!tint && units >= HEART) { ctx.fillStyle = C.red2; ctx.fillRect(l, y + r, w, 1); }
      else if (!tint && units > 0) { ctx.fillStyle = C.red2; ctx.fillRect(l, y + r, Math.min(w, x - l + 1), 1); } // (half: its left side)
    }
    if (!tint && units >= HEART) { ctx.fillStyle = C.gold3; ctx.fillRect(x - 1, y - 2, 1, 1); }
  }
}
