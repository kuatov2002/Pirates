// mod.sailmaker-needle: «Иголка парусника», a talisman [Канат]: a cut rope comes down on the foes under it.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Иголка парусника (mod.sailmaker-needle)", () => {
  it("the halyard parted: the man by its pin goes down in its coils; without, he stands", () => {
    const cut = playScene("mod-sailmaker-needle").events.find((e) => e.t === "yardCut" || e.t === "ropeCut")!;
    expect(playScene("mod-sailmaker-needle").events.some((e) => e.t === "trip" && e.f === cut.f)).toBe(true);
    expect(without("mod-sailmaker-needle").events.some((e) => e.t === "trip")).toBe(false);
  });
});
