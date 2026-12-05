// mod.salt-edge: «Солёное лезвие», a chain modifier: the next blow weighs twice on the foe's balance.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Солёное лезвие (mod.salt-edge)", () => {
  it("one salted sweep breaks a balance half gone; the plain sweep does not", () => {
    const { w } = playScene("mod-salt-edge");
    expect(w.foes[0]!.state).toBe("stagger");
    const plain = strike(["sweep", null, null, null], (v) => { v.foes[0]!.posture = 50; });
    expect(plain.events.some((e) => e.t === "stagger")).toBe(false);
  });
});
