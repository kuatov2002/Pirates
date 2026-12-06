// g7.sea-strait (D096): the Storm Strait's sea rule. The spray soaks about half the powder on a warship's open
// decks; a soaked barrel lit only fizzles. A hold's powder stays dry, and a fireship keeps hers under tarpaulin.
import { describe, it, expect } from "vitest";
import { generateShip, shipCrew, DECK_Y } from "../src/sim/shipgen.ts";
import { createWorld, step } from "../src/sim/world.ts";
import { boardIn, ignite } from "../src/sim/props.ts";
import { startRun, boardingWorld } from "../src/ui/runflow.ts";
import type { ShipType } from "../src/data/modules.ts";
import type { SeaId } from "../src/data/seas.ts";

function ship(seed: number, type: ShipType["id"], sea: SeaId) {
  const { level } = generateShip(seed, type), w = createWorld(seed, shipCrew(seed, type, level.spawns?.length ?? 2).join(","), level);
  boardIn(w, sea);
  return w;
}

describe("the Storm Strait", () => {
  it("soaks about half of a warship's deck powder and none in her holds", () => {
    let deck = 0, wet = 0;
    for (let seed = 1; seed <= 100; seed++) for (const b of ship(seed, "warship", "strait").barrels) {
      if (b.y > DECK_Y + 0.5) { expect(b.wet, `seed ${seed}: a barrel in the hold`).toBeFalsy(); continue; }
      deck++; if (b.wet) wet++;
    }
    expect(deck).toBeGreaterThan(150);
    expect(wet / deck).toBeGreaterThan(0.4);
    expect(wet / deck).toBeLessThan(0.65);
  });
  it("a fireship's powder is dry, and no other sea soaks anything", () => {
    for (let seed = 1; seed <= 30; seed++) {
      expect(ship(seed, "fireship", "strait").barrels.some((b) => b.wet)).toBe(false);
      expect(ship(seed, "warship", "baltic").barrels.some((b) => b.wet)).toBe(false);
      expect(ship(seed, "cog", "skerries").barrels.some((b) => b.wet)).toBe(false);
    }
  });
  it("a soaked barrel lit fizzles and stands; a dry one beside it would have gone up", () => {
    const w = ship(5, "warship", "strait"), soaked = w.barrels.find((b) => b.wet)!, dry = w.barrels.find((b) => !b.wet && b.y <= DECK_Y + 0.5)!;
    expect(soaked && dry).toBeTruthy();
    for (const f of w.foes) f.brain.cooldown = 1e9;
    ignite(soaked, 2);
    const ev: string[] = [];
    for (let i = 0; i < 4; i++) { step(w, 0); ev.push(...w.events.map((e) => e.t)); }
    expect(ev).toContain("fizzle");
    expect(ev).not.toContain("explosion");
    expect(soaked.alive).toBe(true);
    ignite(dry, 2);
    for (let i = 0; i < 4; i++) { step(w, 0); ev.push(...w.events.map((e) => e.t)); }
    expect(ev).toContain("explosion");
  });
  it("a voyage's third sea boards her ships as the Strait's", () => {
    const fl = startRun(4); fl.run.sea = 2;
    for (const n of fl.run.seas[2]!.nodes) if (n.kind !== "port") expect(boardingWorld(fl, n).sea).toBe("strait");
  });
});
