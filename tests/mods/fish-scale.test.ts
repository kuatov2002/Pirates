// mod.fish-scale: «Рыбья чешуя», a talisman: the water in a flooded hold does not slow him.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { FLOOD } from "../../src/data/combat.ts";

describe("Рыбья чешуя (mod.fish-scale)", () => {
  it("waist-deep, the same run carries him as far as on dry planks; without, the water holds him back", () => {
    const start = 360, run = playScene("mod-fish-scale").w.player.x - start, wade = without("mod-fish-scale").w.player.x - start;
    expect(wade).toBeLessThan(run * (FLOOD.wade + 0.15));
  });
});
