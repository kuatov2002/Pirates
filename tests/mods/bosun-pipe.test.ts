// mod.bosun-pipe: «Боцманская дудка», a talisman [Добивание]: a finisher stuns the foes near.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Боцманская дудка (mod.bosun-pipe)", () => {
  it("the finisher's whistle sets the man behind reeling", () => {
    const fin = playScene("mod-bosun-pipe").events.find((e) => e.t === "finisher")!;
    expect(playScene("mod-bosun-pipe").events.some((e) => e.t === "talisman" && e.id === "bosun-pipe")).toBe(true);
    expect(playScene("mod-bosun-pipe", fin.f + 2).w.foes[1]!.state).toBe("parried");
  });
});
