// mod.windward: «По ветру», a chain modifier: the next blow throws farther down the wind.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";
import { WINDWARD } from "../../src/data/combat.ts";

describe("По ветру (mod.windward)", () => {
  it("with the wind at his back the cut throws farther; into the wind, and without wind, as plain", () => {
    expect(playScene("mod-windward").events.some((e) => e.t === "hit")).toBe(true);
    const throwOf = (wind: number | null) => strike(["windward", "light1", null, null], (w) => { w.wind = wind; }).maxVx;
    expect(throwOf(4) / throwOf(0)).toBeCloseTo(WINDWARD, 1); // from the west it blows east, the way he cuts
    expect(throwOf(null)).toBeCloseTo(throwOf(0), 5);
  });
});
