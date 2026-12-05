import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { FEEL } from "../src/data/feel.ts";
import { generateShip } from "../src/sim/shipgen.ts";
import { surfaces, surfaceAt } from "../src/sim/pathcheck.ts";

function still(w: ReturnType<typeof createWorld>) { for (const f of w.foes) { f.brain.passive = true; f.x = 420; } }

describe("ratlines (g3.climb)", () => {
  it("up beside the shrouds climbs them, hand over hand, onto the yard", () => {
    const w = createWorld(1, "duelist"), p = w.player;
    still(w); p.x = 156;
    step(w, 0);
    let frames = 0, creaks = 0;
    for (; frames < 200 && !(p.state === "move" && p.onGround && p.y === 132); frames++) { step(w, A.up); creaks += w.events.filter((e) => e.t === "climbStep").length; }
    expect(p.y).toBe(132);
    expect(p.x).toBeGreaterThan(198);
    // the climb runs at its speed: about 100 px of ratline at 1.3 px a frame
    expect(frames).toBeGreaterThan(60);
    expect(frames).toBeLessThan(100);
    expect(creaks).toBeGreaterThanOrEqual(8);
  });

  it("stops where you let go, goes back down to the deck, and a jump throws you clear", () => {
    const w = createWorld(1, "duelist"), p = w.player;
    still(w); p.x = 156;
    step(w, 0);
    for (let i = 0; i < 30; i++) step(w, A.up);
    expect(p.state).toBe("climb");
    const y = p.y;
    for (let i = 0; i < 20; i++) step(w, 0);
    expect(p.y).toBe(y); // holds on
    for (let i = 0; i < 60 && p.state === "climb"; i++) step(w, A.down);
    expect(p.state).toBe("move");
    expect(p.y).toBe(w.level.floorY);
    for (let i = 0; i < 20; i++) step(w, A.up);
    step(w, A.up | A.jump);
    expect(p.state).toBe("move");
    expect(p.vy).toBeLessThan(0);
    expect(p.vx).toBeLessThan(0); // away from the mast
  });

  it("down at the top of the shrouds from the yard climbs back down", () => {
    const w = createWorld(1, "duelist"), p = w.player;
    still(w);
    step(w, 0);
    p.x = 203; p.y = 132; p.onGround = true; p.vy = 0;
    step(w, 0);
    step(w, A.down);
    expect(p.state).toBe("climb");
    for (let i = 0; i < 120 && p.state === "climb"; i++) step(w, A.down);
    expect(p.y).toBe(w.level.floorY);
  });

  it("a blow knocks the climber off the ratlines", async () => {
    const { startFoeAttack } = await import("../src/sim/foe.ts");
    const w = createWorld(1, "duelist"), p = w.player, f = w.foes[0]!;
    still(w); p.x = 156;
    step(w, 0);
    for (let i = 0; i < 8; i++) step(w, A.up);
    expect(p.state).toBe("climb");
    f.x = p.x + 22; f.y = w.level.floorY; f.facing = -1; f.brain.passive = false;
    startFoeAttack(w, f, "slash");
    let hit = false;
    for (let i = 0; i < 60 && !hit; i++) { step(w, A.up * 0); hit = p.state === "hurt"; }
    expect(hit).toBe(true);
    for (let i = 0; i < 40; i++) step(w, 0);
    expect(p.y).toBe(w.level.floorY);
  });

  it("every generated ship's shrouds run from a deck surface to its yard", () => {
    for (const type of ["merchant", "warship", "fireship", "cog", "ghost"] as const) for (let seed = 1; seed <= 20; seed++) {
      const { level } = generateShip(seed, type);
      const S = surfaces(level);
      for (const r of level.shrouds ?? []) {
        expect(surfaceAt(S, r.x0, r.y0), `${type} ${seed} foot`).toBeTruthy();
        expect(level.platforms.some((q) => Math.abs(q.y - r.y1) < 1 && r.x1 >= q.x0 - 2 && r.x1 <= q.x1 + 2), `${type} ${seed} top`).toBe(true);
      }
    }
  });
  it("climbing speed is slower than running", () => { expect(FEEL.climbSpeed).toBeLessThan(FEEL.runSpeed); });
});
