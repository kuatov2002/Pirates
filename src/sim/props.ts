// Things on deck that fighters use: powder barrels. A shot or a blast sets one off; the blast hurts everyone near
// it and sets off neighbouring barrels a few frames later, so a careless line of powder goes up in sequence.
import type { Level } from "../data/arena.ts";
import { BARREL, CARGO } from "../data/combat.ts";
import { hurtPlayer, hurtFoe } from "./combat.ts";
import type { World, Barrel, Cargo } from "./types.ts";

export function createBarrels(level: Level): Barrel[] {
  return level.barrels.map((b, i) => ({ id: 100 + i, x: b.x, y: b.y, alive: true, fuse: 0 }));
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

export function createCargo(level: Level): Cargo[] {
  return level.cargo.map((c, i) => ({ id: 200 + i, x: c.x, y: c.y, yardY: c.yardY, vy: 0, state: "hanging", t: 0 }));
}

/** Cut the sling: a shadow grows on the deck first, then the crate drops. */
export function cutRope(w: World, c: Cargo): void {
  if (c.state !== "hanging") return;
  c.state = "cut";
  c.t = 0;
  w.events.push({ t: "ropeCut", x: c.x, y: c.y - 30 });
}

export function stepCargo(w: World): void {
  for (const c of w.cargo) {
    if (c.state === "cut" && ++c.t >= CARGO.warn) c.state = "falling";
    if (c.state !== "falling") continue;
    c.vy = Math.min(c.vy + 0.5, 9);
    c.y += c.vy;
    if (c.y < w.level.floorY) continue;
    c.y = w.level.floorY;
    c.state = "gone";
    w.events.push({ t: "cargoLand", x: c.x, y: c.y });
    const p = w.player, half = CARGO.w / 2 + 4;
    if (p.state !== "dead" && p.invuln === 0 && Math.abs(p.x - c.x) < half) hurtPlayer(w, p, CARGO.damagePlayer, Math.sign(p.x - c.x || 1) * 2, { x: p.x, y: p.y - 30 }, true);
    for (const f of w.foes) if (f.state !== "dead" && Math.abs(f.x - c.x) < half) hurtFoe(w, f, CARGO.damageFoe, CARGO.postureFoe, Math.sign(f.x - c.x || 1) * 2, { x: f.x, y: f.y - 30 }, true, 8);
  }
}
