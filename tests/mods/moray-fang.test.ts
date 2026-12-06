// mod.moray-fang: «Клык мурены», a talisman: blows on a stunned foe leave a bleeding wound.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Клык мурены (mod.moray-fang)", () => {
  it("a cut into a man reeling from the parry bleeds; the same cut without the fang does not", () => {
    const { events } = playScene("mod-moray-fang");
    const hit = events.find((e) => e.t === "hit" && e.target === "foe")!;
    expect(events.some((e) => e.t === "bleed" && e.opened && e.f === hit.f)).toBe(true);
    expect(without("mod-moray-fang").events.some((e) => e.t === "bleed")).toBe(false);
  });
});
