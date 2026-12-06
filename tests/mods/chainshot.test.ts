// mod.chainshot: «Книппель», a trophy technique (the chainshot gunner's) [Канат]: tears the rigging along its line.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { TROPHY_G6 } from "../../src/data/combat.ts";

describe("Книппель (mod.chainshot)", () => {
  it("the chain down the deck: both slings over it parted, the halyard too, and the man beyond struck once", () => {
    const { w, events } = playScene("mod-chainshot");
    expect(events.filter((e) => e.t === "ropeCut").length).toBe(2);
    expect(events.some((e) => e.t === "yardCut")).toBe(true);
    expect(events.filter((e) => e.t === "hit" && e.target === "foe").length).toBe(1);
    expect(70 - w.foes[0]!.hp).toBe(TROPHY_G6.chainDamage);
  });
});
