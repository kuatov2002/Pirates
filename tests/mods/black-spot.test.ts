// mod.black-spot: «Чёрная метка», cursed: elites hunt the hero (they strike more often); trophies are read faster.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { createWorld, step } from "../../src/sim/world.ts";
import { startFoeAttack } from "../../src/sim/foe.ts";
import { grantMod } from "../../src/data/modifiers.ts";
import { CURSED } from "../../src/data/combat.ts";

describe("Чёрная метка (mod.black-spot)", () => {
  it("a plain slash of the elite duellist's, perfectly parried: his signature read; without the spot, not", () => {
    expect(playScene("mod-black-spot").events.some((e) => e.t === "read")).toBe(true);
    expect(without("mod-black-spot").events.some((e) => e.t === "read")).toBe(false);
  });
  it("the elites' pause between blows is shorter", () => {
    const pause = (spot: boolean) => { const w = createWorld(3, "duelist*"), f = w.foes[0]!; if (spot) grantMod(w, "black-spot"); let sum = 0; for (let i = 0; i < 40; i++) { startFoeAttack(w, f, "slash"); sum += f.brain.cooldown; } step(w, 0); return sum; };
    expect(pause(true) / pause(false)).toBeCloseTo(CURSED.spotCooldown, 1);
  });
});
