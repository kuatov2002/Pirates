import { describe, it, expect } from "vitest";
import { createWorld, step, type World } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { ENEMIES } from "../src/data/enemies.ts";
import { POSTURE, HEART } from "../src/data/combat.ts";
import { TROPHIES } from "../src/data/trophies.ts";
import { PLAYER_ATTACKS, attackLength } from "../src/data/attacks.ts";

function eliteDuel(type: string, gap = 28) {
  const w = createWorld(7, `${type}*`), f = w.foes[0]!;
  f.brain.cooldown = 1e9; w.player.x = 200; f.x = 200 + gap; f.facing = -1;
  step(w, 0);
  return { w, f };
}
const breakAndFinish = (w: World) => {
  const f = w.foes[0]!;
  f.posture = POSTURE.enemyMax - 1; f.brain.cooldown = 1e9;
  for (let i = 0; i < 60 && f.state !== "stagger"; i++) step(w, i % 30 === 0 ? A.heavy : 0);
  for (let i = 0; i < 90 && f.state !== "dead"; i++) step(w, i % 6 === 0 ? A.light : 0); // press until the recovery lets the finisher out
};

describe("trophy techniques (g4.trophy-read, g4.trophy-steal)", () => {
  it("an elite is marked; a perfect parry of his signature reads him, and nothing else does", () => {
    const { w, f } = eliteDuel("merchant-guard", 30);
    expect(f.elite).toBe(true);
    const st = ENEMIES["merchant-guard"]!.attacks.cleave!.startup;
    startFoeAttack(w, f, "cleave");
    let read = false;
    for (let i = 1; i <= st + 20 && !read; i++) { step(w, i === st - 6 ? A.parry : 0); read = w.events.some((e) => e.t === "read"); }
    expect(read).toBe(true);
    expect(f.brain.read).toBe(true);
    // a plain foe of the same type is never read
    const v = createWorld(7, "merchant-guard");
    expect(v.foes[0]!.elite).toBe(false);
  });

  it("an unparryable signature is read by coming through it whole: the duellist's thrust, jumped", () => {
    const { w, f } = eliteDuel("duelist", 40);
    const st = ENEMIES.duelist!.attacks.thrust!.startup;
    startFoeAttack(w, f, "thrust");
    const d = ENEMIES.duelist!.attacks.thrust!;
    for (let i = 1; i <= d.startup + d.active + d.recovery + 1; i++) step(w, i >= st - 12 && i < st + 2 ? A.jump : 0); // a full jump over the point, through to the thrust's end
    expect(w.player.hp).toBe(4 * HEART);
    expect(f.brain.read).toBe(true);
  });

  it("finishing a read elite takes his signature into a free slot; a third is held until a throw chooses its slot", () => {
    const { w, f } = eliteDuel("duelist", 22);
    f.brain.read = true; f.brain.readT = "thrust";
    breakAndFinish(w);
    expect(w.build.trophies).toEqual(["thrust"]);
    expect(w.events.some((e) => e.t === "trophy") || w.build.trophies.length === 1).toBe(true);
    const v = eliteDuel("monk-bell", 22);
    v.w.build.trophies = ["whirl", "thrust"];
    v.f.brain.read = true; v.f.brain.readT = "toll";
    breakAndFinish(v.w);
    expect(v.w.build.trophies).toEqual(["whirl", "thrust"]); // nothing pushed out unasked
    expect(v.w.build.offer).toBe("toll");
    for (let i = 0; i < 200 && v.w.player.state !== "move"; i++) step(v.w, 0);
    v.w.build.charged = [false, false];
    // a quick chord throws the trophy already in the slot; the offer waits
    step(v.w, A.down); step(v.w, A.down | A.heavy);
    expect(v.w.player.attack).toBe("heavy"); // that slot's trophy is spent: a plain heavy
    expect(v.w.build.offer).toBe("toll");
    for (let i = 0; i < 200 && v.w.player.state !== "move"; i++) step(v.w, 0);
    // down held a moment, then heavy: the offer goes into the down slot, charged, and goes off
    for (let i = 0; i < 14; i++) step(v.w, A.down);
    for (let i = 0; i < 8 && v.w.player.state !== "attack"; i++) step(v.w, i === 0 ? A.heavy | A.down : A.down);
    expect(v.w.build.trophies).toEqual(["whirl", "toll"]);
    expect(v.w.build.offer).toBeNull();
    expect(v.w.player.attack).toBe(TROPHIES.toll.attack);
  });

  it("at the foot of the shrouds, heavy+up throws the trophy; up held alone still climbs", () => {
    const w = createWorld(1, "duelist"), p = w.player;
    for (const o of w.foes) { o.brain.passive = true; o.x = 420; }
    p.x = 156; w.build.trophies = ["cleave"];
    step(w, 0);
    step(w, A.up); step(w, A.up); step(w, A.up | A.heavy); // the chord, up a little ahead of heavy
    expect(p.attack).toBe(TROPHIES.cleave.attack);
    const v = createWorld(1, "duelist");
    for (const o of v.foes) { o.brain.passive = true; o.x = 420; }
    v.player.x = 156; v.build.trophies = ["cleave"];
    step(v, 0);
    for (let i = 0; i < 12; i++) step(v, A.up);
    expect(v.player.state).toBe("climb");
  });

  it("an unparryable is not read from out of its reach or by walking away from it", () => {
    const d = ENEMIES.duelist!.attacks.thrust!;
    for (const [gap, hold] of [[120, 0], [40, A.left]] as const) {
      const { w, f } = eliteDuel("duelist", gap);
      startFoeAttack(w, f, "thrust");
      for (let i = 0; i <= d.startup + d.active + d.recovery + 1; i++) step(w, hold);
      expect(w.player.hp).toBe(4 * HEART);
      expect(f.brain.read).toBe(false);
    }
  });

  it("heavy pressed a frame or two before up is still the up trophy", () => {
    const { w } = eliteDuel("duelist", 80);
    w.build.trophies = ["cleave"];
    step(w, A.heavy); step(w, A.heavy | A.up);
    expect(w.player.attack).toBe(TROPHIES.cleave.attack);
    expect(w.build.charged[0]).toBe(false);
  });

  it("a chord tapped during recovery fires the trophy when the hero is free, though up is let go by then", () => {
    const { w } = eliteDuel("duelist", 80);
    w.build.trophies = ["cleave"];
    step(w, A.heavy); // a plain heavy, then the chord tapped for one frame in its recovery
    for (let i = 0; i < 80 && w.player.stateT < attackLength(PLAYER_ATTACKS.heavy) - 4; i++) step(w, 0);
    step(w, A.heavy | A.up);
    for (let i = 0; i < 12 && w.player.attack === "heavy"; i++) step(w, 0);
    expect(w.player.attack).toBe(TROPHIES.cleave.attack);
    expect(w.build.charged[0]).toBe(false);
  });

  it("the toll is read by jumping its wave where it reaches the hero, even far out at the end of its run", () => {
    const { w, f } = eliteDuel("monk-bell", 130);
    const d = ENEMIES["monk-bell"]!.attacks.toll!, arrive = d.startup + Math.floor((130 - 8) / d.waves!.speed);
    startFoeAttack(w, f, "toll");
    for (let i = 1; i <= d.startup + d.waves!.life + 4; i++) step(w, i >= arrive - 8 && i < arrive - 6 ? A.jump : 0);
    expect(w.player.hp).toBe(4 * HEART);
    expect(f.brain.read).toBe(true);
  });

  it("up held a moment and let go on the very frame heavy is pressed is still the chord", () => {
    const { w } = eliteDuel("duelist", 80);
    w.build.trophies = ["cleave"];
    step(w, A.up); step(w, A.up); step(w, A.up); step(w, A.heavy);
    for (let i = 0; i < 4 && w.player.state !== "attack"; i++) step(w, 0);
    expect(w.player.attack).toBe(TROPHIES.cleave.attack);
  });

  it("an unread elite, finished, gives nothing", () => {
    const { w } = eliteDuel("duelist", 22);
    breakAndFinish(w);
    expect(w.build.trophies).toEqual([]);
  });

  it("heavy with up uses the first trophy, heavy with down the second; plain heavy stays the heavy", () => {
    const { w } = eliteDuel("duelist", 80);
    w.build.trophies = ["cleave", "thrust"];
    step(w, A.heavy | A.up); expect(w.player.attack).toBe(TROPHIES.cleave.attack);
    for (let i = 0; i < 80; i++) step(w, 0);
    step(w, A.heavy | A.down); expect(w.player.attack).toBe(TROPHIES.thrust.attack);
    for (let i = 0; i < 80; i++) step(w, 0);
    step(w, A.heavy); expect(w.player.attack).toBe("heavy");
  });

  it("the hero's toll sends waves that strike foes on the deck; his gust throws a foe at a low rail over it", () => {
    const { w, f } = eliteDuel("deckhand", 70);
    f.brain.passive = true;
    w.build.trophies = ["toll"];
    const hp = f.hp;
    for (let i = 0; i < 80; i++) step(w, i === 0 ? A.heavy | A.up : 0);
    expect(f.hp).toBeLessThan(hp);
    const v = eliteDuel("deckhand", 40);
    v.f.brain.passive = true; v.w.player.x = 380; v.f.x = 430; v.w.player.facing = 1;
    v.w.build.trophies = ["gust"];
    let over = false;
    for (let i = 0; i < 90 && !over; i++) { step(v.w, i === 0 ? A.heavy | A.up : 0); over = v.w.events.some((e) => e.t === "overboard" && e.kind === "foe"); }
    expect(over).toBe(true);
  });
});
