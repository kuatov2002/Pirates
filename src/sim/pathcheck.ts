// Pathability with the hero's real movement: surfaces are found from the level geometry, and the ways between them
// are found by simulating the same physics the sim uses (run, full and short jumps, walking off edges, dropping
// through one-way decks, the hook to an anchor, the ratlines). A level passes when every enemy slot can be reached from the start.
import { FEEL } from "../data/feel.ts";
import { HOOK } from "../data/combat.ts";
import type { Level } from "../data/arena.ts";
import { approach, integrate } from "./body.ts";
import type { Fighter, World } from "./types.ts";

export interface Surface { id: number; y: number; x0: number; x1: number }
const BODY_W = 12, BODY_H = 38, STEP = 4;

function blocked(L: Level, x: number, y: number): boolean {
  return L.solids.some((s) => s.x0 + 2 < x + BODY_W / 2 && s.x1 - 2 > x - BODY_W / 2 && s.y0 < y - 0.5 && s.y1 > y - BODY_H); // same 2 px allowance as integrate
}
function supported(L: Level, x: number, y: number): boolean {
  if (Math.abs(y - L.floorY) < 0.01) return true;
  // the same support rule as integrate: any body overlap beyond the 2 px edge allowance
  return L.solids.some((s) => Math.abs(s.y0 - y) < 0.01 && x + BODY_W / 2 > s.x0 + 2 && x - BODY_W / 2 < s.x1 - 2) || L.platforms.some((p) => Math.abs(p.y - y) < 0.01 && x >= p.x0 && x <= p.x1);
}

export function surfaces(L: Level): Surface[] {
  const ys = new Set<number>([L.floorY, ...L.solids.map((s) => s.y0), ...L.platforms.map((p) => p.y)]);
  const out: Surface[] = [];
  for (const y of [...ys].sort((a, b) => a - b)) {
    let start: number | null = null;
    for (let x = L.left + BODY_W / 2; x <= L.right - BODY_W / 2 + STEP; x += STEP) {
      const ok = x <= L.right - BODY_W / 2 && supported(L, x, y) && !blocked(L, x, y);
      if (ok && start === null) start = x;
      if (!ok && start !== null) { out.push({ id: out.length, y, x0: start, x1: x - STEP }); start = null; }
    }
  }
  return out;
}

export const surfaceAt = (S: Surface[], x: number, y: number) => S.find((s) => Math.abs(s.y - y) < 0.6 && x >= s.x0 - 3 && x <= s.x1 + 3);

/** Simulate a move from a standing point; returns where the probe comes to rest, or null. */
function simulate(L: Level, x: number, y: number, dir: number, jumpFrames: number, drop: boolean): { x: number; y: number } | null {
  const w = { level: L, events: [] as unknown[] } as unknown as World;
  const f = { x, y, vx: dir * FEEL.runSpeed, vy: 0, w: BODY_W, h: BODY_H, onGround: true, dropThrough: drop ? 10 : 0, facing: dir || 1, over: false, state: "move", kind: "player" } as unknown as Fighter;
  if (jumpFrames > 0) { f.vy = -FEEL.jumpVelocity; f.onGround = false; }
  else if (drop) f.onGround = false;
  let left = false;
  for (let t = 0; t < 240; t++) {
    f.vx = approach(f.vx, dir * FEEL.runSpeed, f.onGround ? FEEL.groundAccel : FEEL.airAccel);
    const g = f.vy < 0 ? (t < jumpFrames ? FEEL.gravityUp : FEEL.jumpCutGravity) : FEEL.gravityDown;
    integrate(w, f, g);
    if (!f.onGround) left = true;
    if (f.onGround && (left || t > 2)) {
      if (!left && dir !== 0 && t > 150) return null; // walked along without falling: nothing new
      if (left) return { x: f.x, y: f.y };
    }
    if (f.y > L.h + 50) return null;
  }
  return null;
}

/** Surfaces reachable from (x, y). */
export function reachable(L: Level, x: number, y: number): { S: Surface[]; seen: Set<number> } {
  const S = surfaces(L);
  const start = surfaceAt(S, x, y);
  const seen = new Set<number>();
  if (!start) return { S, seen };
  const queue = [start];
  seen.add(start.id);
  while (queue.length) {
    const s = queue.shift()!;
    const xs: number[] = [];
    for (let px = s.x0; px <= s.x1; px += 16) xs.push(px);
    xs.push(s.x1);
    const land = (p: { x: number; y: number } | null) => {
      if (!p) return;
      const t = surfaceAt(S, p.x, p.y);
      if (t && !seen.has(t.id)) { seen.add(t.id); queue.push(t); }
    };
    for (const px of xs) {
      for (const dir of [-1, 0, 1]) { land(simulate(L, px, s.y, dir, 22, false)); land(simulate(L, px, s.y, dir, 3, false)); }
      if (L.platforms.some((p) => Math.abs(p.y - s.y) < 0.01 && px >= p.x0 && px <= p.x1)) land(simulate(L, px, s.y, 0, 0, true));
      // the hook: an anchor within reach lifts the hero onto the deck or yard it hangs from
      for (const a of L.anchors) if (Math.hypot(a.x - px, a.y - (s.y - 34)) <= HOOK.range) land({ x: a.x, y: surfaceBelowAnchor(S, a.x, a.y) });
    }
    // the ratlines: up from the deck to the yard they reach, and back down
    for (const r of L.shrouds ?? []) {
      if (surfaceAt(S, r.x0, r.y0) === s) land({ x: r.x1, y: r.y1 });
      if (surfaceAt(S, r.x1, r.y1) === s) land({ x: r.x0, y: r.y0 });
    }
    // walking off either end
    land(simulate(L, s.x0, s.y, -1, 0, false));
    land(simulate(L, s.x1, s.y, 1, 0, false));
  }
  return { S, seen };
}

function surfaceBelowAnchor(S: Surface[], x: number, y: number): number {
  const c = S.filter((s) => s.y >= y && x >= s.x0 - 3 && x <= s.x1 + 3).sort((a, b) => a.y - b.y)[0];
  return c ? c.y : -1;
}

export interface PathReport { ok: boolean; unreachable: { x: number; y: number }[] }

/** Every target point (enemy slots, entries) must sit on a surface reachable from the start. */
export function checkLevel(L: Level, start: { x: number; y: number }, targets: { x: number; y: number }[]): PathReport {
  const { S, seen } = reachable(L, start.x, start.y);
  const unreachable = targets.filter((t) => { const s = surfaceAt(S, t.x, t.y); return !s || !seen.has(s.id); });
  return { ok: unreachable.length === 0, unreachable };
}
