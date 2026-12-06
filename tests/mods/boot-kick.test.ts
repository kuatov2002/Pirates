// mod.boot-kick: «Пинок сапогом», a chain technique [За бортом]: a kick that shoves; at a low rail, over.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { PLAYER_ATTACKS } from "../../src/data/attacks.ts";
import { OVERBOARD } from "../../src/data/combat.ts";

describe("Пинок сапогом (mod.boot-kick)", () => {
  it("the boot at the low rail sends him over; it shoves hard enough for any rail, but wounds little", () => {
    expect(playScene("mod-boot-kick").events.some((e) => e.t === "overboard" && e.kind === "foe")).toBe(true);
    expect(PLAYER_ATTACKS.bootkick.knockback).toBeGreaterThanOrEqual(OVERBOARD.speed);
    expect(PLAYER_ATTACKS.bootkick.damage).toBeLessThan(PLAYER_ATTACKS.light1.damage);
  });
});
