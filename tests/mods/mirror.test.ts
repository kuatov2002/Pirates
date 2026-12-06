// mod.mirror: «Зеркало», a chain modifier: the next blow strikes both before and behind.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Зеркало (mod.mirror)", () => {
  it("a man before him and a man behind: both cut, once each", () => {
    const { w, events } = playScene("mod-mirror");
    expect(events.filter((e) => e.t === "hit" && e.target === "foe").length).toBe(2);
    expect(w.foes[1]!.x).toBeLessThan(w.player.x);
  });
  it("a plain cut never reaches behind", () => {
    const r = strike(["light1", null, null, null], (w) => { w.foes[0]!.x = 178; });
    expect(r.events.some((e) => e.t === "hit")).toBe(false);
  });
});
