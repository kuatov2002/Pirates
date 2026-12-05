// mod.cat-paw: «Кошачья лапа», a talisman [Канат]: the hook hauls in a barrel as well as a man.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";

describe("Кошачья лапа (mod.cat-paw)", () => {
  it("the hook bites the barrel by the rail and it rolls to rest at the hero's feet", () => {
    const { w, events } = playScene("mod-cat-paw");
    expect(events.some((e) => e.t === "hookAttach" && e.on === "barrel")).toBe(true);
    const b = w.barrels.find((q) => q.alive && q.y === w.player.y)!;
    expect(Math.abs(b.x - w.player.x)).toBeLessThan(30);
    expect(b.vx).toBe(0);
  });
  it("without the charm the hook passes the barrel by", () => {
    const cap = CAPTURES["mod-cat-paw"]!, steps = cap.steps;
    try {
      cap.steps = steps.filter((s) => s[1] !== "give");
      const { w, events } = playScene("mod-cat-paw");
      expect(events.some((e) => e.t === "hookAttach" && e.on === "barrel")).toBe(false);
      expect(w.barrels[0]!.x).toBe(110);
    } finally { cap.steps = steps; }
  });
});
