// g5.reward-pick: a flagship taken opens her strongroom: one of three things, free, before the next chart.
import { describe, it, expect } from "vitest";
import { A } from "../src/sim/actions.ts";
import { step } from "../src/sim/world.ts";
import { startRun, stepFlow, boardingWorld, AFTER_WIN } from "../src/ui/runflow.ts";
import { usable } from "../src/ui/port.ts";
import { saveVoyage, loadVoyage } from "../src/ui/save.ts";

function takeFlagship(seed: number) {
  const fl = startRun(seed), run = fl.run, node = run.seas[run.sea]!.nodes.find((n) => n.kind === "flagship")!;
  run.at = node.id; run.state = "node";
  const w = (fl.world = boardingWorld(fl, node));
  w.phase = "fight";
  for (const f of w.foes) { f.hp = 0; f.state = "dead"; }
  for (let i = 0; i < AFTER_WIN + 4 && fl.world; i++) { step(w, 0); stepFlow(fl, 0); }
  return fl;
}
class Mem { m = new Map<string, string>(); getItem(k: string) { return this.m.get(k) ?? null; } setItem(k: string, v: string) { this.m.set(k, v); } removeItem(k: string) { this.m.delete(k); } }

describe("the flagship's strongroom (g5.reward-pick)", () => {
  it("opens after the flagship with three different things the hero can use, and the chart waits", () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const fl = takeFlagship(seed);
      expect(fl.run.state).toBe("chart");
      expect(fl.run.sea).toBe(1);
      const rw = fl.reward!;
      expect(rw.wares).toHaveLength(3);
      expect(new Set(rw.wares.map((w) => JSON.stringify(w))).size).toBe(3);
      for (const w of rw.wares) expect(usable(fl, w)).toBe(true);
      const at = fl.run.at;
      stepFlow(fl, A.down); stepFlow(fl, 0); stepFlow(fl, A.light); // looked over, not yet sailing
      expect(fl.sailing).toBe(null); expect(fl.run.at).toBe(at);
    }
  });

  it("left and right look, light takes it: the chain, the charms or the purse change, and the strongroom closes", () => {
    const fl = takeFlagship(2), rw = fl.reward!;
    stepFlow(fl, 0); stepFlow(fl, A.right); stepFlow(fl, 0);
    const w = rw.wares[rw.cursor]!, before = JSON.stringify([fl.build, fl.mods, fl.run.provisions, fl.run.hp]);
    expect(stepFlow(fl, A.light)).toBe("loot");
    expect(fl.reward).toBe(null);
    expect(JSON.stringify([fl.build, fl.mods, fl.run.provisions, fl.run.hp])).not.toBe(before);
    if (w.kind === "talisman") expect(fl.mods.some((m) => m.id === w.id)).toBe(true);
  });

  it("is kept in the save until chosen", () => {
    const fl = takeFlagship(3), store = new Mem();
    saveVoyage(store, fl);
    expect(loadVoyage(store)!.reward).toEqual(fl.reward);
  });
});
