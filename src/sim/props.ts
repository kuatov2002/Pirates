// Things on deck that fighters use: powder barrels. A shot or a blast sets one off; the blast hurts everyone near
// it and sets off neighbouring barrels a few frames later, so a careless line of powder goes up in sequence.
import type { Level } from "../data/arena.ts";
import { BARREL, CARGO, YARD, HEEL, CHEST } from "../data/combat.ts";
import { groundBelow, approach } from "./body.ts";
import { breachAt, inMagazine, floodAt } from "./water.ts";
import { hurtPlayer, hurtFoe } from "./combat.ts";
import { carries, charmFired } from "./mods.ts";
import type { World, Barrel, Cargo, Yard, Chest, Player } from "./types.ts";
import { next, int } from "./rng.ts";
import { DECK_Y } from "./shipgen.ts";
import { STRAIT, type SeaId } from "../data/seas.ts";

export function createBarrels(level: Level): Barrel[] {
  return level.barrels.map((b, i) => ({ id: 100 + i, x: b.x, y: b.y, alive: true, fuse: 0, vx: 0, vy: 0, roll: 0 }));
}

/** What a ship carries from the sea she is boarded in. In the Storm Strait the spray soaks part of the powder on
 * her open decks: those barrels fizzle when lit (a fireship keeps hers under tarpaulin; a hold's stays dry). Drawn
 * from her seed and each barrel's id, never from the fight's PRNG. */
export function boardIn(w: World, sea: SeaId): void {
  w.sea = sea;
  if (sea !== "strait" || w.level.ship?.type === "fireship") return;
  for (const b of w.barrels) if (b.y <= DECK_Y + 0.5 && ((Math.imul(w.seed ^ 0x5bd1e995, 31) + Math.imul(b.id, 2654435761)) >>> 0) % 1000 < STRAIT.soaked * 1000) b.wet = true;
}

export function ignite(b: Barrel, frames: number): void {
  if (b.alive && (b.fuse === 0 || b.fuse > frames)) b.fuse = frames;
}

export function stepBarrels(w: World): void {
  slideBarrels(w);
  for (const b of w.barrels) {
    if (!b.alive || b.fuse === 0) continue;
    if (--b.fuse > 0) continue;
    // (powder under the water of a flooded compartment is soaked through as surely as by «Мокрый»)
    const drowned = floodAt(w, b.x, b.y - 4), under = !!drowned && drowned.level < b.y - 6;
    if (b.wet || under) { b.wet = true; w.events.push({ t: "fizzle", x: b.x, y: b.y - 9 }); continue; } // soaked powder: the fuse burns down to nothing
    b.alive = false;
    explodeAt(w, b.x, b.y - 9);
  }
}

/** On a heeling deck the loose barrels roll downhill: they stop against a wall, drop off a deck's edge, go over a
 * low rail into the sea, and shove whoever they roll into. */
