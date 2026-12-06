// g7.boss3 (D102): the Strait flagship in three phases (the battery, the loose gun, the commodore) and the
// commodore's two blows worth taking (the steel stance, the lightning rod), as he uses them and as the hero does.
import { describe, it, expect } from "vitest";
import { straitFlagship, startRun, boardingWorld } from "../src/ui/runflow.ts";
import { createWorld, step, type World } from "../src/sim/world.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { A } from "../src/sim/actions.ts";
import { BATTERY, STORM, BELFRY, STANCE, HEART } from "../src/data/combat.ts";
import { ignite } from "../src/sim/props.ts";
import { stepStorm } from "../src/sim/storm.ts";

const kill = (w: World, type: string) => { for (const f of w.foes) if (f.type === type) { f.hp = 0; f.state = "dead"; } };
function run(w: World, n: number, held = 0) { const ev: { t: string }[] = []; for (let i = 0; i < n; i++) { step(w, held); ev.push(...(w.events as { t: string }[])); } return ev; }

describe("the battery (phase 1)", () => {
  it("fires on its beat, low and high by turns, swinging round first to a hero behind its muzzle", () => {
    const w = straitFlagship(3), g = w.gun!, p = w.player; p.invuln = 1e6; w.storm = null; w.yards = []; w.cargo = []; // (no stray strike by the gun, and no yard over the crew for the high shot to bring down on them)
    for (const f of w.foes) if (f.type === "chainshot-gunner") f.brain.cooldown = 1e9; // (only the beat fires it)
    p.x = g.x + g.facing * 120; p.y = g.y; p.onGround = true;
    const lays: boolean[] = []; let fired = 0;
    for (let i = 0; i < BATTERY.firstShot + 3 * BATTERY.beat; i++) {
      step(w, 0); p.x = g.x + g.facing * 120;
      for (const e of w.events) { if (e.t === "gunLay") lays.push(e.high); if (e.t === "cannon") fired++; }
    }
    expect(lays.slice(0, 3)).toEqual([false, true, false]); // low, high, low
    expect(fired).toBeGreaterThanOrEqual(3);
    // laid, it fires though the man who laid it is struck down meanwhile
    const w3 = straitFlagship(3); w3.player.invuln = 1e6; for (const f of w3.foes) if (f.type === "chainshot-gunner") f.brain.cooldown = 1e9;
    w3.player.x = w3.gun!.x + w3.gun!.facing * 120; w3.player.y = w3.gun!.y;
    let laid = false, shot = false;
    for (let i = 0; i < BATTERY.firstShot + 60; i++) { step(w3, 0); w3.player.x = w3.gun!.x + w3.gun!.facing * 120; if (w3.battery!.lay && !laid) { laid = true; const by = w3.foes.find((f) => f.id === w3.battery!.lay!.by)!; by.state = "hurt"; by.stateT = 0; by.stateLen = 30; } shot ||= w3.events.some((e) => e.t === "cannon"); }
    expect(laid && shot).toBe(true);
    // behind the muzzle: the gun comes round before it fires
    const w2 = straitFlagship(3), g2 = w2.gun!, p2 = w2.player; p2.invuln = 1e6; const f0 = g2.facing;
    for (const f of w2.foes) if (f.type === "chainshot-gunner") f.brain.cooldown = 1e9;
    const turns = run(w2, 1).length >= 0 ? (() => { let n = 0; for (let i = 0; i < BATTERY.firstShot + 40; i++) { p2.x = g2.x - f0 * 120; p2.y = g2.y; step(w2, 0); n += w2.events.filter((e) => e.t === "gunTurn").length; } return n; })() : 0;
    expect(turns).toBeGreaterThan(0);
    expect(g2.facing).toBe(-f0);
  });
  it("its gunners stay at the gun while the expert bot fights them", async () => {
    const { createBot, botInput } = await import("../src/sim/bot.ts");
    let at = 0, n = 0;
    for (let seed = 1; seed <= 10; seed++) {
      const w = straitFlagship(seed), b = createBot("expert", seed);
      for (let t = 0; t < 6000 && w.battery!.phase === 1 && w.phase === "fight"; t++) {
        step(w, botInput(b, w)); w.player.hp = 4 * HEART;
        for (const id of w.battery!.gunners) { const f = w.foes.find((o) => o.id === id)!; if (f.state === "dead") continue; n++; if (Math.abs(f.x - f.brain.holdX) <= BELFRY.ropeReach + 0.5) at++; }
      }
    }
    expect(at / n).toBeGreaterThan(0.9);
  }, 120000);
});

