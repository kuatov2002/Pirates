// mod.fuse-teeth: «Фитиль в зубах», a talisman [Добивание][Порох]: a finisher lights the nearest barrel.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Фитиль в зубах (mod.fuse-teeth)", () => {
  it("the finisher lights the barrel nearest, and it goes up", () => {
    const { events } = playScene("talisman-fuse");
    const fin = events.find((e) => e.t === "finisher");
    expect(fin).toBeDefined();
    expect(events.some((e) => e.t === "talisman" && e.id === "fuse-teeth")).toBe(true);
    expect(events.some((e) => e.t === "explosion" && e.f > fin!.f)).toBe(true);
  });
});
