// mod.storm-vortex: «Штормовой вихрь», a trophy technique (the storm witch's squall): a vortex that pulls foes in.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Штормовой вихрь (mod.storm-vortex)", () => {
  it("the wind drawn in: men on both sides of him dragged toward his blade", () => {
    const { w } = playScene("mod-storm-vortex");
    expect(w.foes[0]!.x).toBeLessThan(290 - 20);
    expect(w.foes[1]!.x).toBeGreaterThan(120 + 20);
  });
});
