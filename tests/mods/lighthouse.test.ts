// mod.lighthouse: «Маяк», a tattoo: the blow from the inked slot blinds with a flash.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Маяк (mod.lighthouse)", () => {
  it("the blade flashes short of the man facing it: he reels; un-inked, nothing", () => {
    const flash = playScene("mod-lighthouse").events.find((e) => e.t === "flash")!;
    expect(playScene("mod-lighthouse", flash.f + 1).w.foes[0]!.state).toBe("parried");
    expect(without("mod-lighthouse", flash.f + 1).w.foes[0]!.state).not.toBe("parried");
  });
});
