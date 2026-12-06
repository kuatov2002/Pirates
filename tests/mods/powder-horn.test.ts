// mod.powder-horn: «Пороховой рог», a talisman [Порох][Пистоль]: a shot into a barrel gives a double blast.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Пороховой рог (mod.powder-horn)", () => {
  it("a ball into the barrel: two blasts with the horn, one without", () => {
    expect(playScene("mod-powder-horn").events.filter((e) => e.t === "explosion").length).toBe(2);
    expect(without("mod-powder-horn").events.filter((e) => e.t === "explosion").length).toBe(1);
  });
});
