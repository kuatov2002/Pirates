// mod.hooked-blade: «Крюк в клинке», a chain modifier: the next blow drags the foe in.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Крюк в клинке (mod.hooked-blade)", () => {
  it("struck, he comes toward the hero, where the plain cut throws him off", () => {
    expect(playScene("mod-hooked-blade").events.some((e) => e.t === "hit")).toBe(true);
    // (where he ends up: the hero's step in and the bodies' spacing leave the gap the same either way)
    const at = (r: ReturnType<typeof strike>) => r.w.foes[0]!.x;
    expect(at(strike(["hooked-blade", "light1", null, null]))).toBeLessThan(at(strike(["light1", null, null, null])) - 4);
  });
});
