// mod.leaky-flask: «Пробитая фляга», cursed: no healing in port; more gold.
import { describe, it, expect } from "vitest";
import { HEART } from "../../src/data/combat.ts";
import { playScene } from "./scene.ts";
import { startRun, stepFlow, AFTER_WIN, SAIL_FRAMES } from "../../src/ui/runflow.ts";
import { grantMod } from "../../src/data/modifiers.ts";
import { step } from "../../src/sim/world.ts";
import { A } from "../../src/sim/actions.ts";

describe("Пробитая фляга (mod.leaky-flask)", () => {
  it("the surgeon turns him away: two hearts he came with, two he leaves with, and his coin kept", () => {
    const fl = playScene("mod-leaky-flask").fl!;
    expect(fl.run.hp).toBe(2 * HEART);
    expect(fl.run.gold).toBe(9);
  });
  it("a ship taken gives half again her coin", () => {
    const loot = (flask: boolean) => {
      const fl = startRun(3);
      if (flask) grantMod(fl, "leaky-flask");
      stepFlow(fl, A.light); stepFlow(fl, 0);
      for (let i = 0; i < SAIL_FRAMES + 2 && !fl.world; i++) stepFlow(fl, 0);
      const w = fl.world!;
      for (const f of w.foes) { f.hp = 0; f.state = "dead"; }
      w.phase = "won";
      const before = fl.run.gold;
      for (let i = 0; i < AFTER_WIN + 2; i++) { step(w, 0); stepFlow(fl, 0); }
      return fl.run.gold - before;
    };
    expect(loot(true)).toBe(Math.round(loot(false) * 1.5));
  });
});
