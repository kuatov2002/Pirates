// How a foe gets about a ship. The surfaces are the hero's (pathcheck.ts); the moves between them are a foe's: a hop
// onto anything up to HOP.maxRise above (a raised deck, a crate, a step of the hold's stair, the deck through a
// hatch), a drop off an edge or through a one-way deck, and the ratlines up to a yard. A foe on another surface than
// the hero takes the first move of the shortest route to him. The graph is built once per shape of the level (a
// fallen yard changes it) and is pure: it reads geometry only.
import type { Level } from "../data/arena.ts";
import { HOP } from "../data/combat.ts";
import { surfaces, surfaceAt, type Surface } from "./pathcheck.ts";
import { groundBelow, integrate } from "./body.ts";
import { FEEL } from "../data/feel.ts";
import type { World, Fighter } from "./types.ts";

// fromLo..fromHi: where along its surface the move can start (under an overlapping deck, anywhere beneath it)
// over: the top of the highest thing standing in the way (a crate between two stretches of deck) to rise past first
// at: the exact points the move was proven from (a foe walks to the nearest and goes from there)
export interface NavEdge { to: number; kind: "hop" | "drop" | "climb"; fromLo: number; fromHi: number; shroud?: number; walkOff?: number; over?: number; at?: number[] }
export interface NavGraph { S: Surface[]; edges: NavEdge[][] }

const cache = new WeakMap<object, NavGraph>();
export const NAV = {
  leapSpeed: 3.6, // the fastest a leap carries across
  upGap: 40, // the widest gap a hop up also crosses
  across: 3.2, // how fast a hop moves across once its feet are over the lip
  leap: 48, // the widest gap a foe leaps across (a hatch is 42)
  clear: 14, // a hop rises this far over the planks it lands on, so its feet clear the lip
  inboard: 10, // and comes down this far in from their end
};

