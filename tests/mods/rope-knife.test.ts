// mod.rope-knife: «Канатный нож», a talisman [Канат]: a rope cut loads the pistol.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Канатный нож (mod.rope-knife)", () => {
  it("the halyard parted at its pin: the empty pistol is loaded", () => {
    const { w, events } = playScene("mod-rope-knife");
    const cut = events.find((e) => e.t === "yardCut" || e.t === "ropeCut")!;
    expect(events.find((e) => e.t === "reloaded")?.f).toBe(cut.f);
    expect(w.player.loaded).toBe(true);
  });
});
