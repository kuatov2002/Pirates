// mod.guard-bash: «Удар гардой», a chain technique: a short blow of the hilt that breaks a guard.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { PLAYER_ATTACKS } from "../../src/data/attacks.ts";

describe("Удар гардой (mod.guard-bash)", () => {
  it("the hilt into a raised shield cracks the guard: he staggers open", () => {
    const { w, events } = playScene("mod-guard-bash");
    expect(events.some((e) => e.t === "guardbreak" && e.target === "foe")).toBe(true);
    expect(w.foes[0]!.state).toBe("stagger");
  });
  it("against a guard it weighs more than any plain cut of the combo", () => {
    for (const k of ["light1", "light2", "light3"] as const) expect(PLAYER_ATTACKS.pommel.blockPosture).toBeGreaterThan(PLAYER_ATTACKS[k].blockPosture);
  });
});