export function navGraph(L: Level): NavGraph {
  const hit = cache.get(L.platforms);
  if (hit) return hit;
  const S = surfaces(L), edges: NavEdge[][] = S.map(() => []);
  const add = (a: Surface, e: NavEdge) => { if (e.to !== a.id && !edges[a.id]!.some((o) => o.to === e.to && o.kind === e.kind && o.fromLo === e.fromLo)) edges[a.id]!.push(e); }; // two ratlines to one yard are two routes
  for (const a of S) {
    // hops: onto any surface up to maxRise above, starting from the nearest point under or beside it
    for (const b of S) {
      const rise = a.y - b.y;
      if (rise <= 2 || rise > HOP.maxRise) continue;
      const gap = Math.max(b.x0 - a.x1, a.x0 - b.x1);
      if (gap > NAV.upGap) continue; // up and across a gap (a hatch below a castle's face) in one hop
      // beside it: from the end of this surface; beneath it: anywhere under it, kept in from its ends
      // beside: from a band in from this surface's end (the body must clear the face it rises along)
      const lo = b.x0 > a.x1 ? Math.max(a.x0, a.x1 - 16) : b.x1 < a.x0 ? a.x0 : Math.max(a.x0, b.x0 + 6), hi = b.x0 > a.x1 ? a.x1 : b.x1 < a.x0 ? Math.min(a.x1, a.x0 + 16) : Math.min(a.x1, b.x1 - 6);
      if (hi >= lo) add(a, { to: b.id, kind: "hop", fromLo: lo, fromHi: hi });
    }
    // leaps: across a gap (a hatch, a hole, the space between two decks) onto planks level with these or a little below
    for (const b of S) {
      const fall = b.y - a.y, gap = Math.max(b.x0 - a.x1, a.x0 - b.x1);
      if (fall < -2 || fall > 30 || gap < 4 || gap > NAV.leap) continue;
      const from = b.x0 > a.x1 ? a.x1 : a.x0, gx0 = Math.min(a.x1, b.x1), gx1 = Math.max(a.x0, b.x0);
      const tops = L.solids.filter((s) => s.x1 > gx0 && s.x0 < gx1 && s.y0 < a.y - 0.5 && s.y1 > a.y - 60).map((s) => s.y0);
      const over = tops.length ? Math.min(...tops) : undefined;
      if (over !== undefined && a.y - over > HOP.maxRise) continue; // too tall to leap
      add(a, { to: b.id, kind: "hop", fromLo: from, fromHi: from, over });
    }
    // drops: off either end, and through a one-way deck anywhere along it
    const oneWay = L.platforms.some((p) => Math.abs(p.y - a.y) < 0.01 && a.x0 >= p.x0 - 3 && a.x1 <= p.x1 + 3);
    for (const [x, from] of [[a.x1 + 10, a.x1], [a.x0 - 10, a.x0]] as const) {
      if (x < L.left || x > L.right) continue;
      const g = groundBelow(L, x, a.y + 1), b = surfaceAt(S, x, g);
      if (b && b.y > a.y + 2) add(a, { to: b.id, kind: "drop", fromLo: from, fromHi: from, walkOff: Math.sign(x - from) });
    }
    if (oneWay) for (let x = a.x0; x <= a.x1; x += 12) {
      const g = groundBelow(L, x, a.y + 1), b = surfaceAt(S, x, g);
      if (b && b.y > a.y + 2) add(a, { to: b.id, kind: "drop", fromLo: x, fromHi: Math.min(a.x1, x + 11) });
    }
  }
  // the ratlines: from the deck at their foot to the yard at their head
  (L.shrouds ?? []).forEach((r, i) => {
    const a = surfaceAt(S, r.x0, r.y0), b = surfaceAt(S, r.x1, r.y1);
    if (a && b) add(a, { to: b.id, kind: "climb", fromLo: r.x0, fromHi: r.x0, shroud: i });
  });
  // every hop, leap and walk-off is tried with a foe's own body from the points it starts from; a move that does
  // not land where it says is dropped, and its start is narrowed to the points that work
  // (a move that lands on some other surface than it meant is kept as a move to where it really lands)
  for (const a of S) {
    const out: NavEdge[] = [];
    for (const e of edges[a.id]!) {
      if (e.kind === "climb") { out.push(e); continue; }
      // only where a foe's body can stand: a takeoff flush against a wall cannot be walked to (bodies stop 2 px into it)
      const stands = (x: number) => !L.solids.some((s) => s.x0 + 2 < x + 8 && s.x1 - 2 > x - 8 && s.y0 < a.y - 0.5 && s.y1 > a.y - 40);
      const xs = (e.fromLo === e.fromHi ? [e.fromLo] : [...Array(9).keys()].map((k) => Math.round(e.fromLo + ((e.fromHi - e.fromLo) * k) / 8))).filter(stands);
      const byLanding = new Map<number, number[]>();
      for (const x of xs) { const to = tryMove(L, S, a, S[e.to]!, e, x); if (to >= 0 && to !== a.id) byLanding.set(to, [...(byLanding.get(to) ?? []), x]); }
      for (const [to, ok] of byLanding) if (!out.some((o) => o.to === to && o.kind === e.kind && o.fromLo === Math.min(...ok))) out.push({ ...e, to, fromLo: Math.min(...ok), fromHi: Math.max(...ok), at: ok });
    }
    edges[a.id] = out;
  }
  const g = { S, edges };
  cache.set(L.platforms, g);
  return g;
}

/** A hop in flight: where it lands, the lip it must rise past first, and whether it must rise before it moves across. */
export interface HopPlan { x: number; lip: number; up: boolean }
type Body = Pick<Fighter, "x" | "y" | "vx" | "vy" | "onGround">;

/** Start a hop or a leap from where the body stands toward a surface (rising past `over`, if something stands between). */
/** Where a hop from x onto a surface comes down: just inboard of the near end when it is beside him, a stride along
 * when he is under it. */
export function hopAim(x: number, to: Surface): number {
  const beside = to.x1 < x - 1 || to.x0 > x + 1;
  return beside ? (to.x1 < x ? to.x1 - NAV.inboard : to.x0 + NAV.inboard) : Math.max(to.x0 + 6, Math.min(to.x1 - 6, x + Math.sign((to.x0 + to.x1) / 2 - x) * 8));
}

export function launchHop(f: Body, to: Surface, over?: number, aim?: number): HopPlan {
  const lip = Math.min(to.y, over ?? to.y), rise = f.y - lip, beside = to.x1 < f.x - 1 || to.x0 > f.x + 1;
  const x = aim ?? hopAim(f.x, to);
  const vy = Math.sqrt(2 * FEEL.gravityDown * (Math.max(0, rise) + NAV.clear)), flight = vy / FEEL.gravityDown + Math.sqrt((2 * (NAV.clear + Math.max(0, f.y - to.y < 0 ? to.y - f.y : 0))) / FEEL.gravityDown);
  const up = rise > 2 && beside;
  f.vy = -vy; f.onGround = false;
  f.vx = up ? 0 : Math.max(-NAV.leapSpeed, Math.min(NAV.leapSpeed, (x - f.x) / flight));
  return { x, lip, up };
}

