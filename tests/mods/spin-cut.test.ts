// mod.spin-cut: «Разворотный рез», a chain technique: a cut all the way round.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Разворотный рез (mod.spin-cut)", () => {
  it("the man before him and the man behind, both cut in the one turn", () => {
    const hits = playScene("mod-spin-cut").events.filter((e) => e.t === "hit" && e.target === "foe");
    expect(hits.length).toBe(2);
    expect(hits[0]!.f).toBe(hits[1]!.f);
  });
});
