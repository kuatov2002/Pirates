// mod.dry-fuse: «Сухой фитиль», a talisman [Порох]: wet powder is no hindrance: a grenade he sends back goes off.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Сухой фитиль (mod.dry-fuse)", () => {
  it("a grenade with wet powder, batted back into the grenadier: it goes off; without, it fizzles", () => {
    expect(playScene("mod-dry-fuse").events.some((e) => e.t === "explosion")).toBe(true);
    const plain = without("mod-dry-fuse").events;
    expect(plain.some((e) => e.t === "explosion")).toBe(false);
    expect(plain.some((e) => e.t === "fizzle")).toBe(true);
  });
});
