import { describe, it, expect } from "vitest";
import { createRun, generateSea, choices, sail, leaveNode, upwind, legCost } from "../src/sim/run.ts";
import { makeRng } from "../src/sim/rng.ts";
import { SEAS, RUN } from "../src/data/seas.ts";

describe("the run: seas, wind, provisions (g5.sea-map, g5.wind, g5.provisions)", () => {
  it("each sea is a branching chart of 4-6 boardings with a storm, then a port, then the flagship; every node is reachable", () => {
    for (let seed = 1; seed <= 200; seed++) for (let s = 0; s < 3; s++) {
      const sea = generateSea(makeRng(seed * 7 + s), s);
      const byCol = (c: number) => sea.nodes.filter((n) => n.col === c);
      const boardingCols = sea.cols - 2;
      expect(boardingCols).toBeGreaterThanOrEqual(4);
      expect(boardingCols).toBeLessThanOrEqual(6);
      expect(sea.nodes.filter((n) => n.kind === "storm").length).toBe(1);
      expect(byCol(sea.cols - 2).map((n) => n.kind)).toEqual(["port"]);
      expect(byCol(sea.cols - 1).map((n) => n.kind)).toEqual(["flagship"]);
      // reachability from the first column
      const seen = new Set(byCol(0).map((n) => n.id));
      for (let c = 0; c < sea.cols; c++) for (const n of byCol(c)) if (seen.has(n.id)) n.next.forEach((i) => seen.add(i));
      expect(seen.size).toBe(sea.nodes.length);
      // branching: somewhere the hero has a real choice
      expect(sea.nodes.some((n) => n.next.length > 1) || byCol(1).length > 1).toBe(true);
      for (const n of sea.nodes.filter((q) => q.kind === "boarding")) expect(SEAS[s]!.ships).toContain(n.ship);
    }
  });

  it("the same seed charts the same run", () => {
    expect(JSON.stringify(createRun(42).seas)).toBe(JSON.stringify(createRun(42).seas));
    expect(JSON.stringify(createRun(42).seas)).not.toBe(JSON.stringify(createRun(43).seas));
  });

  it("a leg costs a provision, two against the wind; the wind veers after each node", () => {
    const run = createRun(5);
    const to = choices(run)[0]!;
    const before = run.provisions, cost = legCost(run, to);
    expect(cost).toBe(RUN.legCost + (upwind(run, to) ? RUN.upwindCost : 0));
    sail(run, to.id);
    expect(run.provisions).toBe(before - cost);
    expect(run.state).toBe("node");
    let veered = false;
    for (let i = 0; i < 20; i++) { const r = createRun(100 + i), w = r.wind; sail(r, choices(r)[0]!.id); if (r.wind !== w) veered = true; }
    expect(veered).toBe(true);
  });

  it("some legs are against the wind and some are not: the wind shapes the route", () => {
    let up = 0, down = 0;
    for (let i = 0; i < 50; i++) { const r = createRun(i); for (const n of choices(r)) upwind(r, n) ? up++ : down++; }
    expect(up).toBeGreaterThan(0);
    expect(down).toBeGreaterThan(0);
  });

  it("with the stores gone, legs are paid in health, and hunger can end the run", () => {
    const run = createRun(9);
    run.provisions = 0; run.hp = 2;
    while (run.state !== "dead") { sail(run, choices(run)[0]!.id); if (run.state === "node") leaveNode(run); }
    expect(run.hp).toBe(0);
  });

  it("a full voyage: through the three seas' flagships the run is won", () => {
    const run = createRun(3);
    run.provisions = 999;
    let legs = 0;
    while (run.state !== "won" && legs < 100) { sail(run, choices(run)[0]!.id); leaveNode(run); legs++; }
    expect(run.state).toBe("won");
    expect(legs).toBeGreaterThanOrEqual(3 * (4 + 2));
  });
});
