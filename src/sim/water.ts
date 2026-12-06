// Water below deck: each compartment of adjacent holds has its own water line. A blast inside one stoves in the
// planking and the sea comes in; the water slows whoever wades in it, lets him swim, and drowns him when it closes
// over his head for too long. Foes drown the same way.
import type { Level } from "../data/arena.ts";
import { FLOOD, HEEL } from "../data/combat.ts";
import type { World, Flood, Fighter } from "./types.ts";

export function createFloods(level: Level): Flood[] {
  return (level.holds ?? []).map((h) => ({ ...h, level: h.floor, rate: 0, breachX: h.x0, t: 0 }));
}

/** The compartment a point inside the hull belongs to. */
export function floodAt(w: World, x: number, y: number): Flood | undefined {
  return w.floods.find((fl) => x >= fl.x0 && x <= fl.x1 && y > fl.top - 1 && y <= fl.floor + 1);
}

export const inMagazine = (w: World, x: number, y: number) => !!floodAt(w, x, y) && !!w.level.ship?.sections.some((s) => s.below === "magazine" && x >= s.x0 && x <= s.x1);

/** A blast inside a compartment opens it to the sea; a magazine's opens it wide. */
export function breachAt(w: World, x: number, y: number, strong: boolean): void {
  const fl = floodAt(w, x, y);
  if (!fl) return;
  const rate = strong ? FLOOD.blastRate : FLOOD.rate;
  if (fl.rate >= rate) return;
  fl.rate = rate;
  fl.breachX = Math.max(fl.x0 + 4, Math.min(fl.x1 - 4, x));
  w.events.push({ t: "breach", x: fl.breachX, y: fl.floor - 8, strong });
  // a magazine's hole is big enough to take the ship down by that end: the deck slopes towards it
  if (strong) {
    const dir = Math.sign(fl.breachX - (w.level.left + w.level.right) / 2) || 1;
    if (Math.abs(w.heel.target) < HEEL.max) { w.heel.target = dir * HEEL.max; w.events.push({ t: "groan", x: fl.breachX, y: fl.top, dir }); }
  }
}

/** The water line at x: level across the world, so on a heeling deck it stands deeper at the low end. */
export function waterAt(w: World, fl: Flood, x: number): number {
  return Math.max(fl.top, Math.min(fl.floor, fl.level - (x - (fl.x0 + fl.x1) / 2) * Math.tan(w.heel.angle)));
}

/** How fast a fighter standing on the sloping deck slides downhill (0 on an even keel). */
export const deckDrift = (w: World) => (w.heel.angle / HEEL.max) * HEEL.drift;

export function stepHeel(w: World): void {
  const h = w.heel;
  if (h.angle === h.target) return;
  h.angle = h.angle < h.target ? Math.min(h.target, h.angle + HEEL.rate) : Math.max(h.target, h.angle - HEEL.rate);
}

/** How deep a fighter's feet are under the water line, 0 when dry. */
export function wetDepth(w: World, f: Fighter): number {
  const fl = floodAt(w, f.x, f.y);
  return fl ? Math.max(0, f.y - waterAt(w, fl, f.x)) : 0;
}

export const swimming = (w: World, f: Fighter) => wetDepth(w, f) > f.h * 0.55;

/** The sea outside at x: the waterline, raised at the end she is settling by. */
export const seaAt = (w: World, x: number) => (w.level.seaY ?? 1e9) - (x - (w.level.left + w.level.right) / 2) * Math.tan(w.heel.angle);

export function stepFloods(w: World): void {
  for (const fl of w.floods) {
    // the sea comes in only up to its own level outside (at the breach), and higher as she settles by that end
    const cap = fl.capTo ?? Math.max(fl.top, seaAt(w, fl.breachX));
    if (fl.rate === 0 || fl.level <= cap) continue;
    fl.level = Math.max(cap, fl.level - fl.rate);
    if (++fl.t % FLOOD.gurgleEvery === 0) w.events.push({ t: "flood", x: fl.breachX, y: fl.level });
  }
}

/** Air: held while the head is under, back quickly once it is out; out of air, the water wounds. */
export function breathe(w: World, f: Fighter, wound: (f: Fighter) => void): void {
  const fl = floodAt(w, f.x, f.y);
  const under = !!fl && f.y - f.h > waterAt(w, fl, f.x) + 2 && f.state !== "dead";
  if (!under) { f.breath = Math.min(FLOOD.breath, f.breath + 4); return; }
  f.breath--;
  if (f.breath > 0) return;
  if (-f.breath % FLOOD.drownEvery === 0) { w.events.push({ t: "gasp", x: f.x, y: f.y - f.h, kind: f.kind }); wound(f); }
}
