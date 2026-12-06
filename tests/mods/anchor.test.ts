// mod.anchor: «Якорь», a tattoo: the blow from the inked slot is not interrupted by a hit.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Якорь (mod.anchor)", () => {
  it("cut while his slash comes in: the hero takes the wound and his cut goes on into him; un-inked, the wound stops it", () => {
    const { events } = playScene("mod-anchor");
    const wound = events.find((e) => e.t === "hit" && e.target === "player")!;
    expect(events.some((e) => e.t === "hit" && e.target === "foe" && e.f > wound.f)).toBe(true);
    const plain = without("mod-anchor").events;
    expect(plain.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    expect(plain.some((e) => e.t === "hit" && e.target === "foe")).toBe(false);
  });
});
