import { describe, it, expect } from "vitest";
import { createWorld, step, type World } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { ENEMIES } from "../src/data/enemies.ts";
import type { SimEvent } from "../src/sim/types.ts";

function force(w: World, id: string) {
  const f = w.foes[0]!;
  f.facing = w.player.x >= f.x ? 1 : -1;
  startFoeAttack(w, f, id);
}
function setup(type: string, gap: number) {
  const w = createWorld(5, type); w.player.x = 200; w.foes[0]!.x = 200 + gap; w.foes[0]!.brain.cooldown = 1e9;
  return w;
}

describe("every enemy type", () => {
  for (const T of Object.values(ENEMIES)) {
    it(`${T.id}: uses every attack against a skilled bot within two minutes`, async () => {
      const { createBot, botInput } = await import("../src/sim/bot.ts");
      const seen = new Set<string>();
      for (let s = 1; s <= 4 && seen.size < Object.keys(T.attacks).length; s++) {
        const w = createWorld(s, T.id), b = createBot("skilled", s);
        for (let i = 0; i < 1800; i++) { step(w, botInput(b, w)); for (const e of w.events) if (e.t === "telegraph") seen.add(e.attack); }
      }
      expect([...seen].sort()).toEqual(Object.keys(T.attacks).sort());
    });
    it(`${T.id}: telegraphs meet CLAUDE.md minimums and every attack has AI weight`, () => {
      for (const [id, d] of Object.entries(T.attacks)) {
        expect(d.startup, id).toBeGreaterThanOrEqual(d.heavy || !d.parryable ? 30 : 18);
        expect(T.ai.weights[id], id).toBeDefined();
      }
    });
  }
});

describe("deckhand", () => {
  it("the poke reaches past cutlass range and can be perfectly parried", () => {
    const w = setup("deckhand", 44), log: SimEvent[] = [];
    force(w, "poke");
    for (let i = 1; i <= 40; i++) { step(w, i >= 16 && i <= 20 ? A.parry : 0); log.push(...w.events); }
    expect(log.some((e) => e.t === "parry")).toBe(true);
  });
  it("the sweep cannot be parried but can be jumped", () => {
    const parried = setup("deckhand", 36), log: SimEvent[] = [];
    force(parried, "sweep");
    for (let i = 1; i <= 45; i++) { step(parried, i >= 24 ? A.parry : 0); log.push(...parried.events); }
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const jumped = setup("deckhand", 36), log2: SimEvent[] = [];
    force(jumped, "sweep");
    for (let i = 1; i <= 45; i++) { step(jumped, i >= 22 && i <= 34 ? A.jump : 0); log2.push(...jumped.events); }
    expect(log2.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
  });
  it("keeps the poke at hook length", () => {
    expect(ENEMIES.deckhand!.ai.idealDist[0]).toBeGreaterThan(30);
  });

});

describe("musketeer", () => {
  it("shoots the hero at chest height; a jump at the right time clears the ball", () => {
    const hit = setup("musketeer", 130), log: SimEvent[] = [];
    hit.barrels = [];
    force(hit, "shot");
    for (let i = 0; i < 70; i++) { step(hit, 0); log.push(...hit.events); }
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const jump = setup("musketeer", 130), log2: SimEvent[] = [];
    jump.barrels = [];
    force(jump, "shot");
    for (let i = 1; i <= 70; i++) { step(jump, i >= 30 && i <= 44 ? A.jump : 0); log2.push(...jump.events); }
    expect(log2.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
  });
  it("aims at a powder barrel beside the hero, and the blast hurts the hero", async () => {
    const { startFoeAttack } = await import("../src/sim/foe.ts");
    const w = createWorld(4, "musketeer"), log: SimEvent[] = [];
    w.player.x = 102; w.foes[0]!.x = 260; w.foes[0]!.brain.cooldown = 1e9;
    let explodedNearHero = false;
    for (let tries = 0; tries < 5 && !explodedNearHero; tries++) {
      startFoeAttack(w, w.foes[0]!, "shot");
      for (let i = 0; i < 80; i++) { step(w, 0); log.push(...w.events); }
      explodedNearHero = log.some((e) => e.t === "explosion" && Math.abs(e.x - 110) < 2);
    }
    expect(explodedNearHero).toBe(true);
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
  });
});

describe("cook", () => {
  it("the kettle lands where the hero stood: standing still is a hit, walking away is a miss", () => {
    const stay = setup("cook", 100), log: SimEvent[] = [];
    force(stay, "kettle");
    for (let i = 0; i < 90; i++) { step(stay, 0); log.push(...stay.events); }
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const walk = setup("cook", 100), log2: SimEvent[] = [];
    force(walk, "kettle");
    for (let i = 0; i < 90; i++) { step(walk, i > 30 ? A.left : 0); log2.push(...walk.events); }
    expect(log2.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
    expect(log2.some((e) => e.t === "splash")).toBe(true);
  });
});
