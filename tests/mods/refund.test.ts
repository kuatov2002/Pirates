// mod.refund: «Возврат», a chain modifier [Пистоль]: the next blow, landing, loads an empty pistol.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { strike } from "./chain-play.ts";

describe("Возврат (mod.refund)", () => {
  it("the cut lands: the empty pistol is loaded; the plain cut leaves it empty", () => {
    const { w, events } = playScene("mod-refund");
    expect(events.find((e) => e.t === "reloaded")?.f).toBe(events.find((e) => e.t === "hit")?.f);
    expect(w.player.loaded).toBe(true);
    expect(strike(["light1", null, null, null], (v) => { v.player.loaded = false; }).w.player.loaded).toBe(false);
  });
});
