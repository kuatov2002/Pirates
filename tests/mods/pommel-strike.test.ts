// mod.pommel-strike: «Удар рукоятью», a chain technique: a short stun.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Удар рукоятью (mod.pommel-strike)", () => {
  it("the hilt to his face: he reels, guard down, a moment after", () => {
    const hit = playScene("mod-pommel-strike").events.find((e) => e.t === "hit")!;
    expect(playScene("mod-pommel-strike", hit.f + 2).w.foes[0]!.state).toBe("parried");
  });
});