describe("the loose gun (phase 2)", () => {
  it("both gunners down: the breeching parts, the gun is loose and two iron marines climb up through her hatches", () => {
    const w = straitFlagship(3); w.player.invuln = 1e6; kill(w, "chainshot-gunner");
    const ev = run(w, 2);
    expect(ev.some((e) => e.t === "ropeCut")).toBe(true);
    expect(w.gun!.loose).toBe(true);
    const m = w.foes.filter((f) => f.type === "iron-marine");
    expect(m.length).toBe(BATTERY.marines);
    for (const f of m) expect(f.state).toBe("rise");
  });
  it("rolls downhill with her heel, rebounds off what stops it, crushes a man on its planks and goes under a jumping one", () => {
    const w = straitFlagship(3), g = w.gun!, p = w.player; kill(w, "chainshot-gunner"); run(w, 2);
    for (const f of w.foes) f.brain.passive = true;
    w.storm = null; w.heel.target = STORM.swell; w.heel.angle = STORM.swell; // (held over one way)
    const x0 = g.x; run(w, 40);
    expect(g.x).toBeGreaterThan(x0);
    expect(g.vx!).toBeGreaterThan(0.5);
    // a hero standing in its way is crushed; one jumping as it passes is not
    for (const jump of [false, true]) {
      const w2 = straitFlagship(3), g2 = w2.gun!, p2 = w2.player; kill(w2, "chainshot-gunner"); run(w2, 2);
      for (const f of w2.foes) f.brain.passive = true;
      w2.storm = null; w2.heel.target = STORM.swell; w2.heel.angle = STORM.swell; g2.vx = BATTERY.rollTop;
      p2.x = g2.x + 40; p2.y = g2.y; p2.onGround = true; const hp = p2.hp;
      for (let i = 0; i < 40; i++) { const near = p2.x - g2.x < 30; step(w2, jump && (near || !p2.onGround) && i < 30 ? A.jump : 0); if (!jump) p2.x = Math.max(p2.x, g2.x + 2); }
      if (jump) expect(p2.hp).toBe(hp); else expect(p2.hp).toBe(hp - BATTERY.crushHero * HEART);
    }
    expect(p.hp).toBeGreaterThan(0 * HEART);
  });
  it("crushes the marines it meets too (turn the deck against them)", () => {
    const w = straitFlagship(3), g = w.gun!; kill(w, "chainshot-gunner"); run(w, 30);
    const m = w.foes.find((f) => f.type === "iron-marine")!; m.brain.passive = true; m.state = "move";
    w.storm = null; w.heel.angle = STORM.swell; w.heel.target = STORM.swell; g.vx = BATTERY.rollTop; m.x = g.x + 30; m.y = g.y; m.onGround = true;
    const hp = m.hp; for (let i = 0; i < 30; i++) { step(w, 0); m.x = Math.max(m.x, g.x + 2); }
    expect(m.hp).toBeLessThanOrEqual(hp - BATTERY.crushFoe);
  });
});

