// mod.rum-bottle: «Бутылка рома», a talisman: healing after a boarding, but the hero sways for a second.
import { describe, it, expect } from "vitest";
import { HEART } from "../../src/data/combat.ts";
import { RUN } from "../../src/data/seas.ts";
import { playScene } from "./scene.ts";
import { startRun, stepFlow, AFTER_WIN, SAIL_FRAMES } from "../../src/ui/runflow.ts";
import { grantMod } from "../../src/data/modifiers.ts";
import { step } from "../../src/sim/world.ts";
import { A } from "../../src/sim/actions.ts";

describe("Бутылка рома (mod.rum-bottle)", () => {
  it("a ship taken: a heart back, and he is to sway as he boards the next", () => {
    const fl = startRun(3);
    grantMod(fl, "rum-bottle");
    stepFlow(fl, A.light); stepFlow(fl, 0);
    for (let i = 0; i < SAIL_FRAMES + 2 && !fl.world; i++) stepFlow(fl, 0);
    const w = fl.world!;
    fl.run.hp = 2 * HEART; w.player.hp = 2 * HEART;
    for (const f of w.foes) { f.hp = 0; f.state = "dead"; }
    w.phase = "won";
    for (let i = 0; i < AFTER_WIN + 2; i++) { step(w, 0); stepFlow(fl, 0); }
    expect(fl.run.hp).toBe((3 + RUN.takenHeal[0]) * HEART); // (and the first sea's own heart back: D127)
    expect(fl.sway).toBe(true);
  });
  it("swaying, he comes over the rail helpless a moment", () => {
    const { w, events } = playScene("mod-rum-bottle");
    const board = events.find((e) => e.t === "board")!;
    expect(events.some((e) => e.t === "talisman" && e.id === "rum-bottle" && e.f === board.f)).toBe(true);
    expect(w.player.state).toBe("guardbreak");
  });
});
