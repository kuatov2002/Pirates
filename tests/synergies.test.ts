// G6 synergies (D089), end to end: each in its scene, and each missing one of its pieces.
import { describe, it, expect } from "vitest";
import { playScene } from "./mods/scene.ts";
import { CAPTURES } from "../scripts/capture-scripts.mjs";
import { PISTOL, SPYGLASS, HEART } from "../src/data/combat.ts";

/** The scene with its steps changed (a piece taken out). */
function variant(id: string, change: (s: [number, string, ...unknown[]]) => [number, string, ...unknown[]] | null, frames?: number) {
  const cap = CAPTURES[id]!, steps = cap.steps;
  try { cap.steps = steps.map(change).filter((s): s is [number, string, ...unknown[]] => s !== null); return playScene(id, frames); } finally { cap.steps = steps; }
}
const chain = (row: unknown[]) => (s: [number, string, ...unknown[]]) => (s[2] === "build.chain" ? ([1, "set", "build.chain", row] as [number, string, ...unknown[]]) : s);

describe("«Кегельбан» (g6.syn-bowling)", () => {
  it("a heavy hand on the boot: the man kicked down the line bowls over the two behind him", () => {
    const { w, events } = playScene("syn-bowling");
    expect(events.filter((e) => e.t === "trip").length).toBe(2);
    expect(w.foes.every((f) => f.hp < 70 || f.x > 260)).toBe(true);
    // the boot alone throws him slower: fewer pins; a plain cut throws nobody
    expect(variant("syn-bowling", chain(["bootkick", null, null, null])).events.filter((e) => e.t === "trip").length).toBeLessThan(2);
    expect(variant("syn-bowling", chain(["light1", null, null, null])).events.some((e) => e.t === "trip")).toBe(false);
  });
});

describe("«Брандер изнутри» (g6.syn-fireship)", () => {
  it("the burning blade in the magazine: barrel after barrel goes up, the hold is holed, she floods and heels", () => {
    const { w, events } = playScene("syn-fireship");
    expect(events.filter((e) => e.t === "explosion").length).toBeGreaterThanOrEqual(3);
    expect(events.some((e) => e.t === "breach")).toBe(true);
    expect(Math.abs(w.heel.target)).toBeGreaterThan(0.05);
    expect(w.floods[0]!.level).toBeLessThan(w.floods[0]!.floor);
    expect(w.player.hp).toBe(4 * HEART); // and the hero clear of it
    // the same cut with a cold blade: nothing
    expect(variant("syn-fireship", chain(["light1", null, null, null])).events.some((e) => e.t === "explosion")).toBe(false);
  });
});

describe("«Жонглёр» (g6.syn-juggler)", () => {
  const airborne = (row: unknown[]) => { let n = 0; for (let f = 14; f <= 90; f++) if (!variant("syn-juggler", chain(row), f).w.foes[0]!.onGround) n++; return n; };
  it("the same pieces: lift first and the cuts after keep him in the air; lift last and he never leaves the planks till the end", () => {
    const first = airborne(["uplift", "light1", "quickdraw", "dthrust"]), last = airborne(["light1", "quickdraw", "dthrust", "uplift"]);
    expect(first).toBeGreaterThan(40);
    expect(first).toBeGreaterThan(last + 30);
  });
});

describe("«Зеркальный стрелок» (g6.syn-mirror)", () => {
  it("his own ball turned back the long way down the deck: with the glass it finds the musketeer's head", () => {
    expect(40 - playScene("syn-mirror").w.foes[0]!.hp).toBe(PISTOL.damage * SPYGLASS.crit);
    expect(40 - variant("syn-mirror", (s) => (s[1] === "give" && s[2] === "spyglass" ? null : s)).w.foes[0]!.hp).toBe(PISTOL.damage);
  });
});
