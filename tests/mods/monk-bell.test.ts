// mod.monk-bell: «Колокольный звон», a trophy technique (the bell monk's toll): a ringing wave that stuns along the deck.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";

describe("Колокольный звон (mod.monk-bell)", () => {
  it("heavy+up rings it: the wave runs along the planks and takes the man at his feet, far out of a blade's reach", () => {
    const { events } = playScene("mod-monk-bell");
    expect(events.some((e) => e.t === "toll")).toBe(true);
    expect(events.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
  });
});
