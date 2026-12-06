// mod.anchor-chain: «Якорная цепь», a talisman [За бортом]: once a fight the hero does not go over the side.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";

describe("Якорная цепь (mod.anchor-chain)", () => {
  it("the first gust to throw him at the low rail: held aboard; the second, once a fight spent: over", () => {
    const first = without("mod-anchor-chain").events.find((e) => e.t === "overboard")!;
    const { events } = playScene("mod-anchor-chain");
    expect(events.find((e) => e.t === "talisman" && e.id === "anchor-chain")?.f).toBe(first.f);
    const over = events.filter((e) => e.t === "overboard");
    expect(over.length).toBe(1);
    expect(over[0]!.f).toBeGreaterThan(first.f);
  });
});
