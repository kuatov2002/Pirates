// Ship generator: a fixed skeleton per ship type, filled with hand-made modules and their variants, turned into a
// Level. Spaces below the main deck get a hatch and a crate stair back up. Deterministic for a seed.
import { MODULES, BELOW, SHIP_TYPES, DECK_THICK, HOLD_FLOOR, WATERLINE, CRATE, type ModuleKind, type Below, type Piece, type ShipType, type Tag } from "../data/modules.ts";
import type { Level, Solid, Platform, YardDef } from "../data/arena.ts";
import { makeRng, next, int } from "./rng.ts";
import { CHEST, GUN } from "../data/combat.ts";

export const DECK_Y = 200; // main deck in world px
const MARGIN = 40; // open water past each end of the hull
// crates stacked into a stair: tallest against the hull wall, stepping down towards the open hold floor
const GUN_CLEAR = 120; // px a deck gun stands from the boarding spot (or it must face it)
const PIT_MIN = 52; // px of open hold floor two bodies need to stand apart (two strides)
const BREACH_CLEAR = 60; // px a breach entry keeps from any foe's post
const STAIR = [{ dx: 0, w: 22, h: 3 * CRATE }, { dx: 22, w: 22, h: 2 * CRATE }, { dx: 44, w: 22, h: CRATE }] as const;

export interface Section { kind: ModuleKind; x0: number; x1: number; variant: number; below: Below; belowVariant: number; tags: Tag[] }
export interface ShipLayout {
  type: ShipType["id"];
  seed: number;
  sections: Section[];
  hatches: { x0: number; x1: number }[];
  foeSlots: { x: number; y: number }[];
  entries: { kind: "yard" | "bow" | "breach"; x: number; y: number }[];
  shrouds: { x0: number; y0: number; x1: number; y1: number }[];
  cannons: { x: number; y: number; facing: number }[];
  holes: { x0: number; x1: number }[]; // a ghost ship's rotten deck
}
export interface Ship { level: Level; layout: ShipLayout }

const pick = <T,>(r: ReturnType<typeof makeRng>, list: readonly T[]): T => list[int(r, 0, list.length - 1)]!;

