// mod.harpoon: «Гарпун», a trophy technique (the deckhand's hook) [Канат]: pulls a foe across the deck.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Гарпун (mod.harpoon)", () => {
  it("the line to a man far down the deck: hauled in to the hero's blade", () => {
    const { w, events } = playScene("mod-harpoon");
    expect(events.some((e) => e.t === "hookAttach")).toBe(true);
    expect(w.foes[0]!.x - w.player.x).toBeLessThan(40); // from 140 px off
  });
});
