// mod.spyglass: «Подзорная труба», a talisman [Пистоль]: the pistol reaches farther and a long shot finds the head.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { PISTOL, SPYGLASS } from "../../src/data/combat.ts";
import { createWorld, step } from "../../src/sim/world.ts";
import { A } from "../../src/sim/actions.ts";
import { grantMod } from "../../src/data/modifiers.ts";

describe("Подзорная труба (mod.spyglass)", () => {
  it("a long shot down the deck: twice the wound; without the glass, the plain wound", () => {
    const hp0 = 70;
    expect(hp0 - playScene("mod-spyglass").w.foes[0]!.hp).toBe(PISTOL.damage * SPYGLASS.crit);
    expect(hp0 - without("mod-spyglass").w.foes[0]!.hp).toBe(PISTOL.damage);
  });
  it("it reaches a man beyond the pistol's plain range", () => {
    const reach = (glass: boolean) => {
      const w = createWorld(1, "duelist"), f = w.foes[0]!;
      if (glass) grantMod(w, "spyglass");
      w.player.x = 60; w.player.facing = 1; f.x = 60 + PISTOL.range + 40; f.brain.passive = true;
      let hit = false;
      for (let i = 0; i < 60 && !hit; i++) { step(w, i === 2 ? A.shoot : 0); hit = w.events.some((e) => e.t === "bulletHit" && e.target === "foe"); }
      return hit;
    };
    expect(reach(true)).toBe(true);
    expect(reach(false)).toBe(false);
  });
});
