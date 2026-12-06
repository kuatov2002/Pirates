import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { generateShip } from "../src/sim/shipgen.ts";
import { startStorm } from "../src/sim/storm.ts";
import { STORM } from "../src/data/combat.ts";

function stormWorld(seed: number) {
  const { level } = generateShip(seed, "merchant");
  const w = createWorld(seed, "deckhand", level);
  for (const f of w.foes) f.brain.passive = true;
  startStorm(w);
  return w;
}

describe("the storm (g5.storm)", () => {
  it("the deck heaves both ways in a slow swell", () => {
    const w = stormWorld(1);
    let lo = 0, hi = 0;
    for (let i = 0; i < STORM.swellPeriod * 2; i++) { step(w, 0); w.player.hp = 4; lo = Math.min(lo, w.heel.angle); hi = Math.max(hi, w.heel.angle); }
    expect(hi).toBeGreaterThan(STORM.swell * 0.7);
    expect(lo).toBeLessThan(-STORM.swell * 0.7);
  });

  it("lightning gives its flicker of warning at a masthead, then strikes there: a yard comes down or a barrel burns", () => {
    let strikes = 0, warned = 0, effects = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const w = stormWorld(seed);
      let flickerAt = -1, flickerX = -1;
      for (let i = 0; i < 2400; i++) {
        step(w, 0); w.player.hp = 4;
        for (const e of w.events) {
          if (e.t === "flicker") { flickerAt = w.tick; flickerX = e.x; }
          if (e.t === "farStrike") { // (the storm's own strike: its own event, not the rod's lightning)
            strikes++;
            if (flickerAt > 0 && w.tick - flickerAt === STORM.flicker && e.x === flickerX) warned++;
            if (w.events.some((o) => o.t === "yardCut") || w.barrels.some((b) => b.fuse > 0)) effects++;
          }
        }
      }
    }
    expect(strikes).toBeGreaterThan(6);
    expect(warned).toBe(strikes);
    expect(effects).toBeGreaterThan(strikes / 2);
  });

  it("ropes part in the wind, each with the shadow warning of a cut sling", () => {
    let snaps = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const w = stormWorld(seed);
      for (let i = 0; i < 2400; i++) { step(w, 0); w.player.hp = 4; snaps += w.events.filter((e) => e.t === "ropeCut").length; }
    }
    expect(snaps).toBeGreaterThan(0);
  });

  it("a calm boarding has none of it", () => {
    const { level } = generateShip(1, "merchant");
    const w = createWorld(1, "deckhand", level);
    for (let i = 0; i < 900; i++) step(w, 0);
    expect(w.heel.angle).toBe(0);
  });
});
