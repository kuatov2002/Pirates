// mod.tar-glove: «Смоляная перчатка», a talisman [Канат]: faster up the ratlines, and the hook flies farther.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Смоляная перчатка (mod.tar-glove)", () => {
  const top = (play: (f: number) => ReturnType<typeof playScene>) => { for (let f = 10; f <= 110; f++) if (play(f).w.player.state !== "climb" && f > 12) return f; return 999; };
  it("up the ratlines to the yard in about two thirds of the time", () => {
    const fast = top((f) => playScene("mod-tar-glove", f)), slow = top((f) => without("mod-tar-glove", f));
    expect(fast).toBeLessThan(slow * 0.8);
  });
});
