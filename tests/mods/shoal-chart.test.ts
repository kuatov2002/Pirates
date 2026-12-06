// mod.shoal-chart: «Карта мели», a talisman: sailing against the wind costs less provisions.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { choices, upwind, legCost } from "../../src/sim/run.ts";
import { RUN } from "../../src/data/seas.ts";

describe("Карта мели (mod.shoal-chart)", () => {
  it("against the wind the leg costs no more than with it; without the chart it costs more", () => {
    // (the wind turned until a leg open now runs into it)
    const run = playScene("mod-shoal-chart").fl!.run;
    for (let k = 0; k < 8 && !choices(run).some((n) => upwind(run, n)); k++) run.wind = (run.wind + 1) % 8;
    const up = choices(run).find((n) => upwind(run, n));
    expect(up).toBeDefined();
    expect(legCost(run, up!)).toBe(RUN.legCost);
    expect(legCost({ ...run, charms: [] }, up!)).toBe(RUN.legCost + RUN.upwindCost);
  });
});
