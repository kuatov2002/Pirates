// mod.sweep: «Подсечка», a chain technique: a low cut that puts the foe down on the planks.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Подсечка (mod.sweep)", () => {
  it("takes his feet: he goes down", () => {
    const { events } = playScene("mod-sweep");
    const hit = events.find((e) => e.t === "hit" && e.target === "foe");
    expect(hit).toBeDefined();
    expect(events.some((e) => e.t === "trip" && e.f === hit!.f)).toBe(true);
  });
});
