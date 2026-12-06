// The flagship's strongroom over the chart: a cloth laid on the captain's table, three things from her hold on it in
// gilt frames, the one under the cursor lifted and glinting. No text: the same icons as the chain, the charms and the quay.
import type { Reward } from "../ui/reward.ts";
import { wareIcon, corners } from "./port.ts";
import { C } from "./scene.ts";
import { drawPreview } from "./port.ts";
import { W, H } from "./screen.ts";

const FRAME = 23, GAP = 18;

export function drawReward(ctx: CanvasRenderingContext2D, rw: Reward, tick: number): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 0.7; ctx.fillStyle = C.sea0; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  const n = rw.wares.length, total = n * FRAME + (n - 1) * GAP, x0 = Math.round((W - total) / 2), y0 = Math.round(H / 2 - FRAME / 2);
  // the table and its cloth
  ctx.fillStyle = C.wood1; ctx.fillRect(x0 - 30, y0 + FRAME + 6, total + 60, 6);
  ctx.fillStyle = C.wood3; ctx.fillRect(x0 - 30, y0 + FRAME + 6, total + 60, 1);
  ctx.fillStyle = C.red0; ctx.fillRect(x0 - 22, y0 - 10, total + 44, FRAME + 16);
  ctx.fillStyle = C.red1; ctx.fillRect(x0 - 22, y0 - 10, total + 44, 1);
  for (let x = x0 - 22; x < x0 + total + 22; x += 4) { ctx.fillStyle = C.gold1; ctx.fillRect(x, y0 + FRAME + 5, 2, 1); } // its fringe
  rw.wares.forEach((w, i) => {
    const on = i === rw.cursor, x = x0 + i * (FRAME + GAP), y = y0 - (on ? 3 : 0);
    ctx.fillStyle = on ? C.gold2 : C.gold0; ctx.fillRect(x, y, FRAME, FRAME);
    ctx.fillStyle = C.ink; ctx.fillRect(x + 2, y + 2, FRAME - 4, FRAME - 4);
    wareIcon(ctx, w, x + 6, y + 6);
    if (on) {
      corners(ctx, x - 3, y - 3, FRAME + 5, FRAME + 5, tick);
      const g = (tick >> 2) % 12; if (g < 3) { ctx.fillStyle = C.gold3; ctx.fillRect(x + 3 + g * 2, y + 1, 2, 1); } // a glint runs along the gilt
    }
  });
  // the one under the cursor, tried on the spot: a short fight with it fitted, above the table
  drawPreview(ctx, rw.wares[rw.cursor] ?? null, Math.round(W / 2 - 80), Math.max(6, y0 - 110));
}
