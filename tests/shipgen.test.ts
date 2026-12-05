import { describe, it, expect } from "vitest";
import { generateShip } from "../src/sim/shipgen.ts";
import { checkLevel, surfaces } from "../src/sim/pathcheck.ts";
import { SHIP_TYPES } from "../src/data/modules.ts";
import { DECK_ARENA } from "../src/data/arena.ts";

describe("ship generator", () => {
  it("is deterministic per seed and type", () => {
    for (const t of Object.keys(SHIP_TYPES) as (keyof typeof SHIP_TYPES)[]) expect(JSON.stringify(generateShip(42, t))).toBe(JSON.stringify(generateShip(42, t)));
  });
  it("follows each type's skeleton: first and last sections fixed, holds get a hatch", () => {
    const { layout } = generateShip(7, "warship");
    expect(layout.sections[0]!.kind).toBe("bow");
    expect(layout.sections.slice(-2).map((s) => s.kind)).toEqual(["quarterdeck", "stern"]);
    expect(layout.hatches.length).toBe(layout.sections.filter((s) => s.below).length);
  });
  it("varies: 50 merchants produce many different section sequences", () => {
    const seqs = new Set(Array.from({ length: 50 }, (_, i) => generateShip(100 + i, "merchant").layout.sections.map((s) => `${s.kind}${s.variant}${s.below ?? ""}`).join("-")));
    expect(seqs.size).toBeGreaterThan(30);
  });
});

describe("pathability checker", () => {
  it("is not vacuous: a slot on a ledge nobody can reach fails", () => {
    const level = { ...DECK_ARENA, anchors: [], platforms: [{ x0: 300, x1: 340, y: 100 }] };
    expect(surfaces(level).some((s) => s.y === 100)).toBe(true);
    expect(checkLevel(level, { x: 150, y: 222 }, [{ x: 320, y: 100 }]).ok).toBe(false);
    expect(checkLevel(level, { x: 150, y: 222 }, [{ x: 400, y: 222 }]).ok).toBe(true);
  });
  it("counts the hook: an anchor makes a high yard reachable", () => {
    const level = { ...DECK_ARENA, anchors: [{ x: 320, y: 98 }], platforms: [{ x0: 300, x1: 340, y: 100 }] };
    expect(checkLevel(level, { x: 250, y: 222 }, [{ x: 320, y: 100 }]).ok).toBe(true);
  });
});

describe("ship systems", () => {
  it("rails: a castle end is high and stops a thrown foe; a low end lets him over", async () => {
    const { createWorld, step } = await import("../src/sim/world.ts");
    const { A } = await import("../src/sim/actions.ts");
    const run = (rail: "low" | "high") => {
      const level = { ...DECK_ARENA, barrels: [], cargo: [], cannon: null, rails: { left: "low" as const, right: rail } };
      const w = createWorld(1, "deckhand", level), f = w.foes[0]!;
      f.x = 450; f.brain.passive = true; f.facing = -1; w.player.x = 428; w.player.facing = 1;
      let over = false;
      step(w, A.heavy);
      for (let i = 0; i < 90; i++) { step(w, 0); if (w.events.some((e) => e.t === "overboard")) over = true; }
      return over;
    };
    expect(run("low")).toBe(true);
    expect(run("high")).toBe(false);
  });
  it("the hero swings the deck gun round to face the foes, then fires it into them", async () => {
    const { createWorld, step } = await import("../src/sim/world.ts");
    const { A } = await import("../src/sim/actions.ts");
    const w = createWorld(1, "deckhand");
    const g = w.gun!;
    const f = w.foes[0]!; f.brain.passive = true; f.x = 452; // behind the gun, which faces left (port)
    w.player.x = g.x - g.facing * 16; w.player.y = g.y;
    const log: string[] = [];
    step(w, A.up);
    for (let i = 0; i < 40; i++) step(w, 0);
    expect(g.facing).toBe(1); // swung round
    w.player.x = g.x - g.facing * 16;
    for (let i = 0; i < 60; i++) { step(w, i === 0 ? A.up : 0); for (const e of w.events) log.push(e.t + (e.t === "hit" ? (e as { target: string }).target : "")); }
    expect(log).toContain("cannon");
    expect(log).toContain("hitfoe");
  });
});
