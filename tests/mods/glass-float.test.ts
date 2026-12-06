// mod.glass-float: «Стеклянный поплавок», a talisman [За бортом]: going over the side costs no heart.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { OVERBOARD, HEART } from "../../src/data/combat.ts";

describe("Стеклянный поплавок (mod.glass-float)", () => {
  it("over the rail and back aboard: no heart lost with the float, the full cost without", () => {
    const back = playScene("mod-glass-float").events.find((e) => e.t === "talisman" && e.id === "glass-float")!;
    expect(playScene("mod-glass-float", back.f).w.player.hp).toBe(4 * HEART);
    expect(without("mod-glass-float", back.f).w.player.hp).toBe((4 - OVERBOARD.playerDamage) * HEART);
  });
});
