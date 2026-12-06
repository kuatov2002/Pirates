// mod.chain-hit: «Цепной», a chain modifier: the next blow leaps on to a second foe.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { CHAIN_HIT } from "../../src/data/combat.ts";
import { techniqueDef } from "../../src/data/chain.ts";
import { ENEMIES } from "../../src/data/enemies.ts";

describe("Цепной (mod.chain-hit)", () => {
  it("one cut: the man before him and, in the same beat, the man behind that one, at part of its weight", () => {
    const { w, events } = playScene("mod-chain-hit");
    const hits = events.filter((e) => e.t === "hit" && e.target === "foe");
    expect(hits.length).toBe(2);
    expect(hits[0]!.f).toBe(hits[1]!.f);
    const d = techniqueDef("light1", []);
    expect(ENEMIES.deckhand!.hp - w.foes[1]!.hp).toBe(Math.round(d.damage * CHAIN_HIT.share));
  });
});
