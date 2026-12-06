import { FEEL } from "../data/feel.ts";
import type { Level } from "../data/arena.ts";
import { OVERBOARD, MARK } from "../data/combat.ts";
import { enemyType } from "../data/enemies.ts";
import type { Fighter, Foe, World } from "./types.ts";
import { carries, charmFired } from "./mods.ts";

export const approach = (v: number, target: number, step: number) =>
  v < target ? Math.min(v + step, target) : Math.max(v - step, target);

export function setState(f: Fighter, state: Fighter["state"], len = 0): void {
  if (state !== "hurt" && "brain" in f) (f as Fighter & { brain: { tripped: boolean } }).brain.tripped = false; // up off the planks
  f.state = state;
  f.stateT = 0;
  f.stateLen = len;
  f.swingHit = false;
  f.backHit = false;
  f.struck = undefined;
  f.blocked = false;
}

/** Integrate one frame: gravity (unless suspended), walls, deck and one-way platforms. Emits land events. */
export function integrate(w: World, f: Fighter, gravity: number, suspended = false): void {
  if (!suspended) f.vy = Math.min(f.vy + gravity, FEEL.maxFall);
  const prevX = f.x, prevY = f.y, L = w.level;
  f.x += f.vx;
  f.y += f.vy;
  const half = f.w / 2;
  if (f.over) { f.vy = Math.min(f.vy + gravity, FEEL.maxFall); return; } // over the side: nothing to stand on until the sea
  // the ship's ends have a low rail: a fighter thrown hard against it while not in control goes over
  const thrown = Math.abs(f.vx) >= OVERBOARD.speed && OVERBOARD.helpless.includes(f.state);
  // («Якорная цепь»: once a fight, a chain round his waist holds him at the rail he would have gone over)
  const held = () => { if (f.kind !== "player" || w.charms["anchor-chain"] || !carries(w, "anchor-chain")) return false; w.charms["anchor-chain"] = 1; charmFired(w, "anchor-chain"); return true; };
  const lowL = (L.rails?.left ?? "low") === "low", lowR = (L.rails?.right ?? "low") === "low";
  if (f.x < L.left + half) { if (thrown && lowL && !held()) { f.over = true; f.vy = Math.min(f.vy, -2); w.events.push({ t: "overboard", x: f.x, y: f.y, kind: f.kind }); return; } f.x = L.left + half; f.vx = Math.max(0, f.vx); }
  if (f.x > L.right - half) { if (thrown && lowR && !held()) { f.over = true; f.vy = Math.min(f.vy, -2); w.events.push({ t: "overboard", x: f.x, y: f.y, kind: f.kind }); return; } f.x = L.right - half; f.vx = Math.min(0, f.vx); }
  if (f.dropThrough > 0) f.dropThrough--;

  // solids block from the sides and from below; their tops are ground
  // the same 2 px edge allowance as standing support, so stepping off a ledge never snags on its side
  for (const s of L.solids) {
    const overlapY = f.y > s.y0 + 0.5 && f.y - f.h < s.y1;
    if (!overlapY || f.x + half <= s.x0 + 2 || f.x - half >= s.x1 - 2) continue;
    if (prevY - f.h >= s.y1 - 0.01 && f.vy < 0) { f.y = s.y1 + f.h; f.vy = 0; continue; } // head against a deck above
    if (prevY <= s.y0 + 0.5) continue; // landing on top is handled below
    // push out on the side the body came from
    if (prevX < (s.x0 + s.x1) / 2) { f.x = s.x0 + 2 - half; f.vx = Math.min(0, f.vx); }
    else { f.x = s.x1 - 2 + half; f.vx = Math.max(0, f.vx); }
  }

  const wasGround = f.onGround;
  let ground: number | null = null;
  if (f.y >= L.floorY) ground = L.floorY;
  if (f.vy >= 0) {
    for (const s of L.solids) {
      if (f.x + half > s.x0 + 2 && f.x - half < s.x1 - 2 && prevY <= s.y0 + 0.5 && f.y >= s.y0 && (ground === null || s.y0 < ground)) ground = s.y0;
    }
    if (f.dropThrough === 0) for (const p of L.platforms) {
      if (f.x >= p.x0 && f.x <= p.x1 && prevY <= p.y + 0.01 && f.y >= p.y && (ground === null || p.y < ground)) ground = p.y;
    }
  }
  if (ground !== null) {
    if (!wasGround && f.vy > 0.5) w.events.push({ t: "land", x: f.x, y: ground, speed: f.vy, kind: f.kind });
    f.y = ground;
    f.vy = 0;
    f.onGround = true;
  } else {
    // still standing if the feet are on a surface
    f.onGround = f.vy >= 0 && (
      L.solids.some((s) => f.x + half > s.x0 + 2 && f.x - half < s.x1 - 2 && Math.abs(f.y - s.y0) < 0.01) ||
      (f.dropThrough === 0 && L.platforms.some((p) => f.x >= p.x0 && f.x <= p.x1 && Math.abs(f.y - p.y) < 0.01)));
    if (f.onGround) f.vy = 0;
  }
}

/** The first walkable surface at or below (x, y): a solid top, a one-way deck, or the level's floor line. */
export function groundBelow(level: Level, x: number, y: number): number {
  let g = level.floorY;
  for (const s of level.solids) if (x > s.x0 && x < s.x1 && s.y0 >= y - 0.5 && s.y0 < g) g = s.y0;
  for (const p of level.platforms) if (x >= p.x0 && x <= p.x1 && p.y >= y - 0.5 && p.y < g) g = p.y;
  return g;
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
  // a captain who has lost a mark stands steadier: what comes at him rocks him less (his second life is a fight)
  const steady = f.kind === "foe" && (f as Foe).brain.marks < (enemyType((f as Foe).type).marks ?? 1) ? MARK.steady : 1;
  f.posture = Math.min(max, f.posture + amount * steady);
  f.postureIdle = 0;
  return f.posture >= max;
}

/** Can a body w wide and h tall stand at x on the footing at `feet`: inside her rails, planks at that height under
 * him (not a hatch, not another deck), and no wall or cabin through him. */
export function standsAt(level: Level, x: number, feet: number, w: number, h: number): boolean {
  const half = w / 2;
  return x > level.left + 10 && x < level.right - 10 && Math.abs(groundBelow(level, x, feet - 1) - feet) < 0.5 &&
    !level.solids.some((s) => s.x0 + 2 < x + half && s.x1 - 2 > x - half && s.y0 < feet - 0.5 && s.y1 > feet - h);
}
