// mod.bosun-pause: «Пауза боцмана», a chain modifier: the next blow holds a long hitstop and weighs on the balance for sure.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";
import { techniqueDef } from "../../src/data/chain.ts";

describe("Пауза боцмана (mod.bosun-pause)", () => {
  it("a long held beat, and twenty more posture than the plain cut, into a guard as well", () => {
    expect(playScene("mod-bosun-pause").events.some((e) => e.t === "hit")).toBe(true);
    const held = techniqueDef("light1", ["bosun-pause"]), plain = techniqueDef("light1", []);
    expect(held.hitstop - plain.hitstop).toBe(6);
    expect(held.blockPosture - plain.blockPosture).toBe(20);
    expect(strike(["bosun-pause", "light1", null, null]).w.foes[0]!.posture - strike(["light1", null, null, null]).w.foes[0]!.posture).toBeGreaterThanOrEqual(19);
  });
});
