// mod.monk-beads: «Монастырские чётки», a talisman [Парирование]: the perfect-parry window does not shrink with pressing.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Монастырские чётки (mod.monk-beads)", () => {
  it("three nervy presses, then a parry ten frames early: perfect with the beads, a block without", () => {
    expect(playScene("mod-monk-beads").events.some((e) => e.t === "parry" && e.target === "player")).toBe(true);
    const plain = without("mod-monk-beads").events;
    expect(plain.some((e) => e.t === "parry" && e.target === "player")).toBe(false);
    expect(plain.some((e) => e.t === "block" && e.target === "player")).toBe(true);
  });
});
