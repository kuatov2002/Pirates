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
