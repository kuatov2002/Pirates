// mod.rust: «Ржавчина», a chain modifier: the next blow leaves a bleeding wound.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";
import { BLEED } from "../../src/data/combat.ts";

describe("Ржавчина (mod.rust)", () => {
  it("the cut opens a wound that drips every half second, then dries; a plain cut does not bleed", () => {
    const { events } = playScene("mod-rust");
    const hit = events.find((e) => e.t === "hit" && e.target === "foe")!;
    expect(events.some((e) => e.t === "bleed" && e.opened && e.f === hit.f)).toBe(true);
    expect(events.filter((e) => e.t === "bleed" && !e.opened).length).toBe(Math.floor((120 - hit.f) / BLEED.every));
    expect(strike(["light1", null, null, null]).events.some((e) => e.t === "bleed")).toBe(false);
  });
  it("bleeding weakens but never kills", () => {
    const { w } = strike(["rust", "light1", null, null], (v) => { v.foes[0]!.hp = 13; }, 12 + 30 + BLEED.frames + 10);
    expect(w.foes[0]!.hp).toBe(1);
    expect(w.foes[0]!.bleedT).toBe(0);
  });
});
