// mod.hansa-debt: «Долг ганзе», cursed: gold at once, but merchants attack first.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { RUN } from "../../src/data/seas.ts";
import { BOARD } from "../../src/data/combat.ts";

describe("Долг ганзе (mod.hansa-debt)", () => {
  it("eight coins at once", () => {
    expect(playScene("mod-hansa-debt", 3).fl!.run.gold - without("mod-hansa-debt", 3).fl!.run.gold).toBe(RUN.debtGold);
  });
  it("aboard a merchant the crew come at him as he lands, with no grace; without the debt they give him his moment", () => {
    const firstBlow = (r: ReturnType<typeof playScene>) => { const b = r.events.find((e) => e.t === "board")!.f; return (r.events.find((e) => e.t === "telegraph" && e.f > b)?.f ?? Infinity) - b; };
    expect(firstBlow(playScene("mod-hansa-debt"))).toBeLessThan(10);
    expect(firstBlow(without("mod-hansa-debt"))).toBeGreaterThanOrEqual(BOARD.grace);
  });
});
