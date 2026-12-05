import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { HEEL, FLOOD } from "../src/data/combat.ts";
import { generateShip, DECK_Y } from "../src/sim/shipgen.ts";
import { waterAt } from "../src/sim/water.ts";
import { groundBelow } from "../src/sim/body.ts";

function magazineShip() {
  for (let seed = 1; seed < 200; seed++) {
    const { level } = generateShip(seed, "warship");
    const s = level.ship!.sections.find((q) => q.below === "magazine");
    const bi = s ? level.barrels.findIndex((b) => b.x >= s.x0 && b.x <= s.x1 && b.y > DECK_Y + 20) : -1;
    if (s && bi >= 0) return { level, s, bi };
  }
  throw new Error("no magazine");
}
/** An x on the open main deck: standing ground at deck height and nothing built over it. */
function openDeck(level: import("../src/data/arena.ts").Level, from: number, dir = 1): number {
  for (let x = from; x > level.left && x < level.right; x += dir * 2) {
    const ground = groundBelow(level, x, DECK_Y - 1) === DECK_Y;
    const over = level.solids.some((q) => x + 8 > q.x0 && x - 8 < q.x1 && q.y0 < DECK_Y - 1 && q.y1 > DECK_Y - 40);
    if (ground && !over && groundBelow(level, x - 30 * dir, DECK_Y - 1) === DECK_Y) return x;
  }
  throw new Error("no open deck");
}
function world() {
  const { level, s, bi } = magazineShip();
  const w = createWorld(1, "deckhand", level);
  for (const f of w.foes) { f.brain.passive = true; f.x = level.right - 30; f.y = DECK_Y; }
  return { w, s, bi };
}

describe("g3.magazine-blast and g3.heel", () => {
  it("the magazine going up floods its compartment fast and the ship settles by that end", () => {
    const { w, s, bi } = world();
    const dir = Math.sign((s.x0 + s.x1) / 2 - (w.level.left + w.level.right) / 2) || 1;
    w.barrels[bi]!.fuse = 1;
    step(w, 0);
    expect(w.events.some((e) => e.t === "groan")).toBe(true);
    expect(w.floods.some((fl) => fl.rate === FLOOD.blastRate)).toBe(true);
    expect(w.heel.target).toBe(dir * HEEL.max);
    for (let i = 0; i < 60; i++) step(w, 0);
    expect(Math.abs(w.heel.angle)).toBeCloseTo(61 * HEEL.rate, 3); // settling, not snapping
    for (let i = 0; i < 200; i++) step(w, 0);
    expect(w.heel.angle).toBe(dir * HEEL.max);
  });

  it("on the sloping deck a hero who stands still slides downhill, and running uphill is slower than down", () => {
    const { w } = world();
    const p = w.player;
    w.heel.angle = w.heel.target = HEEL.max; // right end down
    const x = openDeck(w.level, w.level.left + 120);
    p.x = x; p.y = DECK_Y; p.onGround = true;
    step(w, 0);
    const x0 = p.x;
    for (let i = 0; i < 30; i++) step(w, 0);
    expect(p.x - x0).toBeGreaterThan(HEEL.drift * 15);
    const v = (input: number) => { p.x = x; p.y = DECK_Y; p.vx = 0; p.onGround = true; for (let i = 0; i < 10; i++) step(w, input); return Math.abs(p.vx); };
    expect(v(A.left)).toBeLessThan(v(A.right));
  });

  it("loose barrels roll downhill and go over a low rail into the sea", () => {
    const { w } = world();
    w.heel.angle = w.heel.target = -HEEL.max; // left end down
    // a barrel on the open deck rolls left until a wall or the rail stops it
    const x = openDeck(w.level, w.level.left + 200, -1);
    w.barrels.push({ id: 999, x, y: DECK_Y, alive: true, fuse: 0, vx: 0, vy: 0, roll: 0 });
    const b = w.barrels[w.barrels.length - 1]!;
    for (let i = 0; i < 120; i++) step(w, 0);
    expect(b.x).toBeLessThan(x - 40);
    // and at a low rail on open deck it goes over the side
    const v = createWorld(1, "deckhand"), L = v.level;
    v.heel.angle = v.heel.target = -HEEL.max;
    void L;
    for (const f of v.foes) { f.brain.passive = true; f.x = 400; }
    v.barrels.push({ id: 998, x: 40, y: 222, alive: true, fuse: 0, vx: 0, vy: 0, roll: 0 });
    const c = v.barrels[v.barrels.length - 1]!;
    for (let i = 0; i < 120 && c.alive; i++) step(v, 0);
    expect(c.alive).toBe(false);
  });

  it("the water in a heeling hold stands level in the world: deeper at the low end", () => {
    const { w } = world();
    const fl = w.floods[0]!;
    fl.level = fl.floor - 30;
    w.heel.angle = HEEL.max;
    expect(waterAt(w, fl, fl.x1 - 4)).toBeLessThan(waterAt(w, fl, fl.x0 + 4));
  });

  it("a restart puts the ship back on an even keel", () => {
    const { w } = world();
    w.heel.angle = w.heel.target = HEEL.max;
    w.player.hp = 0; w.player.state = "dead"; w.phase = "dead";
    for (let i = 0; i < 400 && (w.phase as string) !== "fight"; i++) step(w, i % 2 ? A.jump : 0);
    expect(w.heel.angle).toBe(0);
  });
});
