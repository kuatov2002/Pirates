import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { HURT } from "../src/data/combat.ts";
import { CHAIN, CHAIN_MODS, TECHNIQUES, nextInChain, techniqueDef, type Slot } from "../src/data/chain.ts";
import { attackDef } from "../src/sim/combat.ts";

/** Press light, then again as soon as each technique allows a cancel; collect the techniques swung. */
function swings(chain: Slot[], presses: number) {
  const w = createWorld(1, "duelist");
  w.foes[0]!.x = 460; w.foes[0]!.brain.passive = true;
  w.build.chain = chain;
  const out: string[] = [];
  let last = -1;
  for (let i = 0; i < 400 && out.length < presses; i++) {
    const p = w.player;
    step(w, i % 2 === 0 ? A.light : 0);
    if (p.state === "attack" && p.stateT === 1 && w.tick !== last) { out.push(p.attack); last = w.tick; }
  }
  return { w, out };
}

describe("blade chain (g4.blade-chain)", () => {
  it("the starting chain is the boarder's own three-cut combo, and it starts again after the last", () => {
    expect(CHAIN.start.length).toBeGreaterThanOrEqual(CHAIN.minSlots);
    expect(swings(CHAIN.start, 4).out).toEqual(["light1", "light2", "light3", "light1"]);
  });

  it("each hit takes the next filled slot: the order of the slots is the order of the blows", () => {
    expect(swings(["sweep", "lunge", "pommel", null], 3).out).toEqual(["sweep", "lunge", "pommel"]);
    expect(swings(["pommel", null, "sweep", "lunge"], 3).out).toEqual(["pommel", "sweep", "lunge"]);
  });

  it("a chain modifier reshapes the technique after it, and only that one", () => {
    const n = nextInChain(["keen", "lunge", "light1", null], 0);
    expect(n.tech).toBe("lunge");
    expect(n.mods).toEqual(["keen"]);
    expect(techniqueDef("lunge", ["keen"]).damage).toBe(TECHNIQUES.lunge.attack.damage + 6);
    const { w } = swings(["long", "light1", "light2", null], 1);
    expect(attackDef(w.player).reach[1]).toBe(TECHNIQUES.light1.attack.reach[1] + 10);
    expect(w.player.chainMods).toEqual(["long"]);
    const second = swings(["long", "light1", "light2", null], 2).w;
    expect(attackDef(second.player).reach[1]).toBe(TECHNIQUES.light2.attack.reach[1]);
  });

  it("lead in the hilt is heavier and slower: a real trade, not a free bonus", () => {
    const d = CHAIN_MODS.lead.apply(TECHNIQUES.light1.attack);
    expect(d.posture).toBeGreaterThan(TECHNIQUES.light1.attack.posture);
    expect(d.startup).toBeGreaterThan(TECHNIQUES.light1.attack.startup);
  });

  it("the combo lapses after a pause and the row starts again from its first slot", () => {
    const w = createWorld(1, "duelist");
    w.foes[0]!.x = 460; w.foes[0]!.brain.passive = true;
    w.build.chain = ["lunge", "sweep", "pommel", null];
    step(w, A.light);
    for (let i = 0; i < 90; i++) step(w, 0);
    step(w, A.light);
    expect(w.player.attack).toBe("lunge");
  });

  it("the sweep takes a foe's feet: a long heavy stun", () => {
    const w = createWorld(1, "duelist"), f = w.foes[0]!;
    f.brain.passive = true; f.x = w.player.x + 24;
    w.build.chain = ["sweep", null, null, null];
    let tripped = false;
    for (let i = 0; i < 40 && !tripped; i++) { step(w, i === 0 ? A.light : 0); tripped = w.events.some((e) => e.t === "trip"); }
    expect(tripped).toBe(true);
    expect(f.stateLen).toBe(HURT.heavyHitstun + HURT.tripExtra);
  });

  it("the pommel breaks a guard far faster than a cut", () => {
    const post = (tech: "pommel" | "light1") => {
      const w = createWorld(1, "duelist"), f = w.foes[0]!;
      f.brain.passive = true; f.x = w.player.x + 18;
      w.build.chain = [tech, null, null, null];
      f.state = "guard"; f.stateLen = 999; f.stateT = 0;
      for (let i = 0; i < 20; i++) step(w, i === 0 ? A.light : 0);
      return f.posture;
    };
    expect(post("pommel")).toBeGreaterThan(post("light1") * 2.5);
  });
});
