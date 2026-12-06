// Second stage, fact 4 (D140): a derelict adrift, one in every sea, a stop that is a choice, not a fight: her
// strongbox (the sea's coins, a heart paid, never the last) or her stores (barrels, no price).
import { describe, it, expect } from "vitest";
import { startRun, stepFlow, SAIL_FRAMES } from "../src/ui/runflow.ts";
import { A } from "../src/sim/actions.ts";
import { RUN } from "../src/data/seas.ts";
import { HEART } from "../src/data/combat.ts";
import { choices } from "../src/sim/run.ts";

const sailTo = (seed: number) => {
  const fl = startRun(seed), sea = fl.run.seas[0]!, hulk = sea.nodes.find((n) => n.kind === "hulk")!;
  // sail the chart to the derelict: from each column the course towards her lane (cheat the stops between: taken empty)
  fl.run.at = sea.nodes.find((n) => n.next.includes(hulk.id))!.id; fl.run.state = "chart";
  fl.cursor = choices(fl.run).indexOf(hulk);
  stepFlow(fl, A.light); stepFlow(fl, 0);
  for (let i = 0; i < SAIL_FRAMES + 2 && !fl.hulk; i++) stepFlow(fl, 0);
  return fl;
};

describe("a derelict adrift", () => {
  it("every sea of every voyage has one, past its first column, never the storm", () => {
    for (let seed = 1; seed <= 40; seed++) for (const sea of startRun(seed).run.seas) {
      const h = sea.nodes.filter((n) => n.kind === "hulk");
      expect(h.length, `seed ${seed}`).toBe(1);
      expect(h[0]!.col).toBeGreaterThan(0);
    }
  });
  it("her strongbox: the coins, a heart paid", () => {
    const fl = sailTo(3);
    expect(fl.hulk).toBeTruthy();
    const gold = fl.run.gold, hp = fl.run.hp;
    for (let i = 0; i < 25; i++) stepFlow(fl, 0);
    stepFlow(fl, A.light);
    expect(fl.hulk).toBe(null);
    expect(fl.run.gold).toBe(gold + RUN.hulkGold[0]);
    expect(fl.run.hp).toBe(hp - HEART);
    expect(fl.run.state).toBe("chart");
  });
  it("her stores: barrels, no price; and the strongbox never takes the last of him", () => {
    const fl = sailTo(5), stores = fl.run.provisions, hp = fl.run.hp;
    for (let i = 0; i < 25; i++) stepFlow(fl, 0);
    stepFlow(fl, A.right); stepFlow(fl, 0); stepFlow(fl, A.light);
    expect(fl.run.provisions).toBe(stores + RUN.hulkStores);
    expect(fl.run.hp).toBe(hp);
    const f2 = sailTo(7); f2.run.hp = 1;
    for (let i = 0; i < 25; i++) stepFlow(f2, 0);
    stepFlow(f2, A.light);
    expect(f2.run.hp).toBe(1);
  });
});
