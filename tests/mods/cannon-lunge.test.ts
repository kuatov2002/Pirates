// mod.cannon-lunge: «Пушечный выпад», a trophy technique (the marine officer's lunge) [Пистоль]: a lunge with a point-blank shot.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { PLAYER_ATTACKS } from "../../src/data/attacks.ts";

describe("Пушечный выпад (mod.cannon-lunge)", () => {
  it("the point in, and the pistol fired into him in the same beat: a wound no cut gives", () => {
    const { w, events } = playScene("mod-cannon-lunge");
    const hit = events.find((e) => e.t === "hit")!;
    expect(events.some((e) => e.t === "shot" && e.f === hit.f)).toBe(true);
    expect(70 - w.foes[0]!.hp).toBe(PLAYER_ATTACKS.t_cannon.damage);
  });
});
