// mod.drench: «Мокрый», a chain modifier [Порох]: the next blow puts out fire and soaks powder.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";
import { strike } from "./chain-play.ts";

describe("Мокрый (mod.drench)", () => {
  it("a lit barrel at his side: the wet blade puts it out and it never goes up; the plain cut leaves it to blow", () => {
    expect(playScene("mod-drench").events.some((e) => e.t === "explosion")).toBe(false);
    const cap = CAPTURES["mod-drench"]!, steps = cap.steps;
    try {
      cap.steps = steps.map((s) => (s[2] === "build.chain" ? [1, "set", "build.chain", ["light1", null, null, null]] : s));
      expect(playScene("mod-drench").events.some((e) => e.t === "explosion")).toBe(true);
    } finally { cap.steps = steps; }
  });
  it("a burning man struck with it is put out", () => {
    const r = strike(["drench", "light1", null, null], (w) => { w.foes[0]!.burnT = 120; });
    expect(r.w.foes[0]!.burnT).toBe(0);
  });
});
