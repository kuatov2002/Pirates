import type { World } from "../sim/world.ts";
import { ARENA } from "../data/feel.ts";
import { W, H } from "./screen.ts";

// alpha: interpolation factor between the previous and current sim step.
export function drawWorld(ctx: CanvasRenderingContext2D, prev: { x: number; y: number }, w: World, alpha: number): void {
  ctx.fillStyle = "#1b2a3a";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#5a3a26";
  ctx.fillRect(0, ARENA.floorY, W, H - ARENA.floorY);
  ctx.fillStyle = "#7a5233";
  ctx.fillRect(0, ARENA.floorY, W, 2);

  const p = w.player;
  const x = Math.round(prev.x + (p.x - prev.x) * alpha);
  const y = Math.round(prev.y + (p.y - prev.y) * alpha);
  ctx.fillStyle = "#e8d9b0";
  ctx.fillRect(x - p.w / 2, y - p.h, p.w, p.h);
  ctx.fillStyle = "#c23b30";
  ctx.fillRect(p.facing > 0 ? x + 2 : x - 6, y - p.h + 6, 4, 3);
}
