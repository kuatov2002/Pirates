// mod.swallow: «Ласточка», a tattoo: the blow from the inked slot starts sooner.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Ласточка (mod.swallow)", () => {
  it("the inked cut lands three frames sooner than the same cut un-inked", () => {
    const at = (r: ReturnType<typeof playScene>) => r.events.find((e) => e.t === "hit")!.f;
    expect(at(without("mod-swallow")) - at(playScene("mod-swallow"))).toBe(3);
  });
});
