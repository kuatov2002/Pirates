// mod.double-thrust: «Двойной укол», a chain technique: two quick thrusts from one press.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Двойной укол (mod.double-thrust)", () => {
  it("one press, two points, both in", () => {
    const { events } = playScene("mod-double-thrust");
    expect(events.filter((e) => e.t === "swing").length).toBe(2);
    expect(events.filter((e) => e.t === "hit" && e.target === "foe").length).toBe(2);
  });
});
