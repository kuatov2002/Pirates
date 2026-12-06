// mod.witch-knot: «Ведьмин узел», a talisman [Канат]: a rope cut raises a gust that throws back the foes near it.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Ведьмин узел (mod.witch-knot)", () => {
  it("the halyard cut at its pin: a gust, and the man by it thrown back", () => {
    const { w, events } = playScene("talisman-knot");
    const cut = events.find((e) => e.t === "yardCut" || e.t === "ropeCut")!;
    expect(events.some((e) => e.t === "gust" && e.f === cut.f)).toBe(true);
    expect(events.some((e) => e.t === "talisman" && e.id === "witch-knot")).toBe(true);
    expect(w.foes[0]!.x).toBeLessThan(96);
  });
});
