// mod.broken-compass: «Сломанный компас», cursed: the wind changes at random; more nodes on the map.
import { describe, it, expect } from "vitest";
import { HEALTH } from "../../src/data/combat.ts";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { createRun, choices, sail, leaveNode } from "../../src/sim/run.ts";
import { SEAS } from "../../src/data/seas.ts";

describe("Сломанный компас (mod.broken-compass)", () => {
  it("taken, the seas still to come are a column longer", () => {
    // (drawn afresh: each sea's boardings one more than its own range allows, then the port and the flagship)
    const lost = playScene("mod-broken-compass", 2).fl!.run;
    expect(without("mod-broken-compass", 2).fl!.run.charms ?? []).toEqual([]);
    for (let i = 0; i < 3; i++) { const b = lost.seas[i]!.cols - 2, [lo, hi] = SEAS[i]!.boardings; expect(b).toBeGreaterThanOrEqual(lo + 1); expect(b).toBeLessThanOrEqual(hi + 1); }
  });
  it("the wind lurches to any quarter, not a point or two", () => {
    const lurches = (broken: boolean) => {
      const run = createRun(9); run.charms = broken ? ["broken-compass"] : [];
      let big = 0;
      for (let k = 0; k < 40 && run.state === "chart"; k++) { const w0 = run.wind; sail(run, choices(run)[0]!.id); const d = Math.abs(run.wind - w0) % 8; if (Math.min(d, 8 - d) > 2) big++; leaveNode(run); run.provisions = 10; run.hp = HEALTH.player; }
      return big;
    };
    expect(lurches(true)).toBeGreaterThan(0);
    expect(lurches(false)).toBe(0);
  });
});
