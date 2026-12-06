// mod.echo: «Эхо», a chain modifier: the next blow leaves a ringing wave along the deck.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Эхо (mod.echo)", () => {
  it("the cut falls short of him; its ringing runs on along the planks and reaches him", () => {
    const { events } = playScene("mod-echo");
    expect(events.some((e) => e.t === "toll")).toBe(true);
    expect(events.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
    expect(strike(["light1", null, null, null], (w) => { w.foes[0]!.x = 290; }, 70).events.some((e) => e.t === "hit")).toBe(false);
  });
});
