import { describe, it, expect } from "vitest";
import { createWorld, step, type World } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { setState } from "../src/sim/body.ts";
import { PLAYER_ATTACKS, DUELIST_ATTACKS, attackLength } from "../src/data/attacks.ts";
import { PARRY, PISTOL, POSTURE, HOOK, HEART } from "../src/data/combat.ts";
import { ARENA } from "../src/data/arena.ts";
import { isActive, attackDef } from "../src/sim/combat.ts";
import type { SimEvent } from "../src/sim/types.ts";

/** A duel with the foe parked in front of the player and its AI held off. */
function duel(gap = 26): World {
  const w = createWorld(3);
  w.player.x = 200;
  w.foes[0]!.x = 200 + gap;
  w.foes[0]!.brain.cooldown = 10_000;
  return w;
}
const foe = (w: World) => w.foes[0]!;
function run(w: World, n: number, held = 0, log?: SimEvent[]) {
  for (let i = 0; i < n; i++) { step(w, held); if (log) log.push(...w.events); }
}
function foeAttack(w: World, id: keyof typeof DUELIST_ATTACKS) {
  const f = foe(w);
  f.attack = id;
  setState(f, "attack", attackLength(DUELIST_ATTACKS[id]));
}

describe("frame data", () => {
  for (const id of ["light1", "heavy"] as const) {
    it(`${id}: measured startup and active match data`, () => {
      const w = duel(200);
      const d = PLAYER_ATTACKS[id];
      // frame 1 is the press; the hitbox goes live on the first frame after startup
      let first = -1, active = 0, total = 0;
      for (let i = 1; i < 80; i++) {
        step(w, i === 1 ? (id === "heavy" ? A.heavy : A.light) : 0);
        if (w.player.state !== "attack") break;
        if (isActive(w.player, attackDef(w.player))) { if (first < 0) first = i; active++; }
        total = i;
      }
      expect(first).toBe(d.startup + 1);
      expect(active).toBe(d.active);
      expect(total).toBe(attackLength(d));
    });
  }
  it("duellist telegraphs are at least 18 frames, heavy and unparryable at least 30", () => {
    for (const d of Object.values(DUELIST_ATTACKS)) {
      expect(d.startup).toBeGreaterThanOrEqual(18);
      if (d.heavy || !d.parryable) expect(d.startup).toBeGreaterThanOrEqual(30);
    }
  });
});

describe("parry", () => {
  const impactOffset = DUELIST_ATTACKS.slash.startup; // steps until the slash is live
  const tryParry = (framesBefore: number) => {
    const w = duel();
    foeAttack(w, "slash");
    const log: SimEvent[] = [];
    run(w, impactOffset - framesBefore, 0, log);
    run(w, framesBefore + 6, A.parry, log);
    return { w, log };
  };
  it("is perfect when pressed within 12 frames of impact", () => {
    for (const n of [1, 6, PARRY.perfectWindow]) expect(tryParry(n).log.some((e) => e.t === "parry"), `n=${n}`).toBe(true);
  });
  it("is a block (posture, not health) when pressed earlier and held", () => {
    const { w, log } = tryParry(PARRY.perfectWindow + 6);
    expect(log.some((e) => e.t === "parry")).toBe(false);
    expect(log.some((e) => e.t === "block")).toBe(true);
    expect(w.player.hp).toBe(4 * HEART);
    expect(w.player.posture).toBeGreaterThan(0);
  });
  it("perfect parry throws the attacker back and spikes its posture", () => {
    const { w } = tryParry(4);
    expect(["parried", "stagger"]).toContain(foe(w).state);
    expect(foe(w).posture).toBeGreaterThanOrEqual(PARRY.perfectPostureToAttacker - 1);
  });
  it("re-pressing within 30 frames shrinks the window to a minimum of 4, success resets it", () => {
    const w = duel(300);
    for (let i = 0; i < 4; i++) { step(w, A.parry); run(w, 5, 0); }
    expect(w.player.parryWindow).toBe(PARRY.minWindow);
    run(w, PARRY.spamWindow + 2, 0);
    step(w, A.parry);
    expect(w.player.parryWindow).toBe(PARRY.perfectWindow);
  });
  it("unparryable thrust goes through a guard", () => {
    const w = duel();
    foeAttack(w, "thrust");
    const log: SimEvent[] = [];
    run(w, DUELIST_ATTACKS.thrust.startup - 3, 0, log);
    run(w, 10, A.parry, log);
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
  });
  it("full player posture breaks the guard", () => {
    const w = duel();
    w.player.posture = POSTURE.playerMax - 5;
    foeAttack(w, "overhead");
    const log: SimEvent[] = [];
    run(w, 4, 0, log);
    run(w, 60, A.parry, log);
    expect(log.some((e) => e.t === "guardbreak" && e.target === "player")).toBe(true);
  });
});

