// mod.quickdraw: «Быстрый замах», a chain modifier: the next blow starts sooner.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Быстрый замах (mod.quickdraw)", () => {
  it("the cut lands three frames sooner than the same cut plain", () => {
    expect(playScene("mod-quickdraw").events.some((e) => e.t === "hit")).toBe(true);
    const at = (r: ReturnType<typeof strike>) => r.events.findIndex((e) => e.t === "hit");
    const frameOf = (chain: Parameters<typeof strike>[0]) => { for (let f = 12; f < 40; f++) if (strike(chain, () => {}, f).events.some((e) => e.t === "hit")) return f; return -1; };
    expect(frameOf(["light1", null, null, null]) - frameOf(["quickdraw", "light1", null, null])).toBe(3);
    expect(at(strike(["quickdraw", "light1", null, null]))).toBeGreaterThanOrEqual(0);
  });
});
