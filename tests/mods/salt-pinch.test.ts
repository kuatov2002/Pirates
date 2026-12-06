// mod.salt-pinch: «Горсть соли», a talisman [Добивание]: a finisher gives the hero his balance back.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Горсть соли (mod.salt-pinch)", () => {
  it("his posture, worn to 70, is whole again after the finisher", () => {
    const { w, events } = playScene("mod-salt-pinch");
    const fin = events.find((e) => e.t === "finisher")!;
    expect(playScene("mod-salt-pinch", fin.f - 1).w.player.posture).toBeGreaterThan(30);
    expect(w.player.posture).toBe(0);
  });
});
