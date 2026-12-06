// mod.fireship-torch: «Брандерный факел», a trophy technique (the grenadier's) [Порох]: sets the deck on fire in a line.
import { describe, it, expect } from "vitest";
import { HEART } from "../../src/data/combat.ts";
import { playScene } from "./scene.ts";

describe("Брандерный факел (mod.fireship-torch)", () => {
  it("fire laid along the planks: the man standing in it catches; the hero who laid it does not", () => {
    const { w, events } = playScene("mod-fireship-torch");
    expect(w.hazards.filter((h) => h.fire).length).toBeGreaterThanOrEqual(3);
    expect(events.filter((e) => e.t === "burn" && e.caught).length).toBeGreaterThanOrEqual(2); // laid, and the man caught
    expect(w.foes[0]!.burnT).toBeGreaterThan(0);
    expect(w.player.hp).toBe(4 * HEART);
  });
});
