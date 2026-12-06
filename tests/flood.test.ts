import { describe, it, expect } from "vitest";
import { createWorld, step, type World } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { FLOOD, HEALTH } from "../src/data/combat.ts";
import { FEEL } from "../src/data/feel.ts";
import { generateShip } from "../src/sim/shipgen.ts";
import { explodeAt } from "../src/sim/props.ts";
import { wetDepth } from "../src/sim/water.ts";

/** A generated ship with a magazine and a plain hold: the first seed of the warship that has both. */
function shipWith(below: "magazine" | "hold") {
  for (let seed = 1; seed < 200; seed++) {
    const { level } = generateShip(seed, "warship");
    const s = level.ship!.sections.find((q) => q.below === below);
    if (s) return { level, s };
  }
  throw new Error("no ship");
}
function worldIn(below: "magazine" | "hold") {
  const { level, s } = shipWith(below);
  const w = createWorld(1, "deckhand", level);
  for (const f of w.foes) { f.brain.passive = true; f.x = level.right - 40; f.y = level.floorY - 82; }
  return { w, s };
}
const holdOf = (w: World, x: number) => w.floods.find((fl) => x >= fl.x0 && x <= fl.x1)!;

describe("[Трюм] holds flood", () => {
  it("every generated ship's rooms below deck form compartments that start dry", () => {
    for (const type of ["merchant", "warship", "fireship", "cog", "ghost"] as const) for (let seed = 1; seed <= 10; seed++) {
      const { level } = generateShip(seed, type);
      for (const s of level.ship!.sections.filter((q) => q.below)) expect(level.holds!.some((h) => s.x0 >= h.x0 && s.x1 <= h.x1), `${type} ${seed}`).toBe(true);
      const w = createWorld(1, "deckhand", level);
      expect(w.floods.every((fl) => fl.level === fl.floor && fl.rate === 0)).toBe(true);
    }
  });

  it("a blast in a hold stoves it in: the water climbs at the barrel rate, a magazine's at the blast rate", () => {
    for (const [below, rate] of [["hold", FLOOD.rate], ["magazine", FLOOD.blastRate]] as const) {
      const { w, s } = worldIn(below);
      const x = (s.x0 + s.x1) / 2, fl = holdOf(w, x);
      explodeAt(w, x, fl.floor - 9);
      expect(w.events.some((e) => e.t === "breach"), below).toBe(true);
      expect(fl.rate).toBe(rate);
      for (let i = 0; i < 100; i++) step(w, 0);
      expect(fl.level).toBeCloseTo(fl.floor - rate * 100, 0);
    }
  });

  it("a blast on deck floods nothing", () => {
    const { w, s } = worldIn("hold");
    explodeAt(w, (s.x0 + s.x1) / 2, holdOf(w, s.x0 + 2).top - 20);
    expect(w.floods.every((fl) => fl.rate === 0)).toBe(true);
  });

  it("wading slows the hero; over his head he sinks slowly and a jump is a stroke", () => {
    const { w, s } = worldIn("hold");
    const p = w.player, fl = holdOf(w, s.x0 + 60);
    fl.level = fl.floor - 20; // knee to waist deep
    p.x = s.x0 + 120; p.y = fl.floor; p.vy = 0; p.onGround = true;
    for (let i = 0; i < 30; i++) step(w, A.right);
    expect(wetDepth(w, p)).toBeGreaterThan(6);
    expect(Math.abs(p.vx)).toBeLessThanOrEqual(2.25 * FLOOD.wade + 0.01);
    fl.level = fl.top + 2; fl.rate = 0;
    p.y = fl.floor - 14; p.vy = 0; p.onGround = false; // head well under, clear of the deck beams
    step(w, 0);
    expect(p.vy).toBeLessThanOrEqual(FLOOD.sink);
    step(w, A.jump);
    expect(p.vy).toBeLessThan(0);
    expect(w.events.some((e) => e.t === "swim")).toBe(true);
  });

  it("chest-deep on the bottom, a jump pushes off it as a jump, not a stroke he sinks back from", () => {
    const { w, s } = worldIn("hold");
    const p = w.player, fl = holdOf(w, s.x0 + 60);
    fl.level = fl.floor - 22; fl.rate = 0; // just out of his depth: a stroke would lift him 6 px and let him sink
    p.x = s.x0 + 120; p.y = fl.floor; p.vy = 0; p.onGround = true;
    step(w, 0);
    let top = p.y, strokes = 0;
    for (let i = 0; i < 24; i++) { step(w, A.jump); top = Math.min(top, p.y); strokes += w.events.filter((e) => e.t === "swim").length; }
    expect(fl.floor - top).toBeGreaterThan(30);
    expect(strokes).toBe(1); // the leap splashes once
  });

  it("afloat at the surface, a jump leaps out of the water; deeper under, it is a stroke", () => {
    const { w, s } = worldIn("hold");
    const p = w.player, fl = holdOf(w, s.x0 + 60);
    fl.level = fl.floor - 40; fl.rate = 0; // over his head, his brow a hand clear of the deck beams above
    p.x = s.x0 + 120; p.y = fl.level + 24; p.vy = 0; p.onGround = false; // afloat, head and shoulders out
    step(w, A.jump);
    expect(p.vy).toBeLessThan(-FEEL.jumpVelocity + 0.5); // a jump's own speed: it carries his feet well clear of the water
    step(w, 0); p.y = fl.level + 36; p.vy = 0; // under to the brow
    step(w, A.jump);
    expect(p.vy).toBeCloseTo(-FLOOD.stroke + FLOOD.swimGravity, 5); // a stroke, less a frame of the water's pull
  });

  it("with no air left the water wounds the hero, and drowns a foe", () => {
    const { w, s } = worldIn("hold");
    const p = w.player, f = w.foes[0]!, fl = holdOf(w, s.x0 + 60);
    fl.level = fl.top; fl.rate = 0;
    const hold = () => { p.x = s.x0 + 100; p.y = fl.floor; p.vy = 0; f.x = s.x0 + 140; f.y = fl.floor; f.vy = 0; };
    hold();
    let wounded = -1;
    for (let i = 0; i < FLOOD.breath + FLOOD.drownEvery + 10 && wounded < 0; i++) { step(w, 0); hold(); if (p.hp < HEALTH.player) wounded = i; }
    expect(wounded).toBeGreaterThanOrEqual(FLOOD.breath - 2);
    for (let i = 0; i < 600 && f.state !== "dead"; i++) { step(w, 0); hold(); p.hp = HEALTH.player; p.state = p.state === "dead" ? "move" : p.state; w.phase = "fight"; }
    expect(f.state).toBe("dead");
  });

  it("a breath comes back once the head is out", () => {
    const { w, s } = worldIn("hold");
    const p = w.player, fl = holdOf(w, s.x0 + 60);
    fl.level = fl.top; p.x = s.x0 + 100; p.y = fl.floor;
    for (let i = 0; i < 100; i++) { step(w, 0); p.y = fl.floor; p.vy = 0; }
    expect(p.breath).toBeLessThan(FLOOD.breath - 90);
    fl.level = fl.floor;
    for (let i = 0; i < 40; i++) step(w, 0);
    expect(p.breath).toBe(FLOOD.breath);
  });
});
