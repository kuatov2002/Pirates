// mod.deck-slash: «Палубный срез», a chain technique [Порох]: a cut along the deck that throws splinters and breaks barrels.
import { describe, it, expect } from "vitest";
import { HEART } from "../../src/data/combat.ts";
import { playScene } from "./scene.ts";

describe("Палубный срез (mod.deck-slash)", () => {
  it("along the planks: splinters fly, the barrel is split and lit, and goes up with the hero clear of it", () => {
    const { w, events } = playScene("mod-deck-slash");
    const cut = events.find((e) => e.t === "splinters")!;
    expect(events.find((e) => e.t === "explosion")!.f).toBeGreaterThan(cut.f + 20);
    expect(w.player.hp).toBe(4 * HEART);
  });
});