function slideBarrels(w: World): void {
  const s = w.heel.angle / HEEL.max, L = w.level;
  // (a level deck: only a barrel set rolling, by the hook, moves, and the planks' drag brings it to rest)
  if (s === 0 && !w.barrels.some((b) => b.alive && b.vx !== 0)) return;
  for (const b of w.barrels) {
    if (!b.alive || (s === 0 && b.vx === 0)) continue;
    b.vx = s === 0 ? approach(b.vx, 0, BARREL.rollDrag) : approach(b.vx, s * HEEL.barrelDrift, HEEL.barrelAccel);
    const nx = b.x + b.vx;
    const wall = L.solids.some((q) => nx + 6 > q.x0 && nx - 6 < q.x1 && q.y0 < b.y - 1 && q.y1 > b.y - 16);
    // its staves rumble on the planks as it rolls, and it lands against what stops it with a thud
    const before = Math.floor(b.roll / 14);
    b.roll += Math.abs(b.vx);
    if (Math.floor(b.roll / 14) > before && Math.abs(b.vx) > 0.3) w.events.push({ t: "barrelRoll", x: b.x, y: b.y, speed: Math.abs(b.vx) });
    if (wall && Math.abs(b.vx) > 0.4) w.events.push({ t: "barrelThud", x: b.x, y: b.y });
    if (wall) b.vx = 0;
    else if (nx < L.left + 6 || nx > L.right - 6) {
      const low = (nx < L.left + 6 ? L.rails?.left : L.rails?.right) ?? "low";
      // on the open deck (not shut in a hold) a low rail lets it over the side
      if (low === "low" && !floodAt(w, b.x, b.y)) { b.alive = false; w.events.push({ t: "seaSplash", x: nx, y: b.y, kind: "foe" }); continue; }
      b.vx = 0;
    } else b.x = nx;
    const g = groundBelow(L, b.x, b.y - 2);
    if (g > b.y + 0.5) { b.vy = Math.min(b.vy + 0.5, 6); b.y = Math.min(g, b.y + b.vy); if (b.y >= g) w.events.push({ t: "barrelThud", x: b.x, y: b.y }); } else { b.y = g; b.vy = 0; }
    for (const f of [w.player, ...w.foes]) if (f.state !== "dead" && Math.abs(f.x - b.x) < 10 && Math.abs(f.y - b.y) < 6 && Math.abs(b.vx) > 0.5) { f.vx += b.vx * 0.6; b.vx *= 0.4; w.events.push({ t: "barrelThud", x: b.x, y: b.y }); }
  }
}

/** A powder blast: hurts everyone in range and sets off barrels in range a few frames later. */
export function explodeAt(w: World, cx: number, cy: number, playerDamage: number = BARREL.damagePlayer, holes = true): void {
  w.events.push({ t: "explosion", x: cx, y: cy });
  if (holes) breachAt(w, cx, cy + 9, inMagazine(w, cx, cy + 9));
  const p = w.player;
  if (p.state !== "dead" && Math.hypot(p.x - cx, p.y - 20 - cy) < BARREL.radius && p.invuln === 0) {
    // «Трубка капитана»: a man who keeps his pipe lit in a powder fight is not hurt by powder
    if (carries(w, "captain-pipe")) charmFired(w, "captain-pipe");
    else hurtPlayer(w, p, playerDamage, Math.sign(p.x - cx || 1) * BARREL.push, { x: p.x, y: p.y - 24 }, true);
  }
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
    // onto the first deck under it, not the level's floor line: on a generated ship that is down in the hull, where the
    // crate went through the planks and its shadow lay under the waterline (and it crushed anyone in its column)
    const ground = groundBelow(w.level, c.x, c.y);
    c.vy = Math.min(c.vy + 0.5, 9);
    c.y += c.vy;
    if (c.y < ground) continue;
    c.y = ground;
    c.state = "gone";
    w.events.push({ t: "cargoLand", x: c.x, y: c.y });
    const p = w.player, half = CARGO.w / 2 + 4, under = (f: { x: number; y: number }) => Math.abs(f.x - c.x) < half && Math.abs(f.y - ground) < CARGO.h;
    if (p.state !== "dead" && p.invuln === 0 && under(p)) hurtPlayer(w, p, CARGO.damagePlayer, Math.sign(p.x - c.x || 1) * 2, { x: p.x, y: p.y - 30 }, true);
    for (const f of w.foes) if (f.state !== "dead" && under(f)) hurtFoe(w, f, CARGO.damageFoe, CARGO.postureFoe, Math.sign(f.x - c.x || 1) * 2, { x: f.x, y: f.y - 30 }, true, 8);
  }
}

/** The level a world plays on: its own copy, so a dropped yard can take its platform and anchors away. */
export function liveLevel(base: Level): Level {
  return { ...base, platforms: [...base.platforms], anchors: [...base.anchors] };
}

export function createYards(level: Level): Yard[] {
  return (level.yards ?? []).map((d, i) => ({ id: 300 + i, ...d, y0: d.y, vy: 0, state: "up", t: 0, warn: YARD.warn, crushed: [] }));
}

/** An up yard whose span is over (x, y): the one a hero standing there would be crushed by. */
export function yardOver(w: World, x: number, y: number): Yard | undefined {
  return w.yards.find((yd) => yd.state === "up" && x >= yd.x0 - 2 && x <= yd.x1 + 2 && y > yd.y + 20);
}

