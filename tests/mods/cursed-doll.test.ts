// mod.cursed-doll: «Проклятая кукла», cursed [Парирование]: each block costs health; each perfect parry heals.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Проклятая кукла (mod.cursed-doll)", () => {
  it("a block costs a heart; the perfect parry after gives it back; without the doll neither", () => {
    const { events } = playScene("mod-cursed-doll");
    const block = events.find((e) => e.t === "block" && e.target === "player")!, parry = events.find((e) => e.t === "parry" && e.target === "player")!;
    expect(playScene("mod-cursed-doll", block.f).w.player.hp).toBe(2);
    expect(playScene("mod-cursed-doll", parry.f).w.player.hp).toBe(3);
    expect(without("mod-cursed-doll", block.f).w.player.hp).toBe(3);
    expect(without("mod-cursed-doll", parry.f).w.player.hp).toBe(3);
  });
});
