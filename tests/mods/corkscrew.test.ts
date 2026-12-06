// mod.corkscrew: «Штопор», a chain technique: a piercing thrust through several foes.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Штопор (mod.corkscrew)", () => {
  it("through the first man and into the second, each once", () => {
    const { w, events } = playScene("mod-corkscrew");
    expect(events.filter((e) => e.t === "hit" && e.target === "foe").length).toBe(2);
    expect(w.foes[0]!.hp).toBe(w.foes[1]!.hp);
  });
});
