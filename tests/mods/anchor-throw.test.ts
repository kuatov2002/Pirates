// mod.anchor-throw: «Якорный бросок», a trophy technique (the Baltic admiral's): it knocks flat and stoves in a deck
// over a hold (that part: tests/boss.test.ts).
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Якорный бросок (mod.anchor-throw)", () => {
  it("heavy+up swings the anchor down on him: a heavy hit that puts him on the planks", () => {
    const { w, events } = playScene("mod-anchor-throw");
    const hit = events.find((e) => e.t === "hit" && e.target === "foe");
    expect(hit && hit.t === "hit" && hit.heavy).toBe(true);
    expect(events.some((e) => e.t === "trip")).toBe(true);
    expect(w.build.charged[0]).toBe(false); // the slot's one use is spent
  });
});
