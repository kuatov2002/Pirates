// g9.death-screen: a short expressive moment, an instant path to a new run, no stats. His fall plays out aboard (the
// world's slow fall and the dark round him) and cannot be pressed through; then the chart, where his boat goes down
// with a splash; a press after the hold takes him home stood on the yard by the bell, where one swing sets out again.
import { describe, it, expect } from "vitest";
import { startRun, stepFlow, musicFor, DEATH_END, SAIL_FRAMES } from "../src/ui/runflow.ts";
import { createHub } from "../src/sim/hub.ts";
import { saveVoyage, loadVoyage } from "../src/ui/save.ts";
import { step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";

describe("the end of a lost voyage", () => {
  it("his fall plays out aboard, then the boat goes under with a splash, then a press takes him home", () => {
    const fl = startRun(4);
    stepFlow(fl, A.light); stepFlow(fl, 0);
    for (let i = 0; i < SAIL_FRAMES + 2; i++) stepFlow(fl, 0);
    const w = fl.world!;
    w.player.hp = 0; w.phase = "dead"; w.phaseT = 0;
    const seen: [number, string][] = [];
    let home = -1;
    for (let t = 0; t < DEATH_END.beat + DEATH_END.hold + 40 && home < 0; t++) {
      if (fl.world) { w.phaseT++; } // (the world's own step counts its phase; here only the clock matters)
      const s = stepFlow(fl, t >= DEATH_END.beat + DEATH_END.hold && t % 2 ? A.light : 0); // (waiting it out, then pressing)
      if (s === "home") home = t; else if (s) seen.push([t, s]);
    }
    expect(seen).toEqual([[DEATH_END.beat + DEATH_END.under, "seaSplash"]]);
    expect(home).toBeGreaterThanOrEqual(DEATH_END.beat + DEATH_END.hold);
    expect(home).toBeLessThan(DEATH_END.beat + DEATH_END.hold + 3); // and at once after the hold
  });
  it("after its first moments a press goes straight to the chart (the fifth death need not sit through the first's beat)", () => {
    const fl = startRun(4);
    stepFlow(fl, A.light); stepFlow(fl, 0);
    for (let i = 0; i < SAIL_FRAMES + 2; i++) stepFlow(fl, 0);
    const w = fl.world!; w.player.hp = 0; w.phase = "dead"; w.phaseT = 0;
    let chart = -1;
    for (let t = 0; t < DEATH_END.beat && chart < 0; t++) { w.phaseT++; stepFlow(fl, t % 2 ? A.light : 0); if (fl.run.state === "dead") chart = t; }
    expect(chart).toBeGreaterThanOrEqual(DEATH_END.skip - 1); expect(chart).toBeLessThan(DEATH_END.skip + 3);
  });
  it("the beat and the hold together stay short: under three seconds from the blow to the press", () => {
    expect(DEATH_END.beat + DEATH_END.hold).toBeLessThanOrEqual(180);
    expect(DEATH_END.under).toBeLessThan(DEATH_END.hold);
  });
  it("home from a lost voyage, he stands on the yard by the bell, and one swing rings it", () => {
    const w = createHub(true), b = w.hub!.bell;
    for (let i = 0; i < 20; i++) step(w, 0);
    expect(w.player.y).toBe(b.y); // (still on the yard: he did not fall through it)
    expect(Math.abs(w.player.x - b.x)).toBeLessThan(24);
    let rang = false;
    for (let i = 0; i < 40 && !rang; i++) { step(w, i === 0 ? A.light : 0); rang = w.events.some((e) => e.t === "shipBell"); }
    expect(rang).toBe(true);
  });
  it("the press that took him home, still held, does not ring the bell: only a fresh one does", () => {
    const w = createHub(true);
    w.prevHeld = A.light; // (as runStep hands it over)
    for (let i = 0; i < 8; i++) step(w, A.light);
    expect(w.hub!.bell.ring).toBe(0); expect(w.hub!.sailIn).toBe(0);
  });
  it("home from a loss, a jump at the bell rings it too (A on the pad brought him home); once he leaves the yard, a jump is a jump", () => {
    const w = createHub(true);
    for (let i = 0; i < 4; i++) step(w, 0);
    step(w, A.jump);
    expect(w.hub!.bell.ring).toBeGreaterThan(0);
    const v = createHub(true);
    v.player.y -= 30; step(v, 0); // (off the yard)
    for (let i = 0; i < 30; i++) step(v, 0);
    step(v, A.jump); expect(v.hub!.bell.ring).toBe(0);
  });
  it("the music falls silent from the blow that kills him, not only when his boat goes down", () => {
    const fl = startRun(4); stepFlow(fl, A.light); stepFlow(fl, 0);
    for (let i = 0; i < SAIL_FRAMES + 2; i++) stepFlow(fl, 0);
    expect(musicFor(fl, fl.world!)[0]).not.toBe(null);
    fl.world!.phase = "dead"; expect(musicFor(fl, fl.world!)).toEqual([null, false, false]);
  });
  it("with a voyage kept (saved as the game saves it), the chest is barred: it knocks and offers nothing; with none, it bursts open", () => {
    const m = new Map<string, string>(), store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) };
    const fl = startRun(4); stepFlow(fl, A.light); stepFlow(fl, 0); saveVoyage(store, fl);
    for (const kept of [loadVoyage(store) !== null, false]) {
      const w = createHub(false, kept), c = w.hub!.chest;
      w.player.x = c.x - 14; w.player.y = c.y; w.player.facing = 1; w.player.onGround = true;
      const seen: string[] = [];
      let stuck = 0;
      for (let i = 0; i < 30; i++) { step(w, i === 0 ? A.light : 0); seen.push(...w.events.map((e) => e.t)); if (seen.length) stuck = Math.max(stuck, w.player.freeze); }
      expect(seen).toContain(kept ? "chestShut" : "chestHit");
      expect(seen.includes("chestOpen"), `kept ${kept}`).toBe(!kept);
      expect(stuck, `kept ${kept}: the blade sticks a moment`).toBeGreaterThan(0);
    }
  });
  it("home from a won voyage (or at the start) he comes up the side as before, not at the bell", () => {
    const at = createHub(true).player, plain = createHub().player;
    expect(plain.y).not.toBe(at.y);
  });
});
