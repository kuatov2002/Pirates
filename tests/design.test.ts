// Design ranges from CLAUDE.md "Feel: starting values" and the G1 critic's findings, asserted against data and sim.
import { describe, it, expect } from "vitest";
import { PLAYER_ATTACKS as PA, DUELIST_ATTACKS as DA } from "../src/data/attacks.ts";
import { PARRY, FINISH } from "../src/data/combat.ts";
import { FEEL } from "../src/data/feel.ts";
import { createWorld, step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { setState } from "../src/sim/body.ts";
import { DUELIST_AI } from "../src/data/enemies.ts";

const within = (v: number, lo: number, hi: number) => expect(v >= lo && v <= hi, `${v} not in ${lo}..${hi}`).toBe(true);

describe("CLAUDE.md starting ranges", () => {
  it("player light attacks: startup 5-7, active 2-3, recovery 10-14, hitstop 3-4", () => {
    for (const d of [PA.light1, PA.light2, PA.light3]) { within(d.startup, 5, 7); within(d.active, 2, 3); within(d.recovery, 10, 14); within(d.hitstop, 3, 4); }
  });
  it("heavy hitstop 6-8, perfect parry 8-10, finisher 12+ then slow-mo", () => {
    within(PA.heavy.hitstop, 6, 8); within(PARRY.perfectHitstop, 8, 10);
    expect(PA.finisher.hitstop).toBeGreaterThanOrEqual(12); expect(FINISH.slowmoFrames).toBeGreaterThan(0);
  });
  it("parry window 12 shrinking to 4 within 30; buffers 6-8; coyote 6; jump buffer 7", () => {
    expect(PARRY.perfectWindow).toBe(12); expect(PARRY.minWindow).toBe(4); expect(PARRY.spamWindow).toBe(30);
    within(FEEL.actionBufferFrames, 6, 8); expect(FEEL.coyoteFrames).toBe(6); expect(FEEL.jumpBufferFrames).toBe(7);
  });
  it("enemy telegraphs: normal >= 18, heavy or unparryable >= 30", () => {
    for (const d of Object.values(DA)) expect(d.startup).toBeGreaterThanOrEqual(d.heavy || !d.parryable ? 30 : 18);
  });
});

describe("critic pass 3 fixes", () => {
  it("a blocked swing rebounds (no more active frames), and the next swing is not marked blocked", () => {
    const w = createWorld(1), f = w.foes[0]!; w.player.x = 200; f.x = 226; f.brain.cooldown = 9999; f.facing = -1;
    f.attack = "slash"; setState(f, "attack", 41);
    for (let i = 0; i < 26; i++) step(w, A.parry);
    expect(f.state).toBe("guardhit"); expect(f.blocked).toBe(true);
    for (let i = 0; i < 20; i++) step(w, 0);
    f.attack = "slash"; setState(f, "attack", 41);
    expect(f.blocked).toBe(false);
    let hit = false;
    for (let i = 0; i < 25; i++) { step(w, 0); if (w.events.some((e) => e.t === "hit" && e.target === "player")) hit = true; }
    expect(hit).toBe(true);
    expect(f.blocked).toBe(false);
  });
});

describe("critic pass 2 fixes", () => {
  it("a hit during heavy recovery always shows a hurt reaction (armour covers late windup only)", () => {
    for (const id of ["overhead", "thrust"] as const) {
      const w = createWorld(1), f = w.foes[0]!; w.player.x = 200; f.x = 224; f.facing = -1; f.brain.cooldown = 9999;
      f.attack = id; setState(f, "attack", 200); f.stateT = DA[id].startup + DA[id].active + 2;
      w.player.x = f.x - 22; w.player.invuln = 999;
      let hurt = false;
      step(w, A.light);
      for (let i = 0; i < 12; i++) { step(w, 0); if (f.state === "hurt") hurt = true; }
      expect(hurt, id).toBe(true);
    }
  });
  it("after the punish the guard is up at least 8 frames before a third light could land", () => {
    const w = createWorld(1), f = w.foes[0]!; w.player.x = 200; f.x = 224; setState(f, "parried", 24); f.brain.cooldown = 9999;
    let hits = 0, guardAt = -1, hitAt = -1;
    for (let i = 0; i < 80 && guardAt < 0; i++) {
      step(w, [0, 13].includes(i) ? A.light : 0);
      const n = w.events.filter((e) => e.t === "hit" && e.target === "duelist").length;
      hits += n; if (n && hits === 2) hitAt = i;
      if (f.state === "guard") guardAt = i;
    }
    expect(hits).toBe(2);
    // earliest light3 contact after the 2nd hit: rest of light2's active + cancel point + light3 startup + hitstop
    const earliest = (PA.light2.active - 1) + 4 + PA.light3.startup + PA.light2.hitstop;
    expect(earliest - (guardAt - hitAt)).toBeGreaterThanOrEqual(8);
  });
});

describe("critic pass 1 fixes", () => {
  it("attacker and target freeze for the same number of frames", () => {
    const w = createWorld(1); w.player.x = 200; w.foes[0]!.x = 222; w.foes[0]!.brain.passive = true;
    step(w, A.light);
    let pf = 0, ff = 0;
    for (let i = 0; i < 30; i++) { step(w, 0); if (w.player.freeze > 0) pf++; if (w.foes[0]!.freeze > 0) ff++; }
    expect(pf).toBeGreaterThan(0);
    expect(pf).toBe(ff);
  });
  it("a parried duellist takes at most punishHits hits before his guard returns", () => {
    const w = createWorld(1), f = w.foes[0]!; w.player.x = 200; f.x = 224;
    setState(f, "parried", 24);
    f.brain.cooldown = 9999;
    let hits = 0;
    for (let i = 0; i < 90; i++) { step(w, i % 13 === 0 ? A.light : 0); hits += w.events.filter((e) => e.t === "hit" && e.target === "duelist").length; }
    expect(hits).toBe(DUELIST_AI.punishHits);
  });
});
