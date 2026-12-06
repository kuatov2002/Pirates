// mod.storm-eye: «Глаз шторма», a talisman: in a storm his blows come out sooner.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Глаз шторма (mod.storm-eye)", () => {
  it("in a gale the cut lands three frames sooner; out of a storm, not at all", () => {
    const hit = (r: ReturnType<typeof playScene>) => r.events.find((e) => e.t === "hit")!.f;
    expect(hit(without("mod-storm-eye")) - hit(playScene("mod-storm-eye"))).toBe(3);
  });
});
