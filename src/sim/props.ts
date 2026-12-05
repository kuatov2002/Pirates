// Things on deck that fighters use: powder barrels. A shot or a blast sets one off; the blast hurts everyone near
// it and sets off neighbouring barrels a few frames later, so a careless line of powder goes up in sequence.
import { ARENA } from "../data/arena.ts";
import { BARREL } from "../data/combat.ts";
import { hurtPlayer, hurtFoe } from "./combat.ts";
import type { World, Barrel } from "./types.ts";

export function createBarrels(): Barrel[] {
  return ARENA.barrels.map((x, i) => ({ id: 100 + i, x, y: ARENA.floorY, alive: true, fuse: 0 }));
}

export function ignite(b: Barrel, frames: number): void {
  if (b.alive && (b.fuse === 0 || b.fuse > frames)) b.fuse = frames;
}

export function stepBarrels(w: World): void {
  for (const b of w.barrels) {
    if (!b.alive || b.fuse === 0) continue;
    if (--b.fuse > 0) continue;
    b.alive = false;
    explodeAt(w, b.x, b.y - 9);
  }
}

/** A powder blast: hurts everyone in range and sets off barrels in range a few frames later. */
export function explodeAt(w: World, cx: number, cy: number): void {
  w.events.push({ t: "explosion", x: cx, y: cy });
  const p = w.player;
  if (p.state !== "dead" && Math.hypot(p.x - cx, p.y - 20 - cy) < BARREL.radius && p.invuln === 0)
    hurtPlayer(w, p, BARREL.damagePlayer, Math.sign(p.x - cx || 1) * BARREL.push, { x: p.x, y: p.y - 24 }, true);
  for (const f of w.foes) {
    if (f.state === "dead" || Math.hypot(f.x - cx, f.y - 20 - cy) >= BARREL.radius) continue;
    hurtFoe(w, f, BARREL.damageFoe, BARREL.postureFoe, Math.sign(f.x - cx || 1) * BARREL.push, { x: f.x, y: f.y - 24 }, true, 6);
  }
  for (const o of w.barrels) if (o.alive && Math.abs(o.x - cx) < BARREL.radius) ignite(o, BARREL.chainFuse);
}
