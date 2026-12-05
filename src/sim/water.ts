// Water below deck: each compartment of adjacent holds has its own water line. A blast inside one stoves in the
// planking and the sea comes in; the water slows whoever wades in it, lets him swim, and drowns him when it closes
// over his head for too long. Foes drown the same way.
import type { Level } from "../data/arena.ts";
import { FLOOD } from "../data/combat.ts";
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
}

/** How deep a fighter's feet are under the water line, 0 when dry. */
export function wetDepth(w: World, f: Fighter): number {
  const fl = floodAt(w, f.x, f.y);
  return fl ? Math.max(0, f.y - fl.level) : 0;
}

export const swimming = (w: World, f: Fighter) => wetDepth(w, f) > f.h * 0.55;

export function stepFloods(w: World): void {
  for (const fl of w.floods) {
    if (fl.rate === 0 || fl.level <= fl.top) continue;
    fl.level = Math.max(fl.top, fl.level - fl.rate);
    if (++fl.t % FLOOD.gurgleEvery === 0) w.events.push({ t: "flood", x: fl.breachX, y: fl.level });
  }
}

/** Air: held while the head is under, back quickly once it is out; out of air, the water wounds. */
export function breathe(w: World, f: Fighter, wound: (f: Fighter) => void): void {
  const fl = floodAt(w, f.x, f.y);
  const under = !!fl && f.y - f.h > fl.level + 2 && f.state !== "dead";
  if (!under) { f.breath = Math.min(FLOOD.breath, f.breath + 4); return; }
  f.breath--;
  if (f.breath > 0) return;
  if (-f.breath % FLOOD.drownEvery === 0) { w.events.push({ t: "gasp", x: f.x, y: f.y - f.h, kind: f.kind }); wound(f); }
}
