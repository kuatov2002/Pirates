// mod.whalebone: «Китовый ус», a talisman: a block costs half the posture.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Китовый ус (mod.whalebone)", () => {
  it("the same slash on the guard: half the posture spent", () => {
    const at = playScene("mod-whalebone").events.find((e) => e.t === "block")!.f;
    expect(playScene("mod-whalebone", at).w.player.posture * 2).toBeCloseTo(without("mod-whalebone", at).w.player.posture, 0);
  });
});
