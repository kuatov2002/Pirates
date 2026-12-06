// mod.brass-earring: «Медная серьга», a talisman [Парирование]: every third perfect parry in a fight gives a heart back.
import { describe, it, expect } from "vitest";
import { HEART } from "../../src/data/combat.ts";
import { playScene } from "./scene.ts";

describe("Медная серьга (mod.brass-earring)", () => {
  it("three perfect parries: a heart back on the third, not before", () => {
    const { w, events } = playScene("mod-brass-earring");
    const parries = events.filter((e) => e.t === "parry" && e.target === "player"), rang = events.filter((e) => e.t === "talisman" && e.id === "brass-earring");
    expect(parries.length).toBe(3);
    expect(rang.map((e) => e.f)).toEqual([parries[2]!.f]);
    expect(w.player.hp).toBe(4 * HEART);
    expect(playScene("mod-brass-earring", parries[1]!.f + 1).w.player.hp).toBe(3 * HEART);
  });
});
