// mod.powder-charge: «Пороховой заряд», a chain modifier [Порох]: the next blow bursts on the man struck.
import { describe, it, expect } from "vitest";
import { HEART } from "../../src/data/combat.ts";
import { playScene } from "./scene.ts";

describe("Пороховой заряд (mod.powder-charge)", () => {
  it("the cut bursts on him and on the man at his shoulder; the hero is not touched", () => {
    const { w, events } = playScene("mod-powder-charge");
    const blast = events.find((e) => e.t === "explosion")!;
    expect(blast.f).toBe(events.find((e) => e.t === "hit")!.f);
    expect(w.foes[1]!.hp).toBeLessThan(70);
    expect(w.player.hp).toBe(4 * HEART);
  });
});
