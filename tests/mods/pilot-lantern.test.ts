// mod.pilot-lantern: «Лоцманский фонарь», a talisman: the fog at the hero's back is lit: nothing comes out of it behind him.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Лоцманский фонарь (mod.pilot-lantern)", () => {
  it("the shade fades into the fog: with the lantern it comes out in front of him, without it behind", () => {
    const at = playScene("mod-pilot-lantern").events.find((e) => e.t === "appear")!.f;
    const lit = playScene("mod-pilot-lantern", at).w, dark = without("mod-pilot-lantern", at).w;
    expect(Math.sign(lit.foes[0]!.x - lit.player.x)).toBe(lit.player.facing);
    expect(Math.sign(dark.foes[0]!.x - dark.player.x)).toBe(-dark.player.facing);
  });
});
