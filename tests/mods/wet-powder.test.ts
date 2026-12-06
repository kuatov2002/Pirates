// mod.wet-powder: «Мокрый порох», cursed: the pistol sometimes misfires; the blow after a misfire hits harder.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";
import { CURSED } from "../../src/data/combat.ts";
import { PLAYER_ATTACKS } from "../../src/data/attacks.ts";

describe("Мокрый порох (mod.wet-powder)", () => {
  it("of four shots some fizzle; the cut after a misfire cuts twice as deep", () => {
    const { events } = playScene("mod-wet-powder");
    const fizzles = events.filter((e) => e.t === "fizzle").length;
    expect(fizzles).toBeGreaterThan(0);
    expect(fizzles).toBeLessThan(4);
    const cut = events.filter((e) => e.t === "hit" && e.target === "foe").at(-1)!;
    expect(cut.t === "hit" && cut.damage).toBe(PLAYER_ATTACKS.light1.damage * CURSED.misfireBlow);
    expect(without("mod-wet-powder").events.some((e) => e.t === "fizzle")).toBe(false);
  });
  it("a dry fuse keeps the powder dry: no misfire", () => {
    const cap = CAPTURES["mod-wet-powder"]!, steps = cap.steps;
    try { cap.steps = [[1, "give", "dry-fuse"], ...steps]; expect(playScene("mod-wet-powder").events.some((e) => e.t === "fizzle")).toBe(false); } finally { cap.steps = steps; }
  });
});