export function generateShip(seed: number, typeId: ShipType["id"]): Ship {
  const r = makeRng(seed), T = SHIP_TYPES[typeId];
  // skeleton: [bow, repeated middle, ...stern parts]
  const head = T.skeleton[0]!, middle = [T.skeleton[1]!], tail = T.skeleton.slice(2);
  const kinds: ModuleKind[] = [];
  const choose = (k: ModuleKind | ModuleKind[]) => (Array.isArray(k) ? pick(r, k) : k);
  kinds.push(choose(head));
  const reps = int(r, T.repeat[0], T.repeat[1]);
  let last: ModuleKind | null = null;
  for (let i = 0; i < reps; i++) for (const k of middle) {
    let c = choose(k);
    if (c === last && Array.isArray(k) && k.length > 1) c = k.find((o) => o !== last) ?? c; // no two identical sections in a row
    kinds.push(c);
    last = c;
  }
  for (const k of tail) kinds.push(choose(k));

  const solids: Solid[] = [], platforms: Platform[] = [];
  const L: ShipLayout = { type: typeId, seed, sections: [], hatches: [], foeSlots: [], entries: [], shrouds: [], cannons: [], holes: [] };
  const barrels: { x: number; y: number }[] = [], cargo: { x: number; y: number; yardY: number }[] = [], anchors: { x: number; y: number }[] = [];
  let x = MARGIN;
  const usedVariants = new Map<ModuleKind, number>();
  for (const [ki, kind] of kinds.entries()) {
    const M = MODULES[kind];
    // vary: avoid repeating the variant used last time for this kind
    let v = int(r, 0, M.variants.length - 1);
    if (usedVariants.get(kind) === v) v = (v + 1 + int(r, 0, M.variants.length - 2)) % M.variants.length;
    usedVariants.set(kind, v);
    const belowOptions = T.below[kind] ?? [null];
    const below = pick(r, belowOptions);
    const bt = below ? BELOW[below] : null, bv = bt ? int(r, 0, bt.variants.length - 1) : 0;
    const sec: Section = { kind, x0: x, x1: x + M.w, variant: v, below, belowVariant: bv, tags: [...M.tags, ...(bt?.tags ?? [])] };
    L.sections.push(sec);
    // a castle at the stern faces aft: its step meets the stern's hull as a bow castle's meets the bow's (laid out as a
    // bow castle, its step stood off the hull in a 20 px gutter one body wide, and its ledge faced the wrong way)
    place(kind === "castle" && ki === kinds.length - 1 && ki > 0 ? mirror(M.variants[v]!, M.w) : M.variants[v]!, x, DECK_Y);
    if (bt) {
      const room = bt.variants[bv]!(M.w);
      // the crate stair at the room's left end, flush with the bulkhead (no gap a body can fall into), and the hatch
      // above its top step, flush too (no stub of deck a hop can catch on)
      const stairX = x;
      for (const s of STAIR) solids.push({ x0: stairX + s.dx, x1: stairX + s.dx + s.w, y0: DECK_Y + HOLD_FLOOR - s.h, y1: DECK_Y + HOLD_FLOOR });
      // the hatch sits over the top step and a little past it: under the deck the hero has no headroom on that step
      const hatch = { x0: stairX, x1: stairX + 42 };
      L.hatches.push(hatch);
      // clutter that would block the stair or the hatch column is left out
      room.solids = (room.solids ?? []).filter((s) => s.x0 + x > stairX + 80 || s.x1 + x < stairX - 4);
      room.platforms = (room.platforms ?? []).filter((p) => p.x0 + x > stairX + 80 || p.x1 + x < stairX - 4);
      place(room, x, DECK_Y);
      // deck slab with the hatch cut out, hold floor
      if (hatch.x0 > x) solids.push({ x0: x, x1: hatch.x0, y0: DECK_Y, y1: DECK_Y + DECK_THICK });
      solids.push({ x0: hatch.x1, x1: x + M.w, y0: DECK_Y, y1: DECK_Y + DECK_THICK });
      solids.push({ x0: x, x1: x + M.w, y0: DECK_Y + HOLD_FLOOR, y1: DECK_Y + HOLD_FLOOR + 12 });
    } else {
      solids.push({ x0: x, x1: x + M.w, y0: DECK_Y, y1: DECK_Y + HOLD_FLOOR + 12 }); // solid hull below this section
    }
    x += M.w;
  }
  const right = x;

  // a ghost ship's deck is rotten through over its holds: extra holes to fall into the dark
  if (T.brokenDeck) for (const s of L.sections) if (s.below && next(r) < 0.6) {
    const hx = s.x0 + int(r, 90, Math.max(91, s.x1 - s.x0 - 30));
    const hole = { x0: hx, x1: hx + 24 };
    if (L.hatches.some((h) => hole.x0 < h.x1 + 8 && hole.x1 > h.x0 - 8)) continue;
    L.holes.push(hole);
    cutDeck(solids, hole);
  }
  // a fireship carries powder on the open deck
  for (let i = 0; i < T.barrelsExtra; i++) {
    const s = pick(r, L.sections.filter((q) => q.kind === "waist"));
    if (s) barrels.push({ x: s.x0 + int(r, 14, s.x1 - s.x0 - 14), y: DECK_Y });
  }

  // template slots that landed over a hatch or hole slide to the nearest standing spot on their own deck
  // (and a slot whose deck was cleared away for the stair drops to the surface below it)
  const snapped = (pt: { x: number; y: number }) => {
    const ys = [pt.y, ...new Set([...solids.map((s) => s.y0), ...platforms.map((p) => p.y)].filter((y) => y > pt.y).sort((a, b) => a - b))];
    for (const y of ys) for (let d = 0; d < 80; d += 4) for (const sx of [pt.x + d, pt.x - d]) {
      const onGap = Math.abs(y - DECK_Y) < 0.5 && [...L.hatches, ...L.holes].some((h) => sx > h.x0 - 8 && sx < h.x1 + 8);
      if (!onGap && standable(sx, y)) return { x: sx, y };
    }
    return pt;
  };
  const standable = (sx: number, sy: number) =>
    (solids.some((s) => Math.abs(s.y0 - sy) < 0.5 && sx > s.x0 + 6 && sx < s.x1 - 6) || platforms.some((p) => Math.abs(p.y - sy) < 0.5 && sx >= p.x0 + 4 && sx <= p.x1 - 4)) &&
    !solids.some((s) => s.x0 < sx + 6 && s.x1 > sx - 6 && s.y0 < sy - 0.5 && s.y1 > sy - 38);
  L.foeSlots = L.foeSlots.map(snapped);
  // the hero boards over the bow: the first spot near the bow where he can stand, on the highest deck there
  let start = { x: MARGIN + 30, y: DECK_Y };
  find: for (let sx = MARGIN + 12; sx < MARGIN + 120; sx += 4) for (const sy of [...new Set(solids.map((s) => s.y0))].filter((y) => y <= DECK_Y).sort((a, b) => a - b)) if (standable(sx, sy)) { start = { x: sx, y: sy }; break find; }
  // a breach lands the hero in a hold: never right beside a foe's post (he would be cut down as he climbs in)
  L.entries = L.entries.map((e) => ({ ...e, ...snapped(e) })).filter((e) => e.kind !== "breach" || L.foeSlots.every((s) => Math.hypot(s.x - e.x, s.y - e.y) >= BREACH_CLEAR));

  // ratlines whose foot would stand over a hatch or a rotten hole start on the deck just past it
  for (const r of L.shrouds) {
    const gap = [...L.hatches, ...L.holes].find((h) => Math.abs(r.y0 - DECK_Y) < 0.5 && r.x0 > h.x0 - 8 && r.x0 < h.x1 + 8);
    if (gap) r.x0 = r.x1 > r.x0 ? gap.x1 + 10 : gap.x0 - 10;
  }
  // every yard aloft hangs on a halyard from the masthead to a pin on the bulwark, the lowest yard's pin aft of the
  // mast, the next forward, and so on, each clear of the span it would fall on
  const yards: YardDef[] = [];
  for (const s of L.sections) if (s.kind === "mast") {
    const ys = platforms.filter((q) => q.x0 >= s.x0 && q.x1 <= s.x1 && q.y < DECK_Y - 60).sort((a, b) => b.y - a.y);
    const mastX = Math.round((s.x0 + s.x1) / 2), mastTop = Math.min(...ys.map((q) => q.y), DECK_Y - 90) - 40;
    // topmast shrouds: from each yard up to the one above, at the end nearer the mast's ratlines
    for (let k = 0; k + 1 < ys.length; k++) {
      const lo = ys[k]!, hi = ys[k + 1]!, left = k % 2 === 0;
      L.shrouds.push({ x0: left ? lo.x0 + 6 : lo.x1 - 6, y0: lo.y, x1: left ? hi.x0 + 4 : hi.x1 - 4, y1: hi.y });
    }
    ys.forEach((q, k) => {
      const side = k % 2 ? 1 : -1, pinX = side < 0 ? Math.max(MARGIN + 6, q.x0 - 12 - 6 * k) : Math.min(right - 6, q.x1 + 12 + 6 * k);
      yards.push({ x0: q.x0, x1: q.x1, y: q.y, mastX, mastTop, pinX, pinY: DECK_Y - 14 });
    });
  }

  // compartments: a run of rooms side by side below deck is one space for the water
  const holds: { x0: number; x1: number; top: number; floor: number }[] = [];
  for (const s of L.sections) {
    if (!s.below) continue;
    const last = holds[holds.length - 1];
    if (last && last.x1 === s.x0) last.x1 = s.x1;
    else holds.push({ x0: s.x0, x1: s.x1, top: DECK_Y + DECK_THICK, floor: DECK_Y + HOLD_FLOOR });
  }
  // a stretch of hold floor too narrow for two men to stand apart (a pit between two crate stairs) gets a crate of its
  // own: a step to stand on, not a pit where bodies pile into each other
  for (const h of holds) {
    const on = solids.filter((s) => s.y0 < h.floor - 0.5 && s.y1 >= h.floor - 0.5 && s.x1 > h.x0 && s.x0 < h.x1).sort((a, b) => a.x0 - b.x0);
    let x = h.x0;
    for (const s of [...on, { x0: h.x1, x1: h.x1 }]) {
      if (s.x0 - x > 0.5 && s.x0 - x < PIT_MIN) {
        const crate = { x0: x, x1: s.x0, y0: h.floor - CRATE, y1: h.floor };
        solids.push(crate);
        // whatever stood on that floor (a post, a barrel, a way aboard) stands on the crate now
        for (const o of [...L.foeSlots, ...barrels, ...L.entries]) if (Math.abs(o.y - h.floor) < 0.5 && o.x >= crate.x0 - 2 && o.x <= crate.x1 + 2) o.y = crate.y0;
      }
      x = Math.max(x, s.x1);
    }
  }
  // a sea chest in one hold, wedged against the hull at an end (or further in), clear of stairs and crates
  const chests: { x: number; y: number }[] = [];
  if (holds.length && next(r) < CHEST.chance) {
    const h = pick(r, holds), floor = h.floor;
    const clear = (x: number) => !solids.some((s) => x + 9 > s.x0 && x - 9 < s.x1 && s.y0 < floor - 0.5 && s.y1 > floor - 14);
    const ends = next(r) < 0.5 ? [h.x0 + 12, h.x1 - 12] : [h.x1 - 12, h.x0 + 12];
    const x = [...ends, ...[0.25, 0.5, 0.75].map((k) => Math.round(h.x0 + (h.x1 - h.x0) * k))].find(clear);
    if (x !== undefined) chests.push({ x, y: floor });
  }

  // the deck gun that matters: well clear of where the hero comes aboard, or laid towards it from beyond its muzzle
  // (a gun beside the boarding spot, pointing away, is only furniture)
  // first choice: one laid on the boarding spot from within its shot, so it bears on the boarders as they come
  const bears = (c: { x: number; facing: number }) => Math.sign(start.x - c.x) === c.facing && Math.abs(start.x - c.x) >= GUN.muzzleClear && Math.abs(start.x - c.x) <= GUN.shotReach - 10;
  // a warship with none carries a bow chaser on her waist, laid forward along the deck at the boarders, somewhere
  // along the waist (a cannon run out the other way was never within shot of the boarding spot: no ship had one)
  // (the gun and its crew's place behind it both on whole planks, clear of hatches and holes: a place past the deck's
  // end left its gunner standing short of it at the lip, and the gun silent)
  const clearDeck = (x: number) => standable(x, DECK_Y) && ![...L.hatches, ...L.holes].some((h) => x > h.x0 - 12 && x < h.x1 + 12);
  const spots = typeId === "warship" ? [...Array(23).keys()].map((k) => start.x + GUN.muzzleClear + 30 + k * 4).filter((x) => clearDeck(x) && clearDeck(x + 16)) : [];
  const chaser = spots.length ? { x: spots[int(r, 0, spots.length - 1)]!, y: DECK_Y, facing: -1 } : undefined;
  const gun = L.cannons.find(bears) ?? chaser ?? L.cannons.find((c) => Math.abs(c.x - start.x) >= GUN_CLEAR);
  // no powder in front of the muzzle (22 px out from the gun's centre): the first shot blew it under the crew's feet
  const clearOfMuzzle = (b: { x: number; y: number }) => !gun || Math.abs(b.y - gun.y) > 1 || (b.x - gun.x) * gun.facing < 0 || (b.x - gun.x) * gun.facing > 22 + 48;

  const level: Level = {
    w: right + MARGIN, h: DECK_Y + HOLD_FLOOR + 40, left: MARGIN, right, floorY: DECK_Y + HOLD_FLOOR, seaY: DECK_Y + WATERLINE,
    platforms, solids, anchors, barrels: barrels.filter(clearOfMuzzle), cargo, yards, shrouds: L.shrouds, holds, chests, cannon: gun ? { x: gun.x, y: gun.y, facing: gun.facing } : null,
    rails: { left: kinds[0] === "castle" ? "high" : "low", right: kinds[kinds.length - 1] === "castle" ? "high" : "low" },
    // (D090) a warship's yards hang on chain, and some of them on iron masts: the counter to «мачта на палубу»
    rigging: typeId === "warship" ? (next(r) < 0.4 ? "iron" : "chain") : "rope",
    playerStart: start.x, foeStart: right - 60, startProbeY: start.y - 1, // boards over the bow rail
    // four enemy posts spread along the ship (deck, yards and holds alike)
    spawns: posts(L.foeSlots, solids),
    ship: L,
  };
  return { level, layout: L };

  /** Four posts spread along the ship, each its own foe slot; with fewer slots than posts, the extra man stands a
   * stride along the same footing (never two men on one spot: a crate step holds one body). */
  function posts(slots: { x: number; y: number }[], sol: Solid[]): { x: number; y: number }[] {
    const used = new Set<number>(), out: { x: number; y: number }[] = [];
    const fits = (x: number, y: number) => !sol.some((s) => s.x0 + 2 < x + 8 && s.x1 - 2 > x - 8 && s.y0 < y - 0.5 && s.y1 > y - 40) && sol.concat(platforms.map((q) => ({ x0: q.x0, x1: q.x1, y0: q.y, y1: q.y + 1 }))).some((s) => Math.abs(s.y0 - y) < 0.5 && x >= s.x0 && x <= s.x1);
    for (const k of [0.3, 0.5, 0.7, 0.9]) {
      if (!slots.length) break;
      const want = Math.min(slots.length - 1, Math.floor(k * slots.length));
      // (never one of the first slots the spread skips: those stand by the bow, where the hero comes aboard)
      // (nor one a stride from a post already taken: the two would shove each other apart on the first frame)
      const clear = (s: { x: number; y: number }) => !out.some((o) => Math.abs(o.y - s.y) < 1 && Math.abs(o.x - s.x) < 26);
      const free = [...slots.keys()].filter((i) => !used.has(i) && i >= Math.floor(0.3 * slots.length) && clear(slots[i]!)).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
      if (free !== undefined) { used.add(free); out.push(slots[free]!); continue; }
      const s = slots[want]!, spot = [28, -28, 56, -56].map((d) => ({ x: s.x + d, y: s.y })).find((c) => fits(c.x, c.y) && !out.some((o) => Math.abs(o.y - c.y) < 1 && Math.abs(o.x - c.x) < 26));
      if (spot) out.push(spot);
    }
    return out;
  }

  function place(p: Piece, ox: number, oy: number): void {
    for (const s of p.solids ?? []) solids.push({ x0: ox + s.x0, x1: ox + s.x1, y0: oy + s.y0, y1: oy + s.y1 });
    for (const q of p.platforms ?? []) platforms.push({ x0: ox + q.x0, x1: ox + q.x1, y: oy + q.y });
    for (const a of p.anchors ?? []) anchors.push({ x: ox + a.x, y: oy + a.y });
    for (const b of p.barrels ?? []) barrels.push({ x: ox + b.x, y: oy + b.y });
    for (const c of p.cargo ?? []) cargo.push({ x: ox + c.x, y: oy + c.y, yardY: oy + c.yardY });
    for (const f of p.foes ?? []) L.foeSlots.push({ x: ox + f.x, y: oy + f.y });
    for (const e of p.entries ?? []) L.entries.push({ kind: e.kind, x: ox + e.x, y: oy + e.y });
    for (const s of p.shrouds ?? []) L.shrouds.push({ x0: ox + s.x0, y0: oy + s.y0, x1: ox + s.x1, y1: oy + s.y1 });
    if (p.cannon) L.cannons.push({ x: ox + p.cannon.x, y: oy + p.cannon.y, facing: p.cannon.facing });
  }
}

