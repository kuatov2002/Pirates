// g5.hub-ship / g5.hub-teach: the hero's own ship between voyages, laid out to teach by use.
import { describe, it, expect } from "vitest";
import { A } from "../src/sim/actions.ts";
import { step } from "../src/sim/world.ts";
import { createHub, HUB } from "../src/sim/hub.ts";
import { POSTURE, HEALTH } from "../src/data/combat.ts";

describe("the hero's own ship (g5.hub-ship, g5.hub-teach)", () => {
  it("is walkable end to end, with a dummy on the deck, ratlines up to the bell, and a hatch down into the hold", () => {
    const w = createHub(), L = w.level;
    expect(w.foes.map((f) => f.type)).toEqual(["dummy"]);
    expect(L.shrouds!.some((s) => Math.abs(s.y1 - w.hub!.bell.y) < 1)).toBe(true);
    expect(L.ship!.hatches.length).toBeGreaterThan(0);
    expect(L.holds!.length).toBeGreaterThan(0);
    expect(L.barrels.length + L.cargo.length).toBe(0);
    const p = w.player;
    w.foes[0]!.brain.cooldown = 1e9;
    for (let i = 0; i < 400; i++) step(w, A.right | (i % 40 < 12 ? A.jump : 0)); // he blocks the deck like a man: over him
    expect(p.x).toBeGreaterThan(w.hub!.dummyX + 40); // past the dummy, along the deck
  });

  it("the dummy's stick comes round slow at a hero in front of him: it knocks him back, it never wounds, and it parries", () => {
    const w = createHub(), d = w.foes[0]!, p = w.player;
    p.x = d.x - 28; p.y = d.y; p.onGround = true; p.facing = 1;
    let swings = 0, parries = 0;
    for (let t = 0; t < 900; t++) {
      const winding = d.state === "attack" && d.stateT === 26; // press a few frames before the stick arrives
      step(w, winding && t > 450 ? A.parry : 0);
      if (d.state === "attack" && d.stateT === 1) swings++;
      parries += w.events.filter((e) => e.t === "parry").length;
      p.x = Math.min(p.x, d.x - 22);
    }
    expect(swings).toBeGreaterThanOrEqual(5);
    expect(p.hp).toBe(HEALTH.player);
    expect(parries).toBeGreaterThanOrEqual(1);
    expect(Math.abs(d.x - w.hub!.dummyX)).toBeLessThan(4); // he keeps to his post
  });

  it("finished, he goes down; a moment later he is propped up on his post again, and the deck is never 'won'", () => {
    const w = createHub(), d = w.foes[0]!, p = w.player;
    p.x = d.x - 24; p.y = d.y; p.onGround = true; p.facing = 1; d.brain.cooldown = 1e9; d.posture = POSTURE.enemyMax - 1;
    for (let i = 0; i < 60 && d.state !== "stagger"; i++) step(w, i % 30 === 0 ? A.heavy : 0);
    for (let i = 0; i < 120 && d.state !== "dead"; i++) step(w, i % 6 === 0 ? A.light : 0);
    expect(d.state).toBe("dead");
    for (let i = 0; i < HUB.rise * 2 + 90; i++) step(w, 0); // (the finisher's slow motion counts half)
    expect(w.phase).toBe("fight");
    expect(w.foes[0]!.state).not.toBe("dead");
    expect(Math.abs(w.foes[0]!.x - w.hub!.dummyX)).toBeLessThan(4);
  });

  it("up the ratlines to the yard and a stroke on the bell: she weighs anchor", () => {
    const w = createHub(), p = w.player, s = w.level.shrouds!.find((r) => Math.abs(r.y1 - w.hub!.bell.y) < 1)!;
    w.foes[0]!.brain.cooldown = 1e9;
    p.x = s.x0; p.y = s.y0; p.onGround = true;
    for (let i = 0; i < 300 && !(p.onGround && Math.abs(p.y - s.y1) < 1 && p.state === "move"); i++) step(w, A.up);
    expect(Math.abs(p.y - s.y1)).toBeLessThan(1);
    // a step back along the yard, then face the bell from there and strike
    for (let i = 0; i < 8; i++) step(w, A.left);
    step(w, A.right);
    let rang = false;
    for (let i = 0; i < 40 && !rang; i++) { step(w, i === 0 ? A.light : 0); rang = w.events.some((e) => e.t === "shipBell"); }
    expect(rang).toBe(true);
    for (let i = 0; i < HUB.sailAfter + 2; i++) step(w, 0);
    expect(w.hub!.sail).toBe(true);
  });
});
