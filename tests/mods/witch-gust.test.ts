// mod.witch-gust: «Ведьмин порыв», a trophy technique (the storm witch's gust) [За бортом]: a gust that pushes everyone.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Ведьмин порыв (mod.witch-gust)", () => {
  it("the witch's breath from his hand: the man by the low rail goes over it", () => {
    const { events } = playScene("mod-witch-gust");
    expect(events.some((e) => e.t === "gust")).toBe(true);
    expect(events.some((e) => e.t === "overboard" && e.kind === "foe")).toBe(true);
  });
});
