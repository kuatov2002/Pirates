// mod.halberd-sweep: «Алебардный мах», a trophy technique (the deckhand's sweep): a wide sweep that knocks down.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Алебардный мах (mod.halberd-sweep)", () => {
  it("low and wide both ways: the man before and the man behind both off their feet", () => {
    const trips = playScene("mod-halberd-sweep").events.filter((e) => e.t === "trip");
    expect(trips.length).toBe(2);
    expect(trips[0]!.f).toBe(trips[1]!.f);
  });
});
