// mod.needleless-compass: «Компас без стрелки», a talisman: the chart hints at the profitable route.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { choices, fairLegs, legCost, upwind } from "../../src/sim/run.ts";
import { readFileSync } from "node:fs";

describe("Компас без стрелки (mod.needleless-compass)", () => {
  it("the legs it marks are the ones with the wind, the cheap ones; the chart draws the mark only with it", () => {
    const run = playScene("mod-needleless-compass").fl!.run, fair = fairLegs(run);
    expect(fair.length).toBeGreaterThan(0);
    for (const n of choices(run)) expect(fair.includes(n)).toBe(!upwind(run, n));
    for (const n of fair) expect(legCost(run, n)).toBeLessThanOrEqual(Math.min(...choices(run).map((m) => legCost(run, m))));
    expect(readFileSync("src/render/chart.ts", "utf8")).toContain('"needleless-compass"');
  });
});