describe("the commodore (phase 3)", () => {
  it("cannot be wounded aloof; with his crew down he draws, the rod first, and the gun goes over the side", () => {
    const w = straitFlagship(3), c = w.foes.find((f) => f.type === "commodore")!, p = w.player;
    p.x = c.x - 22; p.y = c.y; p.onGround = true; p.facing = 1;
    run(w, 30, A.light); expect(c.hp).toBe(160);
    kill(w, "chainshot-gunner"); run(w, 30); kill(w, "iron-marine");
    p.x = c.x - 60; p.invuln = 1e6;
    const blows: string[] = []; let over = false;
    for (let i = 0; i < 900 && blows.length < 1; i++) { step(w, 0); p.invuln = 1e6; if (c.state === "attack" && c.stateT === 1) blows.push(c.attack); over ||= !!w.gun!.over; }
    for (let i = 0; i < 600 && !over; i++) { step(w, 0); over = !!w.gun!.over; }
    expect(w.battery!.phase).toBe(3);
    expect(blows[0]).toBe("rod");
    expect(over).toBe(true);
  });
  it("the steel stance turns a blow struck into it and answers with the riposte; parried perfectly, it reads the stance", () => {
    const w = createWorld(3, "commodore*"), p = w.player, f = w.foes[0]!;
    step(w, 0); p.x = 200; f.x = 226; f.facing = -1; p.facing = 1; f.brain.cooldown = 1e9;
    startFoeAttack(w, f, "stance");
    const hp = f.hp; let riposteAt = -1;
    for (let i = 0; i < 120; i++) {
      const press = i === 22 ? A.light : riposteAt >= 0 && i - riposteAt >= 27 && i - riposteAt < 30 ? A.parry : 0;
      step(w, press);
      if (f.state === "attack" && f.attack === "riposte" && f.stateT === 1) riposteAt = i;
    }
    expect(f.hp).toBe(hp); // turned, not wounded
    expect(riposteAt).toBeGreaterThan(0);
    expect(f.brain.readT).toBe("stance");
  });
  it("the lightning rod: the strike comes into the raised blade, then the arc runs both ways; jumped, it reads the rod", () => {
    for (const jump of [false, true]) {
      const w = createWorld(3, "commodore*"), p = w.player, f = w.foes[0]!;
      step(w, 0); p.x = 200; f.x = 250; f.facing = -1; f.brain.cooldown = 1e9;
      startFoeAttack(w, f, "rod");
      const hp = p.hp; let bolt = -1, arcs = 0;
      for (let i = 0; i < 90; i++) {
        const q = w.bullets.find((o) => o.kind === "wave" && o.arc && o.vx < 0), near = q && q.x - p.x < 24;
        step(w, jump && (near || !p.onGround) && i < 70 ? A.jump : 0);
        if (bolt < 0 && w.events.some((e) => e.t === "lightning")) bolt = i;
        arcs = Math.max(arcs, w.bullets.filter((o) => o.arc).length);
      }
      expect(bolt).toBeGreaterThan(0);
      expect(arcs).toBe(2);
      if (jump) { expect(p.hp).toBe(hp); expect(f.brain.readT).toBe("rod"); } else expect(p.hp).toBeLessThan(hp);
    }
  });
  it("a voyage's third flagship is the Strait flagship", () => {
    const fl = startRun(3); fl.run.sea = 2;
    const node = fl.run.seas[2]!.nodes.find((n) => n.kind === "flagship")!, w = boardingWorld(fl, node);
    expect(w.battery).toBeDefined();
    expect(w.foes.some((f) => f.type === "commodore" && f.elite)).toBe(true);
    expect(w.storm).toBeDefined();
  });
});

