// G4 pass 2, B2: a heavy thrown again and again, with no parry and no jump, must not beat the foes who guard.
import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { createBot, botInput } from "../src/sim/bot.ts";
import { A } from "../src/sim/actions.ts";
import { HEALTH, HEART } from "../src/data/combat.ts";

// every: frames between presses, or "random" for a human-ish 10-24 f rhythm
function mash(foe: string, seed: number, every: number | "random") {
  const w = createWorld(seed, foe), p = w.player;
  let f = 0, nextPress = 0, r = seed * 7919;
  for (; f < 3600 && w.phase === "fight"; f++) {
    const o = w.foes.find((q) => q.state !== "dead")!, dx = o.x - p.x, to = dx > 0 ? A.right : A.left;
    let held = Math.abs(dx) > 30 ? to : 0; // walk in
    if (Math.abs(dx) <= 30 && f >= nextPress) { held = A.heavy | to; r = (r * 16807) % 2147483647; nextPress = f + (every === "random" ? 10 + (r % 15) : every); }
    step(w, held);
  }
  return { won: w.phase === "won", lost: (HEALTH.player - Math.max(0, p.hp)) / HEART, frames: f }; // (in hearts)
}
function skilled(foe: string, seed: number) {
  const w = createWorld(seed, foe), b = createBot("skilled", seed);
  let f = 0;
  for (; f < 3600 && w.phase === "fight"; f++) step(w, botInput(b, w));
  return { won: w.phase === "won", frames: f };
}
const ttk = (rs: { won: boolean; frames: number }[]) => { const won = rs.filter((r) => r.won); return won.reduce((a, r) => a + r.frames, 0) / Math.max(1, won.length); };

describe("a heavy mash is answered", () => {
  for (const foe of ["duelist", "merchant-guard", "marine-officer"]) it(`by the ${foe}, at every rhythm: it costs at least 2 hp a fight and is no faster than fencing`, () => {
    const seeds = [...Array(20).keys()].map((k) => 900 + k), b = seeds.map((s) => skilled(foe, s));
    for (const every of [4, 8, 12, 16, 20, 30, "random"] as const) {
      const m = seeds.map((s) => mash(foe, s, every));
      expect.soft(m.reduce((a, r) => a + r.lost, 0) / m.length, `${foe} every ${every}: hp lost`).toBeGreaterThanOrEqual(2);
      if (m.some((r) => r.won)) expect.soft(ttk(m), `${foe} every ${every}: time to kill`).toBeGreaterThanOrEqual(ttk(b));
    }
  }, 120000);
  // shooters and casters: closing in is a fair answer to them, but it is never free (G4 pass 4, M7)
  for (const [foe, slower] of [["storm-witch", true], ["musketeer", false], ["grenadier", false]] as const) it(`a rush on the ${foe} costs the hero${slower ? " and is no faster than fencing" : ""}`, () => {
    const seeds = [...Array(20).keys()].map((k) => 900 + k), b = seeds.map((s) => skilled(foe, s));
    for (const every of [4, 12, "random"] as const) {
      const m = seeds.map((s) => mash(foe, s, every));
      expect.soft(m.reduce((a, r) => a + r.lost, 0) / m.length, `${foe} every ${every}: hp lost`).toBeGreaterThanOrEqual(0.8);
      if (slower && m.some((r) => r.won)) expect.soft(ttk(m), `${foe} every ${every}: time to kill`).toBeGreaterThanOrEqual(ttk(b));
    }
  }, 120000);
});
