// mod.boarding-axe: «Абордажный топор», a trophy technique (the iron marine's axe): a heavy blow that splits shields.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Абордажный топор (mod.boarding-axe)", () => {
  it("the axe on the iron marine: his shield split and the axe through into him, in the one blow", () => {
    const { w, events } = playScene("mod-boarding-axe");
    const rip = events.find((e) => e.t === "shieldRip")!;
    expect(events.some((e) => e.t === "hit" && e.target === "foe" && e.f === rip.f)).toBe(true);
    expect(w.foes[0]!.brain.shield).toBe(false);
  });
});
