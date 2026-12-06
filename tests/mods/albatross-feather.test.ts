// mod.albatross-feather: «Перо альбатроса», a talisman: one more jump in the air.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Перо альбатроса (mod.albatross-feather)", () => {
  const peak = (r: () => ReturnType<typeof playScene>, frames: number) => { let top = 1e9; for (let f = 2; f <= frames; f += 2) top = Math.min(top, (r as unknown as (f: number) => ReturnType<typeof playScene>)(f).w.player.y); return top; };
  it("a jump and at its top another: he climbs higher than one jump takes him; once only until he lands", () => {
    const withIt = peak(((f: number) => playScene("mod-albatross-feather", f)) as never, 60), plain = peak(((f: number) => without("mod-albatross-feather", f)) as never, 60);
    expect(plain - withIt).toBeGreaterThan(20);
    expect(playScene("mod-albatross-feather").events.filter((e) => e.t === "jump").length).toBe(2);
  });
});
