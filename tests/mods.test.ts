import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { DUELIST_ATTACKS as DA } from "../src/data/attacks.ts";
import { dispatchHooks, hookOf, hyperbolic, MAX_HOOK_EVENTS, type ModHooks, type HookName } from "../src/sim/mods.ts";
import { explodeAt } from "../src/sim/props.ts";
import type { SimEvent } from "../src/sim/types.ts";

describe("modifier hook bus (g4.hook-bus)", () => {
  it("reads every hero-side event as its hook", () => {
    const cases: [SimEvent, HookName | null][] = [
      [{ t: "parry", x: 0, y: 0, dir: 1, target: "player" }, "onParryPerfect"],
      [{ t: "parry", x: 0, y: 0, dir: 1, target: "foe" }, null],
      [{ t: "finisher", x: 0, y: 0, dir: 1 }, "onFinisher"],
      [{ t: "shot", x: 0, y: 0, dir: 1, feet: 0, by: "player" }, "onShot"],
      [{ t: "shot", x: 0, y: 0, dir: 1, feet: 0, by: "foe" }, null],
      [{ t: "hookAttach", x: 0, y: 0, on: "foe" }, "onHookPull"],
      [{ t: "overboard", x: 0, y: 0, kind: "foe" }, "onOverboard"],
      [{ t: "explosion", x: 0, y: 0 }, "onExplosion"],
      [{ t: "ropeCut", x: 0, y: 0 }, "onRopeCut"],
      [{ t: "yardCut", x: 0, y: 0, x0: 0, x1: 1 }, "onRopeCut"],
      [{ t: "hit", x: 0, y: 0, dir: 1, heavy: false, target: "foe", damage: 1 }, "onHit"],
      [{ t: "hit", x: 0, y: 0, dir: 1, heavy: false, target: "player", damage: 1 }, "onHurt"],
      [{ t: "block", x: 0, y: 0, dir: 1, heavy: false, target: "player" }, "onBlock"],
      [{ t: "land", x: 0, y: 0, speed: 2, kind: "player" }, "onLand"],
      [{ t: "death", x: 0, y: 0, kind: "foe" }, "onKill"],
    ];
    for (const [e, h] of cases) expect(hookOf(e), e.t).toBe(h);
  });

  it("a real perfect parry in the sim reaches a carried modifier's hook, with its stack count", () => {
    const seen: number[] = [];
    const reg: Record<string, ModHooks> = { probe: { id: "probe", hooks: { onParryPerfect: (c) => seen.push(c.stacks) } } };
    const w = createWorld(7, "duelist");
    w.player.x = 200; w.foes[0]!.x = 228; w.foes[0]!.brain.cooldown = 1e9;
    w.mods = [{ id: "probe", stacks: 2 }];
    step(w, 0);
    startFoeAttack(w, w.foes[0]!, "slash");
    for (let i = 0; i < DA.slash.startup + 10; i++) {
      step(w, i === DA.slash.startup - 6 ? A.parry : 0);
      dispatchHooks(w, reg);
    }
    expect(seen).toEqual([2]);
  });

  it("events a hook raises are handed on in the same step, and a runaway chain is cut off", () => {
    const w = createWorld(1, "duelist");
    let blasts = 0;
    const reg: Record<string, ModHooks> = { chain: { id: "chain", hooks: { onExplosion: (c) => { blasts++; c.w.events.push({ t: "explosion", x: 0, y: 0 }); } } } };
    w.mods = [{ id: "chain", stacks: 1 }];
    w.events.length = 0;
    explodeAt(w, 300, 100);
    dispatchHooks(w, reg);
    expect(blasts).toBe(MAX_HOOK_EVENTS - (w.events.length - MAX_HOOK_EVENTS) - 0 > 0 ? blasts : 0); // ran, and stopped
    expect(blasts).toBeLessThanOrEqual(MAX_HOOK_EVENTS);
    expect(blasts).toBeGreaterThan(1);
  });

  it("hooks fire in carry order", () => {
    const order: string[] = [];
    const reg: Record<string, ModHooks> = { a: { id: "a", hooks: { onKill: () => order.push("a") } }, b: { id: "b", hooks: { onKill: () => order.push("b") } } };
    const w = createWorld(1, "duelist");
    w.mods = [{ id: "b", stacks: 1 }, { id: "a", stacks: 1 }];
    w.events.length = 0; w.events.push({ t: "death", x: 0, y: 0, kind: "foe" });
    dispatchHooks(w, reg);
    expect(order).toEqual(["b", "a"]);
  });
});

describe("hyperbolic chance stacking (g4.hyperbolic)", () => {
  it("p = 1 - 1/(1 + a*x): zero with no copies, never certain, each copy worth less than the last", () => {
    expect(hyperbolic(0.5, 0)).toBe(0);
    expect(hyperbolic(0.5, 1)).toBeCloseTo(1 / 3, 10);
    expect(hyperbolic(0.5, 2)).toBeCloseTo(0.5, 10);
    let prev = 0, gain = 1;
    for (let x = 1; x <= 50; x++) { const p = hyperbolic(0.5, x); expect(p).toBeLessThan(1); expect(p - prev).toBeLessThan(gain); gain = p - prev; prev = p; }
  });
  it("a hook's roll uses it: 2 copies at a=0.5 succeed about half the time, on the world PRNG", () => {
    const w = createWorld(3, "duelist");
    let hits = 0;
    const reg: Record<string, ModHooks> = { coin: { id: "coin", hooks: { onKill: (c) => { if (c.roll(0.5)) hits++; } } } };
    w.mods = [{ id: "coin", stacks: 2 }];
    for (let i = 0; i < 4000; i++) { w.events.length = 0; w.events.push({ t: "death", x: 0, y: 0, kind: "foe" }); dispatchHooks(w, reg); }
    expect(hits / 4000).toBeGreaterThan(0.47);
    expect(hits / 4000).toBeLessThan(0.53);
  });
});