/** A piece flipped end for end within its width. */
function mirror(p: Piece, w: number): Piece {
  const fx = <T extends { x: number }>(q: T): T => ({ ...q, x: w - q.x });
  return {
    ...p,
    solids: p.solids?.map((q) => ({ ...q, x0: w - q.x1, x1: w - q.x0 })),
    platforms: p.platforms?.map((q) => ({ ...q, x0: w - q.x1, x1: w - q.x0 })),
    anchors: p.anchors?.map(fx), barrels: p.barrels?.map(fx), cargo: p.cargo?.map(fx), foes: p.foes?.map(fx), entries: p.entries?.map(fx),
    shrouds: p.shrouds?.map((q) => ({ ...q, x0: w - q.x0, x1: w - q.x1 })),
    cannon: p.cannon && { ...p.cannon, x: w - p.cannon.x, facing: -p.cannon.facing },
  };
}

/** Cut a gap out of the main deck slab (hatches and holes). */
function cutDeck(solids: Solid[], gap: { x0: number; x1: number }): void {
  for (let i = solids.length - 1; i >= 0; i--) {
    const s = solids[i]!;
    if (s.y0 !== DECK_Y || s.y1 !== DECK_Y + DECK_THICK || s.x1 <= gap.x0 || s.x0 >= gap.x1) continue;
    solids.splice(i, 1);
    if (s.x0 < gap.x0) solids.push({ ...s, x1: gap.x0 });
    if (s.x1 > gap.x1) solids.push({ ...s, x0: gap.x1 });
  }
}

/** A ship's crew for its posts: drawn from her type's pool by the seed, so two ships of a type differ in who is aboard
 * as well as in their decks. No more than two of one kind. */
export function shipCrew(seed: number, type: ShipType["id"], posts: number): string[] {
  const pool = SHIP_TYPES[type].foes, r = makeRng(seed ^ 0x2c1b3c6d), out: string[] = [];
  for (let i = 0; i < posts; i++) {
    let pick = pool[int(r, 0, pool.length - 1)]!;
    for (let k = 0; k < 6 && out.filter((x) => x === pick).length >= 2; k++) pick = pool[int(r, 0, pool.length - 1)]!;
    out.push(pick);
  }
  return out;
}