describe("posture, finisher", () => {
  it("broken posture opens a finisher that kills from full health", () => {
    const w = duel(22);
    foe(w).posture = POSTURE.enemyMax - 1;
    const log: SimEvent[] = [];
    step(w, A.heavy);
    run(w, 30, 0, log);
    expect(foe(w).state).toBe("stagger");
    step(w, A.light);
    run(w, 40, 0, log);
    expect(log.some((e) => e.t === "finisher")).toBe(true);
    expect(foe(w).state).toBe("dead");
  });
  it("zero health also staggers rather than killing outright", () => {
    const w = duel(22);
    foe(w).hp = 5;
    setState(foe(w), "parried", 30); // busy, so it cannot raise its guard
    step(w, A.light);
    run(w, 20, 0);
    expect(foe(w).state).toBe("stagger");
    expect(foe(w).hp).toBe(0);
  });
});

describe("pistol", () => {
  it("fires once, then a second press reloads instead of firing", () => {
    const w = duel(120);
    const log: SimEvent[] = [];
    step(w, A.shoot);
    run(w, PISTOL.startup + PISTOL.recovery + 2, 0, log);
    expect(log.filter((e) => e.t === "shot").length).toBe(1);
    expect(log.some((e) => e.t === "bulletHit" && e.target === "foe")).toBe(true);
    step(w, A.shoot);
    run(w, 10, 0, log);
    expect(w.player.state).toBe("reload");
    expect(log.filter((e) => e.t === "shot").length).toBe(1);
    run(w, PISTOL.reloadFrames, 0, log);
    expect(w.player.loaded).toBe(true);
  });
});

describe("hook", () => {
  it("hooking a yard anchor lifts the player onto the yard", () => {
    const w = duel(300);
    w.player.x = 150;
    step(w, A.hook | A.up);
    step(w, A.up);
    run(w, 60, 0);
    const yard = ARENA.platforms[2]!;
    expect(w.player.y).toBe(yard.y);
    expect(w.player.x).toBeGreaterThanOrEqual(yard.x0);
  });
  it("hooking the duellist pulls him in and stuns him", () => {
    const w = duel(90);
    const x0 = foe(w).x;
    step(w, A.hook);
    run(w, HOOK.startup + 14, 0);
    expect(foe(w).state).toBe("pulled");
    expect(foe(w).x).toBeLessThan(x0 - 10);
  });
});

describe("hitstop and buffers", () => {
  it("an attack pressed during hitstop fires after it", () => {
    const w = duel(22);
    step(w, A.light);
    let frozeAt = -1;
    for (let i = 0; i < 20 && frozeAt < 0; i++) { step(w, 0); if (w.player.freeze > 0) frozeAt = i; }
    expect(frozeAt).toBeGreaterThan(0);
    step(w, A.light); // pressed while frozen
    let combo = false;
    for (let i = 0; i < 30; i++) { step(w, 0); if (w.player.attack === "light2") combo = true; }
    expect(combo).toBe(true);
  });
  it("hitstop freezes only the actors involved", () => {
    const w = duel(22);
    w.foes.push({ ...foe(w), id: 9, x: 400, vx: 1, brain: { ...foe(w).brain } });
    step(w, A.light);
    run(w, PLAYER_ATTACKS.light1.startup, 0);
    expect(w.player.freeze).toBeGreaterThan(0);
    expect(w.foes[1]!.freeze).toBe(0);
  });
});

describe("death and restart", () => {
  it("dies, then restarts on a press after a short delay", () => {
    const w = duel();
    w.player.hp = 1 * HEART;
    foeAttack(w, "slash");
    run(w, 30, 0);
    expect(w.phase).toBe("dead");
    run(w, 45, 0);
    step(w, A.jump);
    expect(w.phase).toBe("fight");
    expect(w.player.hp).toBe(4 * HEART);
  });
});
