// mod.ship-bell: «Корабельный колокольчик», a talisman [Парирование]: a perfect parry rings and stuns the foes near;
// then the bell hums and will not ring again for BELL_QUIET frames (D091).
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { MODS } from "../../src/data/modifiers.ts";
import { step } from "../../src/sim/world.ts";

describe("Корабельный колокольчик (mod.ship-bell)", () => {
  it("the parry rings: the man at the hero's back reels too", () => {
    const { events } = playScene("mod-ship-bell");
    const parry = events.find((e) => e.t === "parry" && e.target === "player")!;
    expect(events.some((e) => e.t === "shipBell" && e.f === parry.f)).toBe(true);
    expect(playScene("mod-ship-bell", parry.f + 2).w.foes[1]!.state).toBe("parried");
  });

  it("the bell hums after a ring: a second perfect parry at once does not ring again; five seconds on it does", () => {
    const { w } = playScene("mod-ship-bell", 0), ring = MODS["ship-bell"]!.hooks.onParryPerfect!;
    const parry = { t: "parry", target: "player", x: w.player.x, y: w.player.y } as never;
    const rings = () => w.events.filter((e) => e.t === "shipBell").length;
    step(w, 0); ring({ w, e: parry, stacks: 1, roll: () => false }); expect(rings()).toBe(1);
    step(w, 0); ring({ w, e: parry, stacks: 1, roll: () => false }); expect(rings()).toBe(0);
    expect(w.events.some((e) => e.t === "bellHum")).toBe(true); // it only hums
    for (let i = 0; i < 300; i++) step(w, 0);
    ring({ w, e: parry, stacks: 1, roll: () => false }); expect(rings()).toBe(1);
  });
});
