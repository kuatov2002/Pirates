// mod.twin: «Двойник», a chain modifier: the next blow is swung again at once.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Двойник (mod.twin)", () => {
  it("one press, the cut twice: two swings, two hits; the plain cut is one", () => {
    const { events } = playScene("mod-twin");
    expect(events.filter((e) => e.t === "swing").length).toBe(2);
    expect(events.filter((e) => e.t === "hit" && e.target === "foe").length).toBe(2);
    expect(strike(["light1", null, null, null]).events.filter((e) => e.t === "hit").length).toBe(1);
  });
  it("twice, not forever: the second swing does not call a third", () => {
    expect(strike(["twin", "light1", null, null], () => {}, 120).events.filter((e) => e.t === "swing").length).toBe(2);
  });
});
