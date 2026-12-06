// mod.ship-bell: «Корабельный колокольчик», a talisman [Парирование]: a perfect parry rings and stuns the foes near.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Корабельный колокольчик (mod.ship-bell)", () => {
  it("the parry rings: the man at the hero's back reels too", () => {
    const { events } = playScene("mod-ship-bell");
    const parry = events.find((e) => e.t === "parry" && e.target === "player")!;
    expect(events.some((e) => e.t === "shipBell" && e.f === parry.f)).toBe(true);
    expect(playScene("mod-ship-bell", parry.f + 2).w.foes[1]!.state).toBe("parried");
  });
});
