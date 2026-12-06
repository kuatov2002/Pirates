// mod.hansa-debt: «Долг ганзе», cursed: gold at once, but merchants attack first.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { RUN } from "../../src/data/seas.ts";
import { BOARD } from "../../src/data/combat.ts";
import { startRun, boardingWorld } from "../../src/ui/runflow.ts";
import { grantMod } from "../../src/data/modifiers.ts";
import { step } from "../../src/sim/world.ts";
import { A } from "../../src/sim/actions.ts";

describe("Долг ганзе (mod.hansa-debt)", () => {
  it("eight coins at once", () => {
    expect(playScene("mod-hansa-debt", 3).fl!.run.gold - without("mod-hansa-debt", 3).fl!.run.gold).toBe(RUN.debtGold);
  });
  it("aboard a merchant the crew come at him as he lands, with no grace; without the debt they give him his moment", () => {
    // (a man waiting by where he comes aboard: with the debt he strikes at once, without it he lets the grace run out;
    // the voyage's first ship carries one teacher far down the deck, so a second-column merchant: D127)
    const firstBlow = (debt: boolean) => {
      const fl = startRun(3); if (debt) grantMod(fl, "hansa-debt");
      const node = fl.run.seas[0]!.nodes.find((n) => n.col === 1 && n.kind === "boarding" && n.ship === "merchant")!, w = boardingWorld(fl, node);
      let b = -1;
      for (let f = 0; f < 400; f++) {
        step(w, w.phase === "board" && f % 2 === 0 ? A.light : 0);
        if (b < 0 && w.events.some((e) => e.t === "board")) { b = f; const o = w.foes[0]!; o.x = w.player.x + 30; o.y = w.player.y; o.onGround = true; o.facing = -1; }
        if (b >= 0 && w.events.some((e) => e.t === "telegraph")) return f - b;
      }
      return Infinity;
    };
    expect(firstBlow(true)).toBeLessThan(10);
    expect(firstBlow(false)).toBeGreaterThanOrEqual(BOARD.grace);
  });
});
