// mod.hourglass: «Песочные часы», a talisman [Добивание]: the slow beat after a finisher lasts twice as long.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { FINISH } from "../../src/data/combat.ts";

describe("Песочные часы (mod.hourglass)", () => {
  it("the slow motion after the finisher: twice its frames", () => {
    const at = playScene("mod-hourglass").events.find((e) => e.t === "talisman" && e.id === "hourglass")!.f;
    expect(playScene("mod-hourglass", at).w.slowmo - without("mod-hourglass", at).w.slowmo).toBe(FINISH.slowmoFrames); // (both have ticked once by then)
  });
});
