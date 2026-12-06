// g6.bots-2000 / g6.anti-dominance: the draft runs are deterministic, and the archetype check flags a build that wins
// well past the median, not one that crossed it on two lucky wins (D091).
import { describe, it, expect } from "vitest";
import { HEART } from "../src/data/combat.ts";
import { draftRun, readDraft, wilsonLow, POOL, type DraftRun } from "../scripts/draft-sim.ts";
import { MODS } from "../src/data/modifiers.ts";
import { playScene } from "./mods/scene.ts";

const pair = (a: string) => POOL.filter((id) => MODS[id]!.archetype === a).slice(0, 2);
const runs = (a: string, n: number, won: number): DraftRun[] =>
  Array.from({ length: n }, (_, i) => ({ seed: i, policy: "expert", pick: "random", archetype: a, mods: pair(a), won: i < won, ships: i < won ? 4 : 1 }));

describe("draft runs (g6.bots-2000, g6.anti-dominance)", () => {
  it("a run is the same run for the same seed", () => {
    expect(draftRun(20007, "skilled", "rarity")).toEqual(draftRun(20007, "skilled", "rarity"));
  });

  it("the low end of a rate's interval sits below the rate and rises with the runs behind it", () => {
    expect(wilsonLow(2, 78)).toBeLessThan(2 / 78);
    expect(wilsonLow(20, 780)).toBeGreaterThan(wilsonLow(2, 78));
    expect(wilsonLow(0, 50)).toBe(0);
  });

  it("flags an archetype winning far past the median, not one past it on two wins", () => {
    const base = ["blade", "trophy", "powder", "pistol", "rigging"].flatMap((a) => runs(a, 400, 4)); // 1% each
    const lucky = readDraft([...base, ...runs("parry", 78, 2)]);
    expect(lucky.above.map((a) => a.archetype)).toContain("parry");
    expect(lucky.tooStrong).toEqual([]);
    const strong = readDraft([...base, ...runs("parry", 230, 20)]);
    expect(strong.tooStrong.map((a) => a.archetype)).toEqual(["parry"]);
  });

  it("the parry build as watched: the bell rings, hums through the next parry, rings again; a parry into the air costs a heart", () => {
    const { events, w } = playScene("draft-parry");
    const parries = events.filter((e) => e.t === "parry" && e.target === "player").map((e) => e.f);
    const rings = events.filter((e) => e.t === "shipBell").map((e) => e.f);
    expect(parries).toHaveLength(3);
    expect(rings).toEqual([parries[0], parries[2]]);
    expect(playScene("draft-parry", 140).w.player.hp).toBe(4 * HEART); // two perfect parries: the doll gave one back
    expect(playScene("draft-parry", 200).w.player.hp).toBe(3 * HEART); // the parry into the air took it
    expect(w.player.hp).toBe(4 * HEART);
  });
});
