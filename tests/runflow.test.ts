import { describe, it, expect } from "vitest";
import { A } from "../src/sim/actions.ts";
import { step } from "../src/sim/world.ts";
import { startRun, stepFlow, SAIL_FRAMES, AFTER_WIN } from "../src/ui/runflow.ts";
import { choices } from "../src/sim/run.ts";

const press = (fl: ReturnType<typeof startRun>, a: number) => { stepFlow(fl, a); stepFlow(fl, 0); };

describe("the boarding flow (g5.boarding-flow)", () => {
  it("choose a leg, sail it, board, fight, take the stores, back on the chart with the wounds and the build kept", () => {
    const fl = startRun(3);
    const n = choices(fl.run).length;
    press(fl, A.down);
    expect(fl.cursor).toBe(1 % n);
    press(fl, A.light);
    expect(fl.sailing).not.toBe(null);
    for (let i = 0; i < SAIL_FRAMES + 2 && !fl.world; i++) stepFlow(fl, 0);
    const w = fl.world!;
    expect(w).toBeTruthy();
    expect(w.phase).toBe("board"); // choose a way aboard first
    expect(w.endless).toBe(false);
    for (let i = 0; i < 20; i++) step(w, 0);
    step(w, A.jump);
    expect(w.phase).toBe("fight");
    // the hero takes a wound, the crew goes down
    w.player.hp = 3;
    fl.build.chain[3] = "keen";
    for (const f of w.foes) { f.hp = 0; f.state = "dead"; }
    step(w, 0);
    expect(w.phase).toBe("won");
    const stores = fl.run.provisions;
    for (let i = 0; i < AFTER_WIN + 2; i++) { step(w, 0); stepFlow(fl, 0); }
    expect(fl.world).toBe(null);
    expect(fl.run.state).toBe("chart");
    expect(fl.run.hp).toBe(3);
    expect(fl.run.provisions).toBeGreaterThan(stores);
    expect(fl.build.chain[3]).toBe("keen");
  });

  it("death aboard ends the voyage; a press sets out on a new one", () => {
    const fl = startRun(4);
    press(fl, A.light);
    for (let i = 0; i < SAIL_FRAMES + 2; i++) stepFlow(fl, 0);
    const w = fl.world!;
    w.phase = "dead";
    stepFlow(fl, 0);
    expect(fl.run.state).toBe("dead");
    for (let i = 0; i < 70; i++) stepFlow(fl, 0);
    press(fl, A.light);
    expect(fl.run.state).toBe("chart");
    expect(fl.run.seed).toBe(5);
  });
});
