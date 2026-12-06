// mod.uplift: «Подъём», a chain modifier: the next blow throws the foe up.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Подъём (mod.uplift)", () => {
  const peak = (chain: Parameters<typeof strike>[0]) => { let top = 1e9; for (let f = 14; f < 50; f += 2) top = Math.min(top, strike(chain, () => {}, f).w.foes[0]!.y); return top; };
  it("the cut takes him off the planks; the plain cut leaves him on them", () => {
    expect(playScene("mod-uplift").events.some((e) => e.t === "hit")).toBe(true);
    const floor = strike(["light1", null, null, null], () => {}, 1).w.foes[0]!.y;
    expect(floor - peak(["uplift", "light1", null, null])).toBeGreaterThan(15);
    expect(floor - peak(["light1", null, null, null])).toBeLessThan(2);
  });
});
