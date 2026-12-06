// g5.boss1: the Baltic flagship in three phases: the mortar's bombardment, the heeling deck once its powder goes up,
// the admiral's duel; two techniques of his to read and take.
import { describe, it, expect } from "vitest";
import { A } from "../src/sim/actions.ts";
import { step } from "../src/sim/world.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { balticFlagship, startRun, stepFlow, boardingWorld } from "../src/ui/runflow.ts";
import { BOSS, POSTURE, HEART } from "../src/data/combat.ts";
import { ADMIRAL_ATTACKS } from "../src/data/attacks.ts";
import type { World } from "../src/sim/types.ts";

const hold = (w: World) => { for (const f of w.foes) f.brain.cooldown = 1e9; };
const admiralOf = (w: World) => w.foes.find((f) => f.type === "admiral")!;

describe("the Baltic flagship (g5.boss1)", () => {
  it("phase 1: while a man serves the mortar, shells come down where the hero stood, marked all the way", () => {
    const w = balticFlagship(12), p = w.player; hold(w);
    let launched = 0, marked = 0, blasts = 0, hurt = 0;
    for (let t = 0; t < BOSS.firstShell + BOSS.every * 2 + BOSS.flight + 5; t++) {
      const hp = p.hp; step(w, 0); if (p.hp < hp) hurt++;
      launched += w.events.filter((e) => e.t === "mortar").length;
      if (w.boss!.shells.some((s) => Math.abs(s.tx - p.x) <= BOSS.spread + 1)) marked++;
      blasts += w.events.filter((e) => e.t === "explosion" && Math.abs(e.x - p.x) <= BOSS.spread + 1).length;
    }
    expect(launched).toBeGreaterThanOrEqual(3);
    expect(marked).toBeGreaterThan(BOSS.flight * 2);
    expect(blasts).toBeGreaterThanOrEqual(2);
    expect(hurt).toBeGreaterThanOrEqual(1); // a hero who never moves off the mark is wounded
    expect(w.boss!.phase).toBe(1);
  });

  it("the mortar's men down: the linstock drops on the powder, it goes up, a hold is holed and she heels (phase 2)", () => {
    const w = balticFlagship(12); hold(w);
    for (const id of w.boss!.crew) { const f = w.foes.find((o) => o.id === id)!; f.hp = 0; f.state = "dead"; }
    let fizzle = false, blast = false;
    for (let t = 0; t < BOSS.linstock + 3; t++) { step(w, 0); fizzle ||= w.events.some((e) => e.t === "fizzle"); blast ||= w.events.some((e) => e.t === "explosion" && Math.abs(e.x - w.boss!.powder.x) < 2); }
    expect(fizzle && blast).toBe(true);
    expect(w.boss!.phase).toBe(2);
    expect(Math.abs(w.heel.target)).toBeGreaterThan(0);
    expect(w.floods.some((f) => f.rate > 0)).toBe(true);
    for (let t = 0; t < 200; t++) step(w, 0);
    expect(w.boss!.shells.length).toBe(0);
  });

  it("phase 2: the blast holes her and her crew below come up through the hatches to fight on the slope; phase 3: with only the admiral on his feet he draws (a horn); aloof before that, he cannot be wounded", () => {
    const w = balticFlagship(12), a = admiralOf(w); hold(w);
    expect(a.brain.passive).toBe(true);
    expect(w.foes.filter((f) => f !== a).length).toBe(2); // (only the mortar's two on deck)
    for (const f of w.foes) if (f !== a) { f.hp = 0; f.state = "dead"; }
    for (let t = 0; t < BOSS.linstock + 5; t++) step(w, 0);
    expect(w.boss!.phase).toBe(2);
    const up = w.foes.filter((f) => f !== a && f.state !== "dead");
    expect(up.length).toBe(BOSS.crew);
    for (const f of up) expect(f.state).toBe("rise");
    let horn = false;
    for (const f of up) { f.hp = 0; f.state = "dead"; }
    for (let t = 0; t < 10; t++) { step(w, 0); horn ||= w.events.some((e) => e.t === "horn"); }
    expect(horn).toBe(true);
    expect(w.boss!.phase).toBe(3);
    expect(a.brain.passive).toBe(false);
    expect(a.brain.script[0]).toBe("anchor"); // he shows his hand
    const v = balticFlagship(12), b = admiralOf(v), p = v.player;
    p.x = b.x - 22; p.y = b.y; p.onGround = true; p.facing = 1;
    for (let t = 0; t < 30; t++) step(v, t % 12 === 0 ? A.light : 0);
    expect(b.hp).toBe(140);
    expect(b.brain.passive).toBe(true);
  });

  it("the boatswain's squall: each cut turned aside and he presses on; the fifth, perfectly parried, reads it", () => {
    const w = balticFlagship(12), a = admiralOf(w), p = w.player; hold(w);
    for (const f of w.foes) if (f !== a) { f.hp = 0; f.state = "dead"; }
    w.boss!.phase = 3; a.brain.passive = false; a.posture = 0; // straight to the duel (the powder is not in this)
    p.x = a.x - 26; p.y = a.y; p.onGround = true; p.facing = 1; a.facing = -1;
    for (let i = 0; i < 3; i++) step(w, 0);
    startFoeAttack(w, a, "bosun");
    const d = ADMIRAL_ATTACKS.bosun;
    let parries = 0;
    for (let t = 0; t < d.startup + d.active + 40 && a.state === "attack"; t++) {
      const k = a.stateT + 2 - d.startup, every = d.rehit!; // press two frames before each cut lands
      step(w, k >= 0 && k % every === 0 && k <= d.active ? A.parry : 0);
      parries += w.events.filter((e) => e.t === "parry").length;
      a.posture = Math.min(a.posture, POSTURE.enemyMax - 30); // keep his balance: this test is about the string, not the break
    }
    expect(parries).toBe(5);
    expect(p.hp).toBe(4 * HEART);
    expect(a.brain.readT).toBe("bosun");
  });

  it("the anchor is read by being under it in the gather and stepping back out; finishing him takes the one read last", () => {
    const w = balticFlagship(12), a = admiralOf(w), p = w.player; hold(w);
    for (const f of w.foes) if (f !== a) { f.hp = 0; f.state = "dead"; }
    w.boss!.phase = 3; a.brain.passive = false;
    p.x = a.x - 30; p.y = a.y; p.onGround = true; p.facing = 1; a.facing = -1;
    startFoeAttack(w, a, "anchor");
    const d = ADMIRAL_ATTACKS.anchor;
    for (let t = 0; t < d.startup + d.active + 6; t++) step(w, t >= d.startup - 18 ? A.left : 0); // under it as it gathers, then back out
    expect(p.hp).toBe(4 * HEART);
    expect(a.brain.readT).toBe("anchor");
    a.posture = POSTURE.enemyMax - 1; a.brain.marks = 1; // (his first mark already taken: this finisher is the one that fells him)
    for (let i = 0; i < 90 && a.state !== "stagger"; i++) { p.x = a.x - 24; step(w, i % 30 === 0 ? A.heavy | A.right : 0); }
    for (let i = 0; i < 120 && a.state !== "dead"; i++) step(w, i % 6 === 0 ? A.light : 0);
    expect(w.build.trophies).toContain("anchor");
  });

  it("the anchor, taken, stoves in the deck over a hold: the sea comes in below", () => {
    const w = balticFlagship(12), p = w.player; hold(w);
    const fl = w.floods[0]!, x = (fl.x0 + fl.x1) / 2;
    p.x = x - 24; p.y = fl.top - 8; p.onGround = true; p.facing = 1;
    for (let i = 0; i < 3; i++) step(w, 0);
    p.y = 200; p.onGround = true;
    w.build.trophies = ["anchor"];
    let breach = false;
    for (let t = 0; t < 40; t++) { step(w, t === 0 ? A.heavy | A.up : 0); breach ||= w.events.some((e) => e.t === "breach"); }
    expect(breach).toBe(true);
  });

  it("the first sea's flagship node is this fight", () => {
    const fl = startRun(4), node = fl.run.seas[0]!.nodes.find((n) => n.kind === "flagship")!;
    const w = boardingWorld(fl, node);
    expect(w.boss?.phase).toBe(1);
    expect(w.foes.some((f) => f.type === "admiral" && f.elite)).toBe(true);
    void stepFlow;
  });
});
