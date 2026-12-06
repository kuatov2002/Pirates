// Stage two, newcomer playtest 1 (research/audit/newcomer-playtest-1.md): three places the hero was left unable to move
// on his own ship. Each is played in the sim as the newcomer played it; afterwards he must walk.
import { describe, it, expect } from "vitest";
import { A } from "../src/sim/actions.ts";
import { step } from "../src/sim/world.ts";
import { createHub } from "../src/sim/hub.ts";
import type { World } from "../src/sim/types.ts";

const walks = (w: World) => { const x = w.player.x; for (let i = 0; i < 40; i++) step(w, A.left); return Math.abs(w.player.x - x) > 10 || (() => { const x2 = w.player.x; for (let i = 0; i < 40; i++) step(w, A.right); return Math.abs(w.player.x - x2) > 10; })(); };

describe("no softlock on his own ship", () => {
  it("the hook thrown up from the hold does not pin him under the deck", () => {
    for (const up of [true, false]) for (const facing of [1, -1] as const) {
      const w = createHub(), hold = w.level.holds![0]!, p = w.player;
      w.foes[0]!.brain.cooldown = 1e9;
      p.x = (hold.x0 + hold.x1) / 2; p.y = hold.floor; p.onGround = true; p.facing = facing;
      for (let i = 0; i < 10; i++) step(w, 0);
      for (let i = 0; i < 4; i++) step(w, A.hook | (up ? A.up : 0));
      for (let i = 0; i < 120; i++) step(w, 0);
      expect(p.state, `up ${up} facing ${facing}`).not.toBe("zip");
      expect(walks(w), `up ${up} facing ${facing}`).toBe(true);
    }
  });
  it("a down-stab from the yard onto the bell leaves him free", () => {
    const w = createHub(), b = w.hub!.bell, p = w.player;
    w.foes[0]!.brain.cooldown = 1e9;
    p.x = b.x - 14; p.y = b.y; p.onGround = true; p.facing = 1;
    for (let i = 0; i < 6; i++) step(w, 0);
    for (let i = 0; i < 4; i++) step(w, A.jump);
    for (let i = 0; i < 6; i++) step(w, A.heavy | A.down);
    for (let i = 0; i < 150; i++) step(w, 0);
    const s = p.state;
    expect(walks(w), `state after the stab: ${s}`).toBe(true);
  });
});

describe("out of the hold by a tapped jump", () => {
  it("a one-frame jump from the top of the stair under the hatch reaches the deck", () => {
    const w = createHub(), hatch = w.level.ship!.hatches[0]!, p = w.player;
    w.foes[0]!.brain.cooldown = 1e9;
    const top = Math.min(...w.level.solids.filter((s) => s.x0 >= hatch.x0 - 1 && s.x0 < hatch.x1 && s.y0 > 200).map((s) => s.y0));
    const step = w.level.solids.find((s) => s.y0 === top)!;
    p.x = (step.x0 + step.x1) / 2; p.y = top; p.onGround = true; p.facing = step.x0 <= hatch.x0 + 1 ? -1 : 1;
    for (let i = 0; i < 5; i++) step_(w, 0);
    step_(w, A.jump); // tapped: one frame
    let best = p.y;
    for (let i = 0; i < 40; i++) { step_(w, p.facing < 0 ? A.left : A.right); best = Math.min(best, p.y); }
    for (let i = 0; i < 30; i++) step_(w, p.facing < 0 ? A.left : A.right);
    expect(p.y).toBeLessThanOrEqual(200); // on the main deck
  });
});
function step_(w: World, held: number) { step(w, held); }
