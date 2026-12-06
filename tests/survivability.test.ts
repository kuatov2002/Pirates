// G5 survivability (D094). A swing that meets the hero while he is still invulnerable from a wound passes through
// him. It used to be held back and landed when the invulnerability ran out, after a parry that met it in time.
import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { A } from "../src/sim/actions.ts";

function cleave(invuln: number, parryAt: number | null) {
  const w = createWorld(5, "merchant-guard"), p = w.player, f = w.foes[0]!;
  step(w, 0); step(w, 0);
  f.x = p.x + 24; f.facing = -1; p.facing = 1; f.brain.cooldown = 10_000;
  p.invuln = invuln;
  startFoeAttack(w, f, "cleave");
  const hp = p.hp, events: string[] = [];
  for (let i = 0; i < 60; i++) { step(w, parryAt !== null && i >= parryAt && i < parryAt + 3 ? A.parry : 0); events.push(...w.events.map((e) => e.t)); }
  return { lost: hp - p.hp, parried: events.includes("parry") };
}

describe("a parry made while still reeling", () => {
  it("meets the cleave in time when the invulnerability ends inside its active frames (voyage 7029, tick 374)", () => {
    const r = cleave(36, 27);
    expect(r.lost).toBe(0);
    expect(r.parried).toBe(true);
  });
  it("a swing that meets him while he is invulnerable is spent, not held to land later", () => {
    for (const inv of [31, 33, 36]) expect(cleave(inv, null).lost, `invuln ${inv}`).toBe(0);
  });
  it("with no invulnerability the same cleave still wounds an idle hero", () => {
    expect(cleave(0, null).lost).toBeGreaterThan(0);
  });
});

describe("a kettle that meets a powder barrel in flight", () => {
  // voyage 7029, tick 171: the cook's kettle clipped a barrel by the hero and it blew at once, two hearts, unmarked
  it("soaks it with a splash: no blast, and lit afterwards it only fizzles", () => {
    const w = createWorld(5, "cook"), p = w.player, f = w.foes[0]!;
    p.x = 200; f.x = 300; f.brain.cooldown = 1e9; f.facing = -1;
    startFoeAttack(w, f, "kettle");
    let k: (typeof w.bullets)[number] | undefined;
    for (let i = 0; i < 60 && !k; i++) { step(w, 0); k = w.bullets.find((b) => b.kind === "kettle"); }
    expect(k).toBeDefined();
    w.barrels.push({ id: 99, x: k!.x + k!.vx * 3, y: k!.y + 6, alive: true, fuse: 0, vx: 0, vy: 0, roll: 0 });
    const ev: string[] = [];
    for (let i = 0; i < 8; i++) { step(w, 0); ev.push(...w.events.map((e) => e.t)); }
    const b = w.barrels.find((r) => r.id === 99)!;
    expect(ev).toContain("splash");
    expect(ev).not.toContain("explosion");
    expect(b.alive && b.wet).toBe(true);
  });
});
