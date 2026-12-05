// mod.burning-blade: «Горящий клинок», a chain modifier [Порох]: the next blow sets the man struck alight and lights
// the powder in its reach.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";
import { BURN } from "../../src/data/combat.ts";

describe("Горящий клинок (mod.burning-blade)", () => {
  it("the cut sets him alight and the barrel behind him: he is scorched as he burns, and the barrel goes up", () => {
    const { events } = playScene("mod-burning-blade");
    expect(events.filter((e) => e.t === "burn" && e.caught).length).toBe(2); // the man and the barrel
    expect(events.some((e) => e.t === "burn" && !e.caught)).toBe(true);
    expect(events.some((e) => e.t === "explosion")).toBe(true);
  });
  it("burning weakens but never kills, and the fire goes out after its count", () => {
    const { w } = strike(["burning-blade", "light1", null, null], (v) => { v.foes[0]!.hp = 5; v.foes[0]!.posture = 0; }, 12 + 30 + BURN.frames + 10);
    const f = w.foes[0]!;
    expect(f.hp).toBe(1);
    expect(f.state).not.toBe("dead");
    expect(f.burnT).toBe(0);
  });
  it("a plain cut sets nothing alight", () => {
    expect(strike(["light1", null, null, null]).events.some((e) => e.t === "burn")).toBe(false);
  });
});
