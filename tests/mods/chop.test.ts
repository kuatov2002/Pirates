// mod.chop: «Рубящий», a chain technique: a wide cut from high, heavier on the balance.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";
import { PLAYER_ATTACKS } from "../../src/data/attacks.ts";

describe("Рубящий (mod.chop)", () => {
  it("one chop breaks a balance near gone; the plain first cut does not", () => {
    expect(playScene("mod-chop").w.foes[0]!.state).toBe("stagger");
    expect(strike(["light1", null, null, null], (w) => { w.foes[0]!.posture = 78; }).events.some((e) => e.t === "stagger")).toBe(false);
  });
  it("wider than any cut of the combo, from higher, and heavier on the balance", () => {
    const c = PLAYER_ATTACKS.chop;
    for (const k of ["light1", "light2", "light3"] as const) {
      const d = PLAYER_ATTACKS[k];
      expect(c.posture).toBeGreaterThanOrEqual(d.posture * 2);
      expect(c.height[1] - c.height[0]).toBeGreaterThan(d.height[1] - d.height[0]);
    }
  });
});
