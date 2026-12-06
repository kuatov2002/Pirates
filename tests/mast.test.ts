// g6.mast-counter (D090): «мачта на палубу» — a halyard parted drops its yard on the crowd under it, and it is too
// strong; the counters are in the ships: chain rigging (a blade rings off it, only a gun's shot parts it) and iron
// masts (nothing brings a yard down).
import { describe, it, expect } from "vitest";
import { createWorld, step, type World } from "../src/sim/world.ts";
import { generateShip, shipCrew } from "../src/sim/shipgen.ts";
import { groundBelow } from "../src/sim/body.ts";
import { A } from "../src/sim/actions.ts";
import { grantMod } from "../src/data/modifiers.ts";
import type { ShipType } from "../src/data/modules.ts";

function ship(type: ShipType["id"], seed: number): World {
  const { level } = generateShip(seed, type), w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level);
  for (const f of w.foes) { f.brain.passive = true; f.x = level.right - 30; }
  return w;
}
/** The hero by the pin of the first yard that has deck beside it, facing it; the crew under that yard. */
function atPin(w: World, gap: number, crew = false): void {
  // (on whichever side of the pin the deck is whole: a hatch may open on the other)
  const deck = (x: number, y: number) => Math.abs(groundBelow(w.level, x, y - 4) - (y + 14)) < 8;
  const yd = w.yards.find((q) => deck(q.pinX + gap, q.pinY) || deck(q.pinX - gap, q.pinY)) ?? w.yards[0]!, p = w.player, side = deck(yd.pinX + gap, yd.pinY) ? 1 : -1;
  p.x = yd.pinX + side * gap; p.y = groundBelow(w.level, p.x, yd.pinY - 4); p.facing = -side as 1 | -1; p.onGround = true;
  if (crew) w.foes.slice(0, 2).forEach((f, i) => { f.x = yd.x0 + 25 + i * 30; f.y = groundBelow(w.level, f.x, yd.y + 4); f.onGround = true; });
}
const play = (w: World, press: number, frames = 120) => { const ev: string[] = []; for (let i = 0; i < frames; i++) { step(w, i === 2 ? press : 0); ev.push(...w.events.map((e) => e.t)); } return ev; };

describe("the mast on the deck and its counters (g6.mast-counter)", () => {
  it("on a merchant's rope rigging a cut at the pin drops the yard on the men under it", () => {
    const w = ship("merchant", 1);
    expect(w.level.rigging).toBe("rope");
    atPin(w, 14, true);
    const hp = w.foes.slice(0, 2).map((f) => f.hp), ev = play(w, A.light);
    expect(ev).toContain("yardCut");
    expect(ev).toContain("yardLand");
    expect(w.foes.slice(0, 2).some((f, i) => f.hp < hp[i]!)).toBe(true);
  });

  it("on a warship's chain rigging the blade rings off the halyard; the hero's chainshot parts it", () => {
    const w = ship("warship", 1);
    expect(w.level.rigging).toBe("chain");
    atPin(w, 14);
    const ev = play(w, A.light, 40);
    expect(ev).not.toContain("yardCut");
    expect(ev).toContain("block");
    const v = ship("warship", 1);
    grantMod(v, "chainshot"); atPin(v, 60);
    expect(play(v, A.heavy | A.up, 80)).toContain("yardCut");
  });

  it("on iron masts nothing brings the yard down, not the blade and not the chainshot", () => {
    const w = ship("warship", 13);
    expect(w.level.rigging).toBe("iron");
    atPin(w, 14);
    expect(play(w, A.light, 40)).not.toContain("yardCut");
    const v = ship("warship", 13);
    grantMod(v, "chainshot"); atPin(v, 60);
    expect(play(v, A.heavy | A.up, 80)).not.toContain("yardCut");
  });

  it("about a third of warships have iron masts, the rest chain; other ships rope", () => {
    const kinds = new Map<string, number>();
    for (let s = 1; s <= 120; s++) { const r = generateShip(s, "warship").level.rigging!; kinds.set(r, (kinds.get(r) ?? 0) + 1); }
    expect(kinds.get("iron")! / 120).toBeGreaterThan(0.2);
    expect(kinds.get("iron")! / 120).toBeLessThan(0.5);
    for (const t of ["merchant", "fireship", "cog", "ghost"] as const) expect(generateShip(3, t).level.rigging).toBe("rope");
  });
});
