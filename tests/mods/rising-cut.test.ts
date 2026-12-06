// mod.rising-cut: «Восходящий рез», a chain technique: a cut from low up that throws the foe into the air.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Восходящий рез (mod.rising-cut)", () => {
  it("from low up: he goes up off the planks with it", () => {
    const hit = playScene("mod-rising-cut").events.find((e) => e.t === "hit")!;
    let top = 1e9;
    for (let f = hit.f; f < hit.f + 30; f += 2) top = Math.min(top, playScene("mod-rising-cut", f).w.foes[0]!.y);
    expect(222 - top).toBeGreaterThan(15);
  });
});
