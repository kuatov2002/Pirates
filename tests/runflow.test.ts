import { describe, it, expect } from "vitest";
import { A } from "../src/sim/actions.ts";
import { step } from "../src/sim/world.ts";
import { startRun, stepFlow, boardingWorld, SAIL_FRAMES, AFTER_WIN, VOYAGE_WON, DEATH_END, END } from "../src/ui/runflow.ts";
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

  it("death aboard ends the voyage; a press goes home to the hero's own ship", () => {
    const fl = startRun(4);
    press(fl, A.light);
    for (let i = 0; i < SAIL_FRAMES + 2; i++) stepFlow(fl, 0);
    const w = fl.world!;
    w.phase = "dead"; w.phaseT = 0;
    stepFlow(fl, 0);
    expect(fl.world).toBe(w); // (his fall plays out aboard first: DEATH_END.beat)
    w.phaseT = DEATH_END.beat; stepFlow(fl, 0);
    expect(fl.run.state).toBe("dead");
    for (let i = 0; i < DEATH_END.hold + 10; i++) stepFlow(fl, 0);
    expect(stepFlow(fl, A.light)).toBe("home");
  });

  it("the won voyage holds its screen before a press can take him home: the attack mashed after the last kill does not skip it", () => {
    const fl = startRun(4), run = fl.run;
    run.sea = run.seas.length - 1;
    run.at = run.seas[run.sea]!.nodes.findIndex((n) => n.kind === "flagship");
    const w = boardingWorld(fl, run.seas[run.sea]!.nodes[run.at]!);
    fl.world = w; w.phase = "won"; w.phaseT = AFTER_WIN;
    stepFlow(fl, 0);
    expect(fl.world).toBe(w); // (the last fight: the same beat as any ship to take an offered blow, then its fade out)
    w.phaseT = AFTER_WIN + END.out; stepFlow(fl, 0);
    expect(run.state).toBe("won");
    let home = -1;
    for (let i = 0; i < VOYAGE_WON + 10 && home < 0; i++) if (stepFlow(fl, i % 2 ? 0 : A.light) === "home") home = i;
    expect(home).toBeGreaterThanOrEqual(VOYAGE_WON);
  });
});
