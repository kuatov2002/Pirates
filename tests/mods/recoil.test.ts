// mod.recoil: «Отдача», a chain modifier [Пистоль]: the next blow, thrown in the smoke of a shot, throws three times as far.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";
import { A } from "../../src/sim/actions.ts";
import { step, type World } from "../../src/sim/world.ts";

describe("Отдача (mod.recoil)", () => {
  it("after a shot the blow carrying it throws him about three times as far; without a shot, as far as plain", () => {
    expect(playScene("mod-recoil").events.some((e) => e.t === "shot")).toBe(true);
    const shotFirst = (w: World) => { step(w, A.shoot); for (let i = 0; i < 40; i++) step(w, 0); w.foes[0]!.x = w.player.x + 28; w.foes[0]!.vx = 0; };
    const after = strike(["recoil", "light1", null, null], shotFirst).maxVx, cold = strike(["recoil", "light1", null, null]).maxVx;
    const plain = strike(["light1", null, null, null], shotFirst).maxVx;
    expect(after).toBeGreaterThan(cold * 2.5);
    expect(plain).toBeLessThan(after / 2.5); // the shot alone gives a plain blow nothing
  });
});
