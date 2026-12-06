// mod.deflector: «Отражатель», a chain modifier [Пистоль]: the next blow turns a ball back.
import { describe, it, expect } from "vitest";
import { HEART } from "../../src/data/combat.ts";
import { playScene } from "./scene.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";

describe("Отражатель (mod.deflector)", () => {
  it("the flat of the blade meets the ball: back into the musketeer; the plain cut does not, and the ball wounds", () => {
    const { w, events } = playScene("mod-deflector");
    expect(events.some((e) => e.t === "reflect")).toBe(true);
    expect(events.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
    expect(w.player.hp).toBe(4 * HEART);
    const cap = CAPTURES["mod-deflector"]!, steps = cap.steps;
    try {
      cap.steps = steps.map((s) => (s[2] === "build.chain" ? [1, "set", "build.chain", ["light1", null, null, null]] : s));
      expect(playScene("mod-deflector").w.player.hp).toBeLessThan(4 * HEART);
    } finally { cap.steps = steps; }
  });
});
