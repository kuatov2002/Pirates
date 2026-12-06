// mod.ghost-step: «Призрачный шаг», a trophy technique (the fog shade's vanish): a step to the foe's back.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Призрачный шаг (mod.ghost-step)", () => {
  it("gone, and at his back facing him: the thrust goes into a man looking the other way", () => {
    const { w, events } = playScene("mod-ghost-step");
    expect(events.filter((e) => e.t === "appear").length).toBe(2);
    expect(w.player.x).toBeGreaterThan(w.foes[0]!.x);
    expect(w.player.facing).toBe(-1);
    expect(events.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
  });
});