/** Each frame of a hop: no drift until the feet are over the lip, then across onto the planks. */
export function steerHop(f: Body, plan: HopPlan): void {
  if (plan.up) f.vx = f.y > plan.lip - 2 && f.vy < 0 ? 0 : Math.sign(plan.x - f.x) * Math.min(NAV.across, Math.abs(plan.x - f.x) / 3);
}

/** Try a move with a foe's body (16 px wide, 40 tall) from x: the surface it comes to rest on, or -1. */
function tryMove(L: Level, S: Surface[], a: Surface, b: Surface, e: NavEdge, x: number): number {
  const w = { level: L, events: [] as unknown[] } as unknown as World;
  const f = { x, y: a.y, vx: 0, vy: 0, w: 16, h: 40, onGround: true, dropThrough: 0, facing: 1, over: false, state: "hop", kind: "foe" } as unknown as Fighter;
  let plan: HopPlan | null = null;
  if (e.kind === "hop") plan = launchHop(f, b, e.over);
  else if (!e.walkOff) { f.dropThrough = 10; f.onGround = false; }
  for (let t = 0; t < 120; t++) {
    if (plan) steerHop(f, plan);
    else if (e.walkOff && f.onGround) f.vx = e.walkOff * 0.9;
    integrate(w, f, FEEL.gravityDown);
    if (f.onGround && t > 2 && (plan || Math.abs(f.y - a.y) > 0.5)) return surfaceAt(S, f.x, f.y)?.id ?? -1;
    if (f.y > L.h + 40) return -1;
  }
  return -1;
}

/** The surface a body stands on (or will land on), by its feet. */
export function surfaceOf(L: Level, g: NavGraph, x: number, y: number, onGround: boolean): Surface | undefined {
  // a body is held up while its feet overlap the edge, so a foe stands on a surface with his middle up to a half
  // body past its end: the nearest surface at his feet within that
  const feet = onGround ? y : groundBelow(L, x, y);
  return surfaceAt(g.S, x, feet) ?? g.S.filter((s) => Math.abs(s.y - feet) < 0.6 && x >= s.x0 - 8 && x <= s.x1 + 8).sort((a, b) => Math.min(Math.abs(x - a.x0), Math.abs(x - a.x1)) - Math.min(Math.abs(x - b.x0), Math.abs(x - b.x1)))[0];
}

/** The first move of the shortest route from one surface to another (fewest moves, then least walking). */
export function firstMove(g: NavGraph, from: number, to: number, x: number, skip: (e: NavEdge) => boolean = () => false): NavEdge | null {
  if (from === to) return null;
  const prev = new Map<number, { at: number; e: NavEdge }>(), queue = [from], seen = new Set([from]);
  while (queue.length) {
    const s = queue.shift()!;
    // nearer takeoffs first, so among equal routes the foe takes the one he is standing by
    const near = (e: NavEdge) => Math.abs(takeoff(e, x) - x);
    const out = [...g.edges[s]!].sort((p, q) => (s === from ? near(p) - near(q) : 0));
    for (const e of out) {
      if (seen.has(e.to) || skip(e)) continue;
      seen.add(e.to); prev.set(e.to, { at: s, e }); queue.push(e.to);
      if (e.to === to) {
        let cur = to;
        while (prev.get(cur)!.at !== from) cur = prev.get(cur)!.at;
        return prev.get(cur)!.e;
      }
    }
  }
  return null;
}

/** Every surface a foe can get to from this one. */
export function reachableFrom(g: NavGraph, from: number): Set<number> {
  const seen = new Set([from]), queue = [from];
  while (queue.length) for (const e of g.edges[queue.shift()!]!) if (!seen.has(e.to)) { seen.add(e.to); queue.push(e.to); }
  return seen;
}

/** Whether the straight line between two points clears every solid (a shot or a lob can see along it). */
export function clearLine(L: Level, x1: number, y1: number, x2: number, y2: number): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 5));
  for (let k = 1; k < n; k++) {
    const x = x1 + ((x2 - x1) * k) / n, y = y1 + ((y2 - y1) * k) / n;
    if (L.solids.some((s) => x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1)) return false;
  }
  return true;
}

/** Where a foe at x should start a move from: the nearest point it was proven from. */
export function takeoff(e: NavEdge, x: number): number {
  if (!e.at?.length) return Math.max(e.fromLo, Math.min(e.fromHi, x));
  return e.at.reduce((best, p) => (Math.abs(p - x) < Math.abs(best - x) ? p : best), e.at[0]!);
}
