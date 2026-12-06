// mod.rusty-measure: «Ржавая мера», a talisman [Парирование][Пистоль]: a perfect parry turns a musket ball back.
import { describe, it, expect } from "vitest";
import { HEART } from "../../src/data/combat.ts";
import { playScene } from "./scene.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";

describe("Ржавая мера (mod.rusty-measure)", () => {
  it("a ball met with a perfect parry goes back into the musketeer; the hero is not touched", () => {
    const { w, events } = playScene("mod-rusty-measure");
    expect(events.some((e) => e.t === "reflect")).toBe(true);
    expect(events.some((e) => e.t === "talisman" && e.id === "rusty-measure")).toBe(true);
    expect(events.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
    expect(w.player.hp).toBe(4 * HEART);
  });
  it("without the charm the same parry does nothing to the ball: it wounds", () => {
    const cap = CAPTURES["mod-rusty-measure"]!, steps = cap.steps;
    try {
      cap.steps = steps.filter((s) => s[1] !== "give");
      const { w, events } = playScene("mod-rusty-measure");
      expect(events.some((e) => e.t === "reflect")).toBe(false);
      expect(w.player.hp).toBeLessThan(4 * HEART);
    } finally { cap.steps = steps; }
  });
});