/** Distance from a point to the halyard (masthead block to the pin on the bulwark). */
export function halyardDist(yd: Yard, x: number, y: number): number {
  const ax = yd.mastX, ay = yd.mastTop + 6, bx = yd.pinX, by = yd.pinY;
  const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
  return Math.hypot(x - (ax + t * (bx - ax)), y - (ay + t * (by - ay)));
}

/** Part the halyard: the yard sags on its lifts for a moment, its shadow on the deck darkening, then drops. */
/** `by`: what parts it. Chain rigging gives only to a gun's shot or lightning; iron masts to nothing: the blow rings off. */
export function cutYard(w: World, yd: Yard, warn: number = YARD.warn, by: "blade" | "ball" | "gun" | "storm" = "blade"): void {
  if (yd.state !== "up") return;
  const rig = w.level.rigging ?? "rope";
  if (rig === "iron" || (rig === "chain" && by !== "gun" && by !== "storm")) {
    if (by !== "storm" && w.tick - (yd.clangAt ?? -1e9) >= 20) { yd.clangAt = w.tick; w.events.push({ t: "block", x: yd.pinX, y: yd.pinY - 6, dir: 1, heavy: true, target: "foe" }); }
    return;
  }
  yd.state = "cut";
  yd.t = 0;
  yd.warn = warn;
  w.events.push({ t: "yardCut", x: yd.pinX, y: yd.pinY, x0: yd.x0, x1: yd.x1 });
}

export function stepYards(w: World): void {
  for (const yd of w.yards) {
    if (yd.state === "cut" && ++yd.t >= yd.warn) {
      yd.state = "falling";
      // its platform and the hook rings on it go with it; whoever stood on it falls too, and so do its slung crates
      const L = w.level as { platforms: Level["platforms"]; anchors: Level["anchors"] };
      L.platforms = L.platforms.filter((q) => !(q.y === yd.y0 && q.x0 >= yd.x0 - 1 && q.x1 <= yd.x1 + 1));
      // a hook bitten into a ring keeps its ring by identity: one on this yard comes down with it and lets go
      const h = w.player.hook, held = h && h.anchorIx >= 0 ? L.anchors[h.anchorIx] : undefined;
      L.anchors = L.anchors.filter((a) => !(a.x >= yd.x0 - 6 && a.x <= yd.x1 + 6 && Math.abs(a.y - yd.y0) < 8));
      if (h && held) { h.anchorIx = L.anchors.indexOf(held); if (h.anchorIx < 0) h.retract = true; }
      for (const c of w.cargo) if (c.yardY === yd.y0 && c.x >= yd.x0 && c.x <= yd.x1 && (c.state === "hanging" || c.state === "cut")) c.state = "falling";
      for (const f of [w.player, ...w.foes]) if (f.onGround && Math.abs(f.y - yd.y0) < 0.5 && f.x >= yd.x0 && f.x <= yd.x1) f.onGround = false;
    }
    if (yd.state !== "falling") continue;
    const land = groundBelow(w.level, (yd.x0 + yd.x1) / 2, yd.y + 1);
    yd.vy = Math.min(yd.vy + 0.5, 10);
    yd.y = Math.min(yd.y + yd.vy, land);
    // the beam sweeps down its whole span: anyone under it is struck once
    const crush = (f: World["player"] | World["foes"][number]) => {
      if (f.state === "dead" || f.over || yd.crushed.includes(f.id) || f.x < yd.x0 - 2 || f.x > yd.x1 + 2) return false;
      return f.y > yd.y && f.y - f.h < yd.y + 5;
    };
    const p = w.player;
    if (crush(p)) { yd.crushed.push(p.id); if (p.invuln === 0) hurtPlayer(w, p, YARD.damagePlayer, Math.sign(p.x - (yd.x0 + yd.x1) / 2 || 1) * 2.5, { x: p.x, y: p.y - 34 }, true); }
    for (const f of w.foes) if (crush(f)) { yd.crushed.push(f.id); hurtFoe(w, f, YARD.damageFoe, YARD.postureFoe, Math.sign(f.x - (yd.x0 + yd.x1) / 2 || 1) * 2.5, { x: f.x, y: f.y - 34 }, true, 10); }
    if (yd.y >= land) { yd.state = "down"; w.events.push({ t: "yardLand", x: (yd.x0 + yd.x1) / 2, y: land, x0: yd.x0, x1: yd.x1 }); }
  }
}

