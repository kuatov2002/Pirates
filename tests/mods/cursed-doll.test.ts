// mod.cursed-doll: «Проклятая кукла», cursed [Парирование]: every parry that does not come out perfect (a block, a parry into the air) costs a
// heart, never the last; each perfect parry gives one back (D091).
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { createWorld, step } from "../../src/sim/world.ts";
import { grantMod } from "../../src/data/modifiers.ts";
import { A } from "../../src/sim/actions.ts";
import { PARRY, HEART } from "../../src/data/combat.ts";

describe("Проклятая кукла (mod.cursed-doll)", () => {
  it("a block costs a heart; the perfect parry after gives it back; without the doll neither", () => {
    const { events } = playScene("mod-cursed-doll");
    const block = events.find((e) => e.t === "block" && e.target === "player")!, parry = events.find((e) => e.t === "parry" && e.target === "player")!;
    expect(playScene("mod-cursed-doll", block.f).w.player.hp).toBe(2 * HEART);
    expect(playScene("mod-cursed-doll", parry.f).w.player.hp).toBe(3 * HEART);
    expect(without("mod-cursed-doll", block.f).w.player.hp).toBe(3 * HEART);
    expect(without("mod-cursed-doll", parry.f).w.player.hp).toBe(3 * HEART);
  });

  it("a parry pressed at nothing costs a heart once its stance runs out, but never the last", () => {
    const w = createWorld(3, "duelist");
    grantMod(w, "cursed-doll"); w.foes[0]!.x = 460; w.foes[0]!.brain.cooldown = 99999; w.player.hp = 2 * HEART;
    step(w, A.parry);
    for (let i = 0; i < PARRY.stanceFrames + 2; i++) step(w, 0);
    expect(w.player.hp).toBe(1 * HEART);
    step(w, A.parry);
    for (let i = 0; i < PARRY.stanceFrames + 2; i++) step(w, 0);
    expect(w.player.hp).toBe(1 * HEART);
  });
});
