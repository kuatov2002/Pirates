// mod.snuffbox: «Табакерка», a talisman [Пистоль]: each perfect parry loads an empty pistol a third of the way.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Табакерка (mod.snuffbox)", () => {
  it("the third perfect parry finishes loading the empty pistol", () => {
    const { w, events } = playScene("mod-snuffbox");
    const parries = events.filter((e) => e.t === "parry" && e.target === "player");
    expect(playScene("mod-snuffbox", parries[1]!.f + 1).w.player.loaded).toBeFalsy();
    expect(events.find((e) => e.t === "reloaded")?.f).toBe(parries[2]!.f);
    expect(w.player.loaded).toBe(true);
  });
});
