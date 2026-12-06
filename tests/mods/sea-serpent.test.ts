// mod.sea-serpent: «Морской змей», a tattoo: the blow from the inked slot reaches farther.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Морской змей (mod.sea-serpent)", () => {
  it("a stride off: the inked cut arrives, the un-inked one falls short", () => {
    expect(playScene("mod-sea-serpent").events.some((e) => e.t === "hit")).toBe(true);
    expect(without("mod-sea-serpent").events.some((e) => e.t === "hit")).toBe(false);
  });
});
