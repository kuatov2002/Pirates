// mod.bullet-charm: «Пуля на шнурке», a talisman [Пистоль]: the first shot of a fight leaves the pistol loaded.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Пуля на шнурке (mod.bullet-charm)", () => {
  it("the first shot spends nothing, the second empties the pistol", () => {
    const { w, events } = playScene("mod-bullet-charm");
    const shots = events.filter((e) => e.t === "shot");
    expect(shots.length).toBe(2);
    expect(events.filter((e) => e.t === "talisman" && e.id === "bullet-charm").map((e) => e.f)).toEqual([shots[0]!.f]);
    expect(w.player.loaded).toBe(false);
  });
});