describe("the stance's windows and the storm's manners", () => {
  it("a blow while the guard is still coming up lands; from the moment it is up, a blow is turned", () => {
    for (const at of [0, STANCE.up + 1, 40]) {
      const w = createWorld(3, "commodore*"), p = w.player, f = w.foes[0]!;
      step(w, 0); p.x = 200; f.x = 222; f.facing = -1; p.facing = 1; f.brain.cooldown = 1e9; p.state = "move";
      startFoeAttack(w, f, "stance"); f.vx = 0;
      for (let i = 0; i < at - 1; i++) { step(w, 0); f.x = 222; }
      const hp = f.hp, ev: string[] = [];
      for (let i = 0; i < 12; i++) { step(w, i === 0 ? A.light : 0); f.x = Math.min(f.x, 222); ev.push(...w.events.map((e) => e.t)); }
      // (the light is 5-7 frames of windup: it meets him `at` + its startup into his stance)
      if (at + 6 < STANCE.up) { expect(f.hp, `at ${at}`).toBeLessThan(hp); expect(ev).not.toContain("block"); } // (caught before the guard is up: a plain wound, no ring)
      else { expect(f.hp, `at ${at}`).toBe(hp); expect(ev).toContain("block"); }
    }
  });
  it("powder under the water of a flooded hold only fizzles when lit, and the storm never lights powder below decks", () => {
    const w = straitFlagship(7);
    const hold = w.floods[0]!, low = w.barrels.find((b) => b.y > hold.top)!;
    hold.level = low.y - 20; hold.rate = 0;
    ignite(low, 1); const ev = run(w, 3);
    expect(ev.some((e) => e.t === "fizzle")).toBe(true);
    expect(low.alive).toBe(true);
    // the storm's strikes, a long while of them: no barrel below her open planks is ever lit
    const w2 = straitFlagship(7); for (const f of w2.foes) f.brain.passive = true; w2.player.invuln = 1e9;
    const below = w2.barrels.filter((b) => b.y > 200.5);
    for (let i = 0; i < 6000; i++) { stepStorm(w2); for (const b of below) expect(b.fuse).toBe(0); }
  });
  it("the storm stops when she is taken (no yard comes down on the hero after the win)", () => {
    const w = straitFlagship(7); w.phase = "won" as never; const t = w.storm!.t;
    for (let i = 0; i < 100; i++) stepStorm(w);
    expect(w.storm!.t).toBe(t);
  });
  it("the marines come up inside a hatch and step out onto the planks beside it", () => {
    const w = straitFlagship(3); w.player.invuln = 1e6; kill(w, "chainshot-gunner"); run(w, 2);
    const hs = w.level.ship!.hatches;
    for (const m of w.foes.filter((f) => f.type === "iron-marine")) expect(hs.some((h) => m.x > h.x0 && m.x < h.x1)).toBe(true);
    run(w, BATTERY.climb + 16); // (the second climbs a moment after the first)
    for (const m of w.foes.filter((f) => f.type === "iron-marine")) expect(hs.some((h) => m.x > h.x0 && m.x < h.x1)).toBe(false);
  });
});

describe("the commodore's blows, taken", () => {
  it("«Стальная стойка»: a foe's blow into the hero's held stance is turned and answered with a cut", () => {
    const w = createWorld(3, "duelist"), p = w.player, f = w.foes[0]!;
    step(w, 0); p.x = 200; f.x = 226; f.facing = -1; p.facing = 1; f.brain.cooldown = 1e9;
    w.build.trophies = ["stance"]; w.build.charged = [true];
    for (let i = 0; i < 3; i++) step(w, A.heavy | A.up);
    startFoeAttack(w, f, "slash");
    const hp = p.hp, fhp = f.hp, ev = run(w, 40);
    expect(p.hp).toBe(hp);
    expect(ev.some((e) => e.t === "parry")).toBe(true);
    expect(f.hp).toBeLessThan(fhp);
  });
  it("«Громоотвод»: the storm called down on the nearest man before him: struck and reeling", () => {
    const w = createWorld(3, "duelist"), p = w.player, f = w.foes[0]!;
    step(w, 0); p.x = 200; f.x = 300; p.facing = 1; f.brain.cooldown = 1e9; f.brain.passive = true;
    w.build.trophies = ["rod"]; w.build.charged = [true];
    const fhp = f.hp;
    for (let i = 0; i < 3; i++) step(w, A.heavy | A.up);
    const ev2 = run(w, 40);
    expect(ev2.some((e) => e.t === "lightning")).toBe(true);
    expect(f.state === "parried" || f.state === "stagger" || f.state === "hurt").toBe(true);
    expect(f.hp).toBeLessThan(fhp);
  });
});
