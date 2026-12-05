// mod.salt-compass: «Солёный компас», a talisman [Парирование][За бортом]: a perfect parry at the rail sends the foe over.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Солёный компас (mod.salt-compass)", () => {
  it("a perfect parry at the rail throws him over it, and the charm says so", () => {
    const { events } = playScene("talisman-compass");
    expect(events.some((e) => e.t === "parry" && e.target === "player")).toBe(true);
    expect(events.some((e) => e.t === "talisman" && e.id === "salt-compass")).toBe(true);
    expect(events.some((e) => e.t === "overboard" && e.kind === "foe")).toBe(true);
  });
});
