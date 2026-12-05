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
