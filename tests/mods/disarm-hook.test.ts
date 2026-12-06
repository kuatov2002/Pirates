// mod.disarm-hook: «Зацеп гардой», a chain technique: knocks the foe's weapon away for a while.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";
import { DIRK } from "../../src/data/combat.ts";

describe("Зацеп гардой (mod.disarm-hook)", () => {
  const firstBlow = (events: ReturnType<typeof playScene>["events"], after: number) => events.find((e) => e.t === "telegraph" && e.f > after)?.f ?? Infinity;
  it("his blade hooked from his hand: no blow comes for its count; after the plain cut, one does sooner", () => {
    const { events } = playScene("mod-disarm-hook");
    const hit = events.find((e) => e.t === "hit")!.f;
    expect(events.some((e) => e.t === "shieldRip" && e.f === hit)).toBe(true);
    expect(firstBlow(events, hit) - hit).toBeGreaterThanOrEqual(DIRK.disarm);
    const cap = CAPTURES["mod-disarm-hook"]!, steps = cap.steps;
    try {
      cap.steps = steps.filter((s) => s[1] !== "give").map((s) => (s[2] === "build.chain" ? [1, "set", "build.chain", ["light1", null, null, null]] : s));
      const plain = playScene("mod-disarm-hook").events;
      expect(firstBlow(plain, hit) - hit).toBeLessThan(DIRK.disarm);
    } finally { cap.steps = steps; }
  });
});
