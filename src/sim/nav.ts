// How a foe gets about a ship. The surfaces are the hero's (pathcheck.ts); the moves between them are a foe's: a hop
// onto anything up to HOP.maxRise above (a raised deck, a crate, a step of the hold's stair, the deck through a
// hatch), a drop off an edge or through a one-way deck, and the ratlines up to a yard. A foe on another surface than
// the hero takes the first move of the shortest route to him. The graph is built once per shape of the level (a
// fallen yard changes it) and is pure: it reads geometry only.
import type { Level } from "../data/arena.ts";
import { HOP } from "../data/combat.ts";
import { surfaces, surfaceAt, type Surface } from "./pathcheck.ts";
import { groundBelow } from "./body.ts";

// fromLo..fromHi: where along its surface the move can start (under an overlapping deck, anywhere beneath it)
// over: the top of the highest thing standing in the way (a crate between two stretches of deck) to rise past first
export interface NavEdge { to: number; kind: "hop" | "drop" | "climb"; fromLo: number; fromHi: number; shroud?: number; walkOff?: number; over?: number }
export interface NavGraph { S: Surface[]; edges: NavEdge[][] }

const cache = new WeakMap<object, NavGraph>();
export const NAV = {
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
      if (gap > 22) continue;
      // beside it: from the end of this surface; beneath it: anywhere under it, kept in from its ends
      const lo = b.x0 > a.x1 ? a.x1 : b.x1 < a.x0 ? a.x0 : Math.max(a.x0, b.x0 + 6), hi = b.x0 > a.x1 ? a.x1 : b.x1 < a.x0 ? a.x0 : Math.min(a.x1, b.x1 - 6);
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
  const g = { S, edges };
  cache.set(L.platforms, g);
  return g;
}

/** The surface a body stands on (or will land on), by its feet. */
export function surfaceOf(L: Level, g: NavGraph, x: number, y: number, onGround: boolean): Surface | undefined {
  return surfaceAt(g.S, x, onGround ? y : groundBelow(L, x, y));
}

/** The first move of the shortest route from one surface to another (fewest moves, then least walking). */
export function firstMove(g: NavGraph, from: number, to: number, x: number, skip: (e: NavEdge) => boolean = () => false): NavEdge | null {
  if (from === to) return null;
  const prev = new Map<number, { at: number; e: NavEdge }>(), queue = [from], seen = new Set([from]);
  while (queue.length) {
    const s = queue.shift()!;
    // nearer takeoffs first, so among equal routes the foe takes the one he is standing by
    const near = (e: NavEdge) => Math.abs(Math.max(e.fromLo, Math.min(e.fromHi, x)) - x);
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
