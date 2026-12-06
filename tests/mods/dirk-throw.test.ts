// mod.dirk-throw: «Бросок кортика», a chain technique [Канат]: a thrown dirk that cuts the ropes in its path.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";
import { DIRK } from "../../src/data/combat.ts";

describe("Бросок кортика (mod.dirk-throw)", () => {
  it("thrown down the deck, it parts the halyard at its pin", () => {
    const { events } = playScene("mod-dirk-throw");
    expect(events.some((e) => e.t === "throw" && e.kind === "dirk")).toBe(true);
    expect(events.some((e) => e.t === "yardCut")).toBe(true);
  });
  it("into a man out of a blade's reach, it wounds him", () => {
    const r = strike(["dirk", null, null, null], (w) => { w.foes[0]!.x = 300; }, 60);
    expect(70 - r.w.foes[0]!.hp).toBe(DIRK.damage);
  });
});
