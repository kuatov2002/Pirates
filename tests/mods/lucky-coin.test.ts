// mod.lucky-coin: «Счастливая монета», a talisman: now and then a blow costs no heart; more coins, likelier, never sure.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { hyperbolic } from "../../src/sim/mods.ts";

describe("Счастливая монета (mod.lucky-coin)", () => {
  it("of the cuts taken, some cost nothing, most do", () => {
    const { events } = playScene("mod-lucky-coin");
    const hits = events.filter((e) => e.t === "hit" && e.target === "player").length, saved = events.filter((e) => e.t === "talisman" && e.id === "lucky-coin").length;
    expect(saved).toBeGreaterThanOrEqual(1);
    expect(saved).toBeLessThan(hits);
  });
  it("its chance stacks hyperbolically: 20%, 33%, 43%, never 100%", () => {
    expect([1, 2, 3].map((x) => Math.round(hyperbolic(0.25, x) * 100))).toEqual([20, 33, 43]);
    expect(hyperbolic(0.25, 1000)).toBeLessThan(1);
  });
});
