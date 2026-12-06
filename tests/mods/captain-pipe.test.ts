// mod.captain-pipe: «Трубка капитана», a talisman [Порох]: blasts do not hurt the hero.
import { describe, it, expect } from "vitest";
import { HEART } from "../../src/data/combat.ts";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Трубка капитана (mod.captain-pipe)", () => {
  it("the barrel beside him goes up: unhurt with the pipe, two hearts down without", () => {
    const { w, events } = playScene("mod-captain-pipe");
    expect(events.some((e) => e.t === "explosion")).toBe(true);
    expect(w.player.hp).toBe(4 * HEART);
    expect(without("mod-captain-pipe").w.player.hp).toBe(2 * HEART);
  });
});
