// mod.overboard-push: «За борт», a chain modifier [За бортом]: the next blow throws a man over a low rail.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";

describe("За борт (mod.overboard-push)", () => {
  it("by the low rail one cut sends him over; the plain cut does not", () => {
    expect(playScene("mod-overboard-push").events.some((e) => e.t === "overboard" && e.kind === "foe")).toBe(true);
    const cap = CAPTURES["mod-overboard-push"]!, steps = cap.steps;
    try {
      cap.steps = steps.map((s) => (s[2] === "build.chain" ? [1, "set", "build.chain", ["light1", null, null, null]] : s));
      expect(playScene("mod-overboard-push").events.some((e) => e.t === "overboard")).toBe(false);
    } finally { cap.steps = steps; }
  });
});
