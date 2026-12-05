// mod.lunge: «Выпад», a chain technique: a quick long thrust with a step in.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { PLAYER_ATTACKS } from "../../src/data/attacks.ts";

describe("Выпад (mod.lunge)", () => {
  it("from a stride off, out of a plain cut's reach, the lunge steps in and takes him", () => {
    const { w, events } = playScene("mod-lunge");
    const gap = 196 - 150; // the scene's spacing when light is pressed
    expect(gap).toBeGreaterThan(PLAYER_ATTACKS.light1.reach[1] + 8);
    expect(events.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
    expect(w.player.x).toBeGreaterThan(150); // the step in
  });
});
