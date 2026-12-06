// mod.shoulder-ram: «Толчок плечом», a chain technique: a shoulder rush through the foe.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Толчок плечом (mod.shoulder-ram)", () => {
  it("the rush carries him through: he ends on the man's far side", () => {
    const { w, events } = playScene("mod-shoulder-ram");
    expect(events.some((e) => e.t === "hit")).toBe(true);
    expect(w.player.x).toBeGreaterThan(w.foes[0]!.x);
  });
});
