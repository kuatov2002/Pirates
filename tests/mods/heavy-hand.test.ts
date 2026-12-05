// mod.heavy-hand: «Тяжёлая рука», a chain modifier: the next blow throws the foe back harder.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Тяжёлая рука (mod.heavy-hand)", () => {
  it("the blow after it in the row throws him back about twice as far as the same blow plain", () => {
    expect(playScene("mod-heavy-hand").events.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
    const heavy = strike(["heavy-hand", "light1", null, null]).maxVx, plain = strike(["light1", null, null, null]).maxVx;
    expect(heavy).toBeGreaterThan(plain * 1.9);
  });
});