export function createChests(level: Level): Chest[] {
  return (level.chests ?? []).map((c) => ({ x: c.x, y: c.y, blows: CHEST.blows, open: false, shake: 0, lastSwing: -1 }));
}

/** The hero's blade on a chest's lock: each stroke (once per swing) knocks a blow off it and sticks for a moment; the
 * last springs the lid and the hull plank behind it, so the hold starts to fill, and spills the coins. */
export function strikeChests(w: World, p: Player, d: { reach: readonly [number, number]; height: readonly [number, number] }): void {
  const swing = p.swings;
  for (const c of w.chests) {
    if (c.open || c.lastSwing === swing) continue;
    const rel = (c.x - p.x) * p.facing;
    if (rel < d.reach[0] - 9 || rel > d.reach[1] + 9 || p.y + d.height[0] > c.y || p.y + d.height[1] < c.y - 14) continue;
    c.lastSwing = swing; c.blows--; c.shake = 8;
    p.freeze = Math.max(p.freeze, CHEST.hitstop);
    w.events.push({ t: "chestHit", x: c.x, y: c.y - 8, blows: c.blows });
    if (c.blows > 0) continue;
    c.open = true;
    w.events.push({ t: "chestOpen", x: c.x, y: c.y - 10 });
    const fl = floodAt(w, c.x, c.y - 2);
    if (fl && fl.rate < CHEST.leak) { fl.rate = CHEST.leak; fl.breachX = c.x; w.events.push({ t: "breach", x: c.x, y: c.y - 8, strong: false }); }
    const n = int(w.rng, CHEST.coins[0], CHEST.coins[1]);
    for (let i = 0; i < n; i++) w.coins.push({ x: c.x, y: c.y - 12, vx: (next(w.rng) < 0.5 ? -1 : 1) * (1.2 + next(w.rng) * 2.2), vy: -2.5 - next(w.rng) * 2, taken: false, t: 0, spin: int(w.rng, 0, 3) });
  }
}

/** Coins arc out, bounce once off the planks, settle slowly under water, and go to whoever walks over them. */
export function stepChests(w: World): void {
  for (const c of w.chests) if (c.shake > 0) c.shake--;
  const p = w.player, L = w.level;
  for (const k of w.coins) {
    if (k.taken) continue;
    k.t++;
    const fl = floodAt(w, k.x, k.y - 1), wet = !!fl && k.y > fl.level;
    k.vy = wet ? Math.min(k.vy + 0.1, CHEST.sink) : k.vy + 0.25;
    if (wet) k.vx *= 0.9;
    let nx = k.x + k.vx;
    if (fl) nx = Math.max(fl.x0 + 3, Math.min(fl.x1 - 3, nx)); // the hold's ends hold them in
    if (L.solids.some((s) => nx > s.x0 && nx < s.x1 && k.y > s.y0 + 1 && k.y - 3 < s.y1)) { k.vx = -k.vx * 0.5; nx = k.x; }
    k.x = nx;
    const ground = groundBelow(L, k.x, k.y - 1);
    if (k.vy > 0 && k.y + k.vy >= ground) { k.y = ground; k.vy = Math.abs(k.vy) > 1.5 && !wet ? -k.vy * 0.35 : 0; k.vx *= 0.6; }
    else k.y += k.vy;
    if (p.state !== "dead" && k.t > CHEST.settle && Math.abs(k.x - p.x) < CHEST.pickup && k.y <= p.y + 2 && k.y >= p.y - p.h) {
      k.taken = true; w.purse++;
      w.events.push({ t: "coin", x: k.x, y: k.y });
    }
  }
}
