// mod.wind-rose: «Роза ветров», a tattoo: the blow from the inked slot throws farther down the wind.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { WINDWARD } from "../../src/data/combat.ts";

describe("Роза ветров (mod.wind-rose)", () => {
  it("the wind at his back: the inked cut throws the man farther than the un-inked one", () => {
    const thrown = (r: ReturnType<typeof playScene>) => r.w.foes[0]!.x - 228;
    expect(thrown(playScene("mod-wind-rose"))).toBeGreaterThan(thrown(without("mod-wind-rose")) * (WINDWARD - 0.5));
  });
});
