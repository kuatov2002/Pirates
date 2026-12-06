// mod.rope-cutter: «Режь канат», a chain modifier [Канат]: the next blow parts ropes overhead.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Режь канат (mod.rope-cutter)", () => {
  it("the cut parts the sling over the man: the crate comes down on him", () => {
    const { events } = playScene("mod-rope-cutter");
    const cut = events.find((e) => e.t === "ropeCut")!;
    expect(cut).toBeDefined();
    expect(events.filter((e) => e.t === "hit" && e.target === "foe" && e.f > cut.f).length).toBe(1);
  });
  it("a plain cut never reaches the sling overhead", () => {
    const r = strike(["light1", null, null, null], (w) => { w.player.x = 240; w.foes[0]!.x = 270; });
    expect(r.events.some((e) => e.t === "ropeCut")).toBe(false);
  });
});
