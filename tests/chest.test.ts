// g5.chests: a chest in the hold takes three blows; the last springs the plank behind it, the hold starts to fill, and
// the coins it spills are the hero's if he gathers them; they come away with the loot.
import { describe, it, expect } from "vitest";
import { A } from "../src/sim/actions.ts";
import { createWorld, step } from "../src/sim/world.ts";
import { generateShip, shipCrew } from "../src/sim/shipgen.ts";
import { CHEST } from "../src/data/combat.ts";
import { startRun, stepFlow, SAIL_FRAMES, AFTER_WIN } from "../src/ui/runflow.ts";

function aboard(seed: number, type: "merchant" | "warship" | "fireship" | "ghost") {
  const { level } = generateShip(seed, type);
  const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level);
  for (const f of w.foes) { f.brain.passive = true; f.brain.cooldown = 1e9; }
  return w;
}

describe("chests in the hold (g5.chests)", () => {
  it("most ships with a hold carry one, standing on a hold floor clear of crates and stairs", () => {
    let n = 0, total = 0;
    for (const type of ["merchant", "warship", "fireship", "ghost"] as const) for (let s = 1; s <= 40; s++) {
      const { level } = generateShip(s, type);
      total++;
      for (const c of level.chests ?? []) {
        n++;
        expect(level.holds!.some((h) => c.x > h.x0 && c.x < h.x1 && c.y === h.floor)).toBe(true);
        expect(level.solids.some((q) => c.x + 9 > q.x0 && c.x - 9 < q.x1 && q.y0 < c.y - 0.5 && q.y1 > c.y - 14)).toBe(false);
      }
    }
    expect(n / total).toBeGreaterThan(0.5);
    expect(n / total).toBeLessThan(0.9);
  });

  it("three blows spring it: the hold leaks, coins spill, and walking over them fills the purse", () => {
    const w = aboard(1, "merchant"), p = w.player, c = w.chests[0]!;
    p.x = c.x - 22; p.y = c.y; p.vx = 0; p.vy = 0; p.onGround = true; p.facing = 1;
    const hits: number[] = [];
    for (let i = 0; i < 200 && !c.open; i++) {
      p.x = c.x - 22; p.facing = 1;
      step(w, i % 24 === 0 ? A.light : 0);
      for (const e of w.events) if (e.t === "chestHit") hits.push(e.blows);
    }
    expect(hits).toEqual([2, 1, 0]);
    expect(c.open).toBe(true);
    expect(w.floods.find((f) => c.x >= f.x0 && c.x <= f.x1)!.rate).toBe(CHEST.leak);
    expect(w.coins.length).toBeGreaterThanOrEqual(CHEST.coins[0]);
    const level0 = w.floods[0]!.level;
    // walk back and forth across the spill, hopping
    for (let i = 0; i < 900 && w.purse < w.coins.length; i++) step(w, (Math.floor(i / 110) % 2 ? A.right : A.left) | (i % 30 === 0 ? A.jump : 0)); // some land up on the crate stair
    expect(w.purse).toBe(w.coins.length);
    expect(w.floods[0]!.level).toBeLessThan(level0); // the water has been rising all the while
  });

  it("the purse comes away with the ship's loot", () => {
    const fl = startRun(3);
    stepFlow(fl, A.light); stepFlow(fl, 0);
    for (let i = 0; i < SAIL_FRAMES + 2 && !fl.world; i++) stepFlow(fl, 0);
    const w = fl.world!;
    for (let i = 0; i < 20; i++) step(w, 0);
    step(w, A.jump);
    w.purse = 5;
    for (const f of w.foes) { f.hp = 0; f.state = "dead"; }
    const gold = fl.run.gold;
    for (let i = 0; i < AFTER_WIN + 4; i++) { step(w, 0); stepFlow(fl, 0); }
    expect(fl.run.gold - gold).toBe(fl.goldGained);
    expect(fl.goldGained).toBeGreaterThanOrEqual(5 + 2);
  });
});
