import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { generateShip, DECK_Y } from "../src/sim/shipgen.ts";
import { WATERLINE } from "../src/data/modules.ts";

describe("hauled back aboard (G3 critic pass 1, blocker 1)", () => {
  it("a hero gone over either side of any generated ship is set down on a deck he can stand on, above the sea", () => {
    for (const type of ["merchant", "warship", "fireship", "cog", "ghost"] as const) for (let seed = 1; seed <= 20; seed++) for (const side of [-1, 1]) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, "deckhand", level), p = w.player;
      for (const f of w.foes) { f.brain.passive = true; f.x = (level.left + level.right) / 2; }
      p.over = true; p.x = side < 0 ? level.left - 6 : level.right + 6; p.y = level.seaY! + 1; p.vy = 2;
      for (let i = 0; i < 90; i++) step(w, 0);
      expect(p.over, `${type} ${seed} ${side}`).toBe(false);
      expect(p.onGround, `${type} ${seed} ${side}`).toBe(true);
      expect(p.y, `${type} ${seed} ${side}`).toBeLessThan(DECK_Y + WATERLINE);
      expect(p.x).toBeGreaterThan(level.left); expect(p.x).toBeLessThan(level.right);
    }
  });
});

describe("the crew gets about the ship (G3 critic pass 1, blocker 2)", () => {
  it("a hero standing idle at the boarding spot is reached and struck within 60 s on every ship tried", async () => {
    const { SHIP_TYPES } = await import("../src/data/modules.ts");
    for (const type of ["merchant", "warship", "fireship", "cog", "ghost"] as const) for (let seed = 1; seed <= 4; seed++) {
      const { level } = generateShip(seed, type);
      const pool = SHIP_TYPES[type].foes, crew = (level.spawns ?? []).map((_, k) => pool[k % pool.length]).join(",");
      const w = createWorld(seed, crew, level), p = w.player, sx = p.x, sy = p.y;
      let hit = false;
      for (let t = 0; t < 3600 && !hit && w.phase === "fight"; t++) { if (p.state === "move") { p.x = sx; p.y = sy; p.vx = 0; p.vy = 0; p.onGround = true; } const hp = p.hp; step(w, 0); hit = p.hp < hp; }
      expect(hit, `${type} ${seed}`).toBe(true);
    }
  });
});

describe("routes a crew can really take (G3 critic pass 2, blocker 2)", () => {
  it("hops land where they aim (under 8% fall back), and no foe is ever pushed into the hull", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts");
    let hops = 0, failed = 0, inSolid = 0;
    for (const type of ["merchant", "warship", "fireship", "cog", "ghost"] as const) for (let seed = 1; seed <= 3; seed++) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), p = w.player, sx = p.x, sy = p.y;
      const start = new Map<number, number>();
      for (let t = 0; t < 1200 && w.phase === "fight"; t++) {
        if (p.state === "move") { p.x = sx; p.y = sy; p.vx = 0; p.vy = 0; p.onGround = true; }
        p.invuln = 5;
        step(w, 0);
        for (const f of w.foes) {
          if (f.state === "hop" && f.stateT === 1 && f.brain.hopUp) { hops++; start.set(f.id, f.y); }
          const y0 = start.get(f.id);
          if (y0 !== undefined && f.state !== "hop") { if (Math.abs(f.y - Math.round(y0)) < 12 && f.y > f.brain.hopY + 2) failed++; start.delete(f.id); }
          if (f.state !== "dead" && level.solids.some((q) => q.x0 + 3 < f.x + f.w / 2 && q.x1 - 3 > f.x - f.w / 2 && q.y0 + 3 < f.y && q.y1 > f.y - f.h + 3)) inSolid++;
        }
      }
    }
    expect(hops).toBeGreaterThan(30);
    expect(failed / hops).toBeLessThan(0.08);
    expect(inSolid).toBe(0);
  });
});
