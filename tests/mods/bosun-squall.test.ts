// mod.bosun-squall: «Шквал боцмана», a trophy technique (the Baltic admiral's): five cuts no guard turns aside.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Шквал боцмана (mod.bosun-squall)", () => {
  it("five cuts into a shield bearer standing on guard: every one lands, none is blocked or turned", () => {
    const { events } = playScene("mod-bosun-squall");
    expect(events.filter((e) => e.t === "hit" && e.target === "foe").length).toBe(5);
    expect(events.some((e) => (e.t === "block" || e.t === "parry") && e.target === "foe")).toBe(false);
  });
});
