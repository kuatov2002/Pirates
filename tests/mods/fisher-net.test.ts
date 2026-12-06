// mod.fisher-net: «Рыбацкая сеть», a trophy technique (the cook's): a net that holds a foe.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { TROPHY_G6 } from "../../src/data/combat.ts";

describe("Рыбацкая сеть (mod.fisher-net)", () => {
  it("the net over him: he does not step or strike until he is out of it", () => {
    const { events } = playScene("mod-fisher-net");
    const caught = events.find((e) => e.t === "hookAttach")!.f;
    expect(events.find((e) => e.t === "telegraph" && e.f > caught)!.f - caught).toBeGreaterThanOrEqual(TROPHY_G6.netHold);
    const a = playScene("mod-fisher-net", caught + 10).w.foes[0]!, b = playScene("mod-fisher-net", caught + 60).w.foes[0]!;
    expect(b.x).toBe(a.x);
  });
});
