// mod.whirl: «Вертушка», a chain technique: a series of spins moving forward.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Вертушка (mod.whirl)", () => {
  it("turn after turn, walking on: three bites, and he has moved forward", () => {
    const { w, events } = playScene("mod-whirl");
    expect(events.filter((e) => e.t === "hit" && e.target === "foe").length).toBeGreaterThanOrEqual(3);
    expect(w.player.x).toBeGreaterThan(220);
  });
});
