import { FEEL } from "../data/feel.ts";
import { ARENA } from "../data/arena.ts";
import { OVERBOARD } from "../data/combat.ts";
import type { Fighter, World } from "./types.ts";

export const approach = (v: number, target: number, step: number) =>
  v < target ? Math.min(v + step, target) : Math.max(v - step, target);

export function setState(f: Fighter, state: Fighter["state"], len = 0): void {
  f.state = state;
  f.stateT = 0;
  f.stateLen = len;
  f.swingHit = false;
  f.blocked = false;
}

/** Integrate one frame: gravity (unless suspended), walls, deck and one-way platforms. Emits land events. */
export function integrate(w: World, f: Fighter, gravity: number, suspended = false): void {
  if (!suspended) f.vy = Math.min(f.vy + gravity, FEEL.maxFall);
  const prevY = f.y;
  f.x += f.vx;
  f.y += f.vy;
  const half = f.w / 2;
  if (f.over) { f.vy = Math.min(f.vy + gravity, FEEL.maxFall); return; } // over the side: nothing to stand on until the sea
  // the ship's ends have a low rail: a fighter thrown hard against it while not in control goes over
  const thrown = Math.abs(f.vx) >= OVERBOARD.speed && OVERBOARD.helpless.includes(f.state);
  if (f.x < ARENA.left + half) { if (thrown) { f.over = true; f.vy = Math.min(f.vy, -2); w.events.push({ t: "overboard", x: f.x, y: f.y, kind: f.kind }); return; } f.x = ARENA.left + half; f.vx = Math.max(0, f.vx); }
  if (f.x > ARENA.right - half) { if (thrown) { f.over = true; f.vy = Math.min(f.vy, -2); w.events.push({ t: "overboard", x: f.x, y: f.y, kind: f.kind }); return; } f.x = ARENA.right - half; f.vx = Math.min(0, f.vx); }
  if (f.dropThrough > 0) f.dropThrough--;

  const wasGround = f.onGround;
  let ground: number | null = null;
  if (f.y >= ARENA.floorY) ground = ARENA.floorY;
  else if (f.vy >= 0 && f.dropThrough === 0) {
    for (const p of ARENA.platforms) {
      if (f.x >= p.x0 && f.x <= p.x1 && prevY <= p.y + 0.01 && f.y >= p.y) { ground = p.y; break; }
    }
  }
  if (ground !== null) {
    if (!wasGround && f.vy > 0.5) w.events.push({ t: "land", x: f.x, y: ground, speed: f.vy });
    f.y = ground;
    f.vy = 0;
    f.onGround = true;
  } else {
    // still standing on a platform if the feet are on its surface
    f.onGround = f.vy >= 0 && f.dropThrough === 0 && ARENA.platforms.some((p) => f.x >= p.x0 && f.x <= p.x1 && Math.abs(f.y - p.y) < 0.01);
    if (f.onGround) f.vy = 0;
  }
}

export function footsteps(w: World, f: Fighter): void {
  if (!f.onGround) return;
  f.walkPhase += Math.abs(f.vx);
  if (f.walkPhase >= 14) { f.walkPhase -= 14; w.events.push({ t: "step", x: f.x, y: f.y, kind: f.kind }); }
}

export function regenPosture(f: Fighter, delay: number, rate: number, max: number): void {
  f.postureIdle++;
  if (f.postureIdle > delay) f.posture = Math.max(0, f.posture - rate);
  if (f.posture > max) f.posture = max;
}

export function addPosture(f: Fighter, amount: number, max: number): boolean {
  f.posture = Math.min(max, f.posture + amount);
  f.postureIdle = 0;
  return f.posture >= max;
}
