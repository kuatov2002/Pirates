// mod.musket-volley: «Мушкетный залп», a trophy technique (the musketeer's shot) [Пистоль]: a fan of three shots.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { PISTOL } from "../../src/data/combat.ts";

describe("Мушкетный залп (mod.musket-volley)", () => {
  it("three balls fanned from one shot: all three into a man at close range, the pistol itself still loaded", () => {
    const { w, events } = playScene("mod-musket-volley");
    expect(events.filter((e) => e.t === "shot").length).toBe(1);
    expect(events.filter((e) => e.t === "bulletHit" && e.target === "foe").length).toBe(3);
    expect(70 - w.foes[0]!.hp).toBe(3 * PISTOL.damage);
    expect(w.player.loaded).toBe(true);
  });
});
