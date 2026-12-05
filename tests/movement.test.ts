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
