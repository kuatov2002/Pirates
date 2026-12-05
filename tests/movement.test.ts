import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { FEEL } from "../src/data/feel.ts";

const run = (w: ReturnType<typeof createWorld>, held: number, n: number) => { for (let i = 0; i < n; i++) step(w, held); };

describe("movement", () => {
  it("is deterministic for the same seed and input", () => {
    const a = createWorld(7), b = createWorld(7);
    const script = [A.right, A.right | A.jump, A.right | A.jump, 0, A.left, A.left | A.jump];
    for (let i = 0; i < 240; i++) { const h = script[i % script.length]!; step(a, h); step(b, h); }
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("reaches run speed within 5 frames", () => {
    const w = createWorld(1);
    run(w, A.right, 5);
    expect(w.player.vx).toBeCloseTo(FEEL.runSpeed);
  });

  it("buffers a jump pressed shortly before landing", () => {
    const w = createWorld(1);
    step(w, A.jump); run(w, A.jump, 3); run(w, 0, 1);
    let frames = 0;
    while (w.player.y < 222 - 6 || w.player.vy < 0) { step(w, 0); frames++; if (frames > 200) break; }
    step(w, A.jump); // pressed while still airborne, a few frames before touchdown
    let jumped = false;
    for (let i = 0; i < FEEL.jumpBufferFrames; i++) { step(w, A.jump); if (w.events.some(e => e.t === "jump")) jumped = true; }
    expect(jumped).toBe(true);
  });

  it("allows a coyote jump after leaving the ground", () => {
    const w = createWorld(1);
    // Simulate stepping off a ledge: teleport the player into the air with no vertical speed.
    w.player.y = 150; w.player.onGround = false; w.player.coyote = FEEL.coyoteFrames;
    run(w, 0, FEEL.coyoteFrames - 2);
    step(w, A.jump);
    expect(w.events.some(e => e.t === "jump")).toBe(true);
  });

  it("short tap jumps lower than held jump", () => {
    const peak = (holdFrames: number) => {
      const w = createWorld(1); let minY = 999;
      for (let i = 0; i < 90; i++) { step(w, i < holdFrames ? A.jump : 0); minY = Math.min(minY, w.player.y); }
      return 222 - minY;
    };
    expect(peak(2)).toBeLessThan(peak(30) * 0.75);
  });
});

describe("solid geometry", () => {
  it("solids are walls from the side, ground on top, and a ceiling from below", async () => {
    const { DECK_ARENA } = await import("../src/data/arena.ts");
    const level = { ...DECK_ARENA, barrels: [], cargo: [], cannon: null, solids: [{ x0: 200, x1: 240, y0: 190, y1: 222 }] };
    const { createWorld: cw, step: st } = await import("../src/sim/world.ts");
    const w = cw(1, "duelist", level); w.foes[0]!.brain.passive = true; w.foes[0]!.x = 440;
    w.player.x = 170;
    for (let i = 0; i < 40; i++) st(w, A.right);
    expect(w.player.x).toBeLessThanOrEqual(200 - w.player.w / 2 + 2.01); // stopped by the wall (2 px edge allowance)
    for (let i = 0; i < 60; i++) st(w, (i < 22 ? A.right : 0) | (i < 20 ? A.jump : 0));
    expect(w.player.y, `x ${w.player.x} state ${w.player.state}`).toBe(190); // hopped onto the block
    const { groundBelow } = await import("../src/sim/body.ts");
    expect(groundBelow(level, 220, 100)).toBe(132); // the yard is the first surface below y 100
    expect(groundBelow(level, 220, 150)).toBe(190);
    expect(groundBelow(level, 100, 150)).toBe(200);
  });
});
