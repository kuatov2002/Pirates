// mod.rusty-hook: «Ржавый крюк», cursed [Канат]: the hook sometimes slips; the pull is stronger.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { HOOK } from "../../src/data/combat.ts";
import { CURSED } from "../../src/data/combat.ts";

describe("Ржавый крюк (mod.rusty-hook)", () => {
  it("hook after hook at the same man: one slips off; without the rust, none does", () => {
    expect(playScene("mod-rusty-hook").events.some((e) => e.t === "talisman" && e.id === "rusty-hook")).toBe(true);
    expect(without("mod-rusty-hook").events.some((e) => e.t === "fizzle")).toBe(false);
  });
  it("when it bites it hauls harder", () => {
    const bite = playScene("mod-rusty-hook").events.find((e) => e.t === "hookAttach" && e.on === "foe")!;
    // (measured on the frame it bites, the pull already eased a touch by the planks: compared, not read off)
    const rusty = Math.abs(playScene("mod-rusty-hook", bite.f).w.foes[0]!.vx), clean = Math.abs(without("mod-rusty-hook", bite.f).w.foes[0]!.vx);
    expect(rusty / clean).toBeCloseTo(CURSED.hookPull, 1);
    expect(clean).toBeGreaterThan(HOOK.pullSpeed * 0.9);
  });
});
