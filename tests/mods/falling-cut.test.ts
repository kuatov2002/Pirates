// mod.falling-cut: «Нисходящий рез», a chain technique: a downward cut from a jump that stoves in weak planks.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Нисходящий рез (mod.falling-cut)", () => {
  it("thrown in the air, he drops onto it; landing over the hold, the deck gives under the blade", () => {
    const { events } = playScene("mod-falling-cut");
    expect(events.some((e) => e.t === "breach")).toBe(true);
    const airborne = playScene("mod-falling-cut", 25).w.player; // (the windup ends at 23: he is driven down onto it)
    expect(airborne.onGround).toBe(false);
    expect(airborne.vy).toBeGreaterThanOrEqual(6);
  });
});
