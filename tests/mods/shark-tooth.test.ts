// mod.shark-tooth: «Зуб акулы», a talisman [За бортом]: a foe gone over the side leaves coins on the planks.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Зуб акулы (mod.shark-tooth)", () => {
  it("over the rail he goes, and coins come up on the deck", () => {
    const { w, events } = playScene("mod-shark-tooth");
    expect(events.some((e) => e.t === "overboard" && e.kind === "foe")).toBe(true);
    expect(w.coins.length).toBe(2);
    for (const c of w.coins) expect(c.x).toBeLessThan(w.level.right);
  });
});
