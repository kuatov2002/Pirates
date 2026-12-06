// mod.breach: «Пробой», a chain modifier: the next blow goes through a block.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";

describe("Пробой (mod.breach)", () => {
  it("into the shield bearer's iron: the cut goes through; the plain cut rings off it", () => {
    const { events } = playScene("mod-breach");
    expect(events.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
    const cap = CAPTURES["mod-breach"]!, steps = cap.steps;
    try {
      cap.steps = steps.map((s) => (s[2] === "build.chain" ? [1, "set", "build.chain", ["light1", null, null, null]] : s));
      const plain = playScene("mod-breach").events;
      expect(plain.some((e) => e.t === "block" && e.target === "foe")).toBe(true);
      expect(plain.some((e) => e.t === "hit" && e.target === "foe")).toBe(false);
    } finally { cap.steps = steps; }
  });
});
