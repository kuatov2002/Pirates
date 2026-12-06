// mod.long-reach: «Длинная рука», a chain modifier: the next blow reaches farther.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Длинная рука (mod.long-reach)", () => {
  it("a stride off, the cut carrying it arrives; the plain cut falls short", () => {
    expect(playScene("mod-long-reach").events.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
    expect(strike(["light1", null, null, null], (w) => { w.foes[0]!.x = 244; }).events.some((e) => e.t === "hit")).toBe(false);
  });
});
