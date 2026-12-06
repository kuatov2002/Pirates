// mod.whale: «Кит», a tattoo: the blow from the inked slot hits posture harder.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Кит (mod.whale)", () => {
  it("the inked cut weighs on his balance more than half again as much", () => {
    expect(playScene("mod-whale").w.foes[0]!.posture).toBeGreaterThanOrEqual(without("mod-whale").w.foes[0]!.posture * 1.5);
  });
});
