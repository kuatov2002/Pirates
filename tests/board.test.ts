import { describe, it, expect } from "vitest";
import { createWorld, step, beginBoarding } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { BOARD } from "../src/data/combat.ts";
import { generateShip } from "../src/sim/shipgen.ts";
import { groundBelow } from "../src/sim/body.ts";

function boarding(seed = 1) {
  const { level } = generateShip(seed, "warship");
  const w = createWorld(seed, "deckhand,grenadier", level);
  beginBoarding(w);
  return w;
}

describe("g3.entry-points: choosing a way aboard", () => {
  it("offers the bow and, when the ship has them, a yard and a breach; nothing moves while you choose", () => {
    const w = boarding();
    expect(w.phase).toBe("board");
    const kinds = w.board!.options.map((o) => o.kind);
    expect(kinds[0]).toBe("bow");
    expect(kinds).toContain("yard");
    const foes = w.foes.map((f) => [f.x, f.y]);
    for (let i = 0; i < 120; i++) step(w, 0);
    expect(w.foes.map((f) => [f.x, f.y])).toEqual(foes);
  });

  it("left and right cycle the ways round; a press before the choice has settled does nothing", () => {
    const w = boarding(), n = w.board!.options.length;
    step(w, A.light);
    expect(w.phase).toBe("board");
    step(w, A.left);
    expect(w.board!.index).toBe(n - 1);
    expect(w.events.some((e) => e.t === "uiMove")).toBe(true);
    step(w, 0); step(w, A.right); step(w, 0); step(w, A.right);
    expect(w.board!.index).toBe(1 % n);
  });

  it("each way puts the hero where its icon stood: on the bow deck, on the yard, in the hold", () => {
    for (const kind of ["bow", "yard", "breach"] as const) {
      let found = false;
      for (let seed = 1; seed < 40 && !found; seed++) {
        const w = boarding(seed), i = w.board!.options.findIndex((o) => o.kind === kind);
        if (i < 0) continue;
        const e = w.board!.options[i]!;
        for (let k = 0; k < BOARD.settle; k++) step(w, 0);
        for (let k = 0; k < i; k++) { step(w, A.right); step(w, 0); }
        step(w, A.jump);
        expect(w.phase, kind).toBe("fight");
        for (let k = 0; k < 40; k++) step(w, 0);
        const p = w.player;
        expect(p.onGround, kind).toBe(true);
        expect(Math.abs(p.y - groundBelow(w.level, e.x, e.y - 1)), `${kind} lands on the surface it showed`).toBeLessThan(1);
        expect(Math.abs(p.x - e.x), kind).toBeLessThan(40);
        found = true;
      }
      expect(found, kind).toBe(true);
    }
  });
});
