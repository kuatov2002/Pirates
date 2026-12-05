import { describe, it, expect } from "vitest";
import { createWorld, step, type World } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { setState } from "../src/sim/body.ts";
import { ENEMIES } from "../src/data/enemies.ts";
import type { SimEvent } from "../src/sim/types.ts";

function force(w: World, id: string) {
  const f = w.foes[0]!;
  f.facing = w.player.x >= f.x ? 1 : -1;
  startFoeAttack(w, f, id);
}
function setup(type: string, gap: number) {
  const w = createWorld(5, type); w.player.x = 200; w.foes[0]!.x = 200 + gap; w.foes[0]!.brain.cooldown = 1e9;
  return w;
}

describe("every enemy type", () => {
  for (const T of Object.values(ENEMIES)) {
    it(`${T.id}: uses every attack against a skilled bot within two minutes`, async () => {
      const { createBot, botInput } = await import("../src/sim/bot.ts");
      const seen = new Set<string>();
      for (let s = 1; s <= 8 && seen.size < Object.keys(T.attacks).length; s++) {
        const w = createWorld(s, T.id), b = createBot("skilled", s);
        for (let i = 0; i < 1800; i++) { step(w, botInput(b, w)); for (const e of w.events) if (e.t === "telegraph") seen.add(e.attack); }
      }
      // every regular attack shows up; situational ones (cutting a sling) may too
      for (const k of Object.keys(T.attacks).filter((k) => !T.attacks[k]!.cutsRope)) expect(seen.has(k), k).toBe(true);
    });
    it(`${T.id}: telegraphs meet CLAUDE.md minimums and every attack has AI weight`, () => {
      for (const [id, d] of Object.entries(T.attacks)) {
        expect(d.startup, id).toBeGreaterThanOrEqual(d.heavy || !d.parryable ? 30 : 18);
        if (!d.cutsRope) expect(T.ai.weights[id], id).toBeDefined();
      }
    });
  }
});

describe("deckhand", () => {
  it("the poke reaches past cutlass range and can be perfectly parried", () => {
    const w = setup("deckhand", 44), log: SimEvent[] = [];
    force(w, "poke");
    for (let i = 1; i <= 40; i++) { step(w, i >= 16 && i <= 20 ? A.parry : 0); log.push(...w.events); }
    expect(log.some((e) => e.t === "parry")).toBe(true);
  });
  it("the sweep cannot be parried but can be jumped", () => {
    const parried = setup("deckhand", 36), log: SimEvent[] = [];
    force(parried, "sweep");
    for (let i = 1; i <= 45; i++) { step(parried, i >= 24 ? A.parry : 0); log.push(...parried.events); }
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const jumped = setup("deckhand", 36), log2: SimEvent[] = [];
    force(jumped, "sweep");
    for (let i = 1; i <= 45; i++) { step(jumped, i >= 22 && i <= 34 ? A.jump : 0); log2.push(...jumped.events); }
    expect(log2.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
  });
  it("keeps the poke at hook length", () => {
    expect(ENEMIES.deckhand!.ai.idealDist[0]).toBeGreaterThan(30);
  });

});

describe("musketeer", () => {
  it("shoots the hero at chest height; a jump at the right time clears the ball", () => {
    const hit = setup("musketeer", 130), log: SimEvent[] = [];
    hit.barrels = [];
    force(hit, "shot");
    for (let i = 0; i < 70; i++) { step(hit, 0); log.push(...hit.events); }
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const jump = setup("musketeer", 130), log2: SimEvent[] = [];
    jump.barrels = [];
    force(jump, "shot");
    for (let i = 1; i <= 70; i++) { step(jump, i >= 30 && i <= 44 ? A.jump : 0); log2.push(...jump.events); }
    expect(log2.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
  });
  it("aims at a powder barrel beside the hero, and the blast hurts the hero", async () => {
    const { startFoeAttack } = await import("../src/sim/foe.ts");
    const w = createWorld(4, "musketeer"), log: SimEvent[] = [];
    w.player.x = 102; w.foes[0]!.x = 260; w.foes[0]!.brain.cooldown = 1e9;
    let explodedNearHero = false;
    for (let tries = 0; tries < 5 && !explodedNearHero; tries++) {
      startFoeAttack(w, w.foes[0]!, "shot");
      for (let i = 0; i < 80; i++) { step(w, 0); log.push(...w.events); }
      explodedNearHero = log.some((e) => e.t === "explosion" && Math.abs(e.x - 110) < 2);
    }
    expect(explodedNearHero).toBe(true);
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
  });
});

describe("cook", () => {
  it("the kettle lands where the hero stood: standing still is a hit, walking away is a miss", () => {
    const stay = setup("cook", 100), log: SimEvent[] = [];
    force(stay, "kettle");
    for (let i = 0; i < 90; i++) { step(stay, 0); log.push(...stay.events); }
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const walk = setup("cook", 100), log2: SimEvent[] = [];
    force(walk, "kettle");
    for (let i = 0; i < 90; i++) { step(walk, i > 30 ? A.left : 0); log2.push(...walk.events); }
    expect(log2.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
    expect(log2.some((e) => e.t === "splash")).toBe(true);
  });
});

describe("grenadier", () => {
  const throwAt = (gap: number, dud = false) => {
    const w = setup("grenadier", gap);
    w.barrels = [];
    force(w, "grenade");
    w.bullets.forEach((b) => { b.dud = dud; });
    return w;
  };
  it("a grenade lands at the hero's feet and blows after its fuse; walking clear avoids it", () => {
    const stay = throwAt(90), log: SimEvent[] = [];
    for (let i = 0; i < 150; i++) { step(stay, 0); for (const b of stay.bullets) b.dud = false; log.push(...stay.events); }
    expect(log.some((e) => e.t === "explosion")).toBe(true);
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const leave = throwAt(90), log2: SimEvent[] = [];
    for (let i = 0; i < 150; i++) { step(leave, i > 40 ? A.left : 0); for (const b of leave.bullets) b.dud = false; log2.push(...leave.events); }
    expect(log2.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
  });
  it("wet powder: a dud fizzles without a blast", () => {
    const w = throwAt(90), log: SimEvent[] = [];
    for (let i = 0; i < 150; i++) { step(w, 0); for (const b of w.bullets) b.dud = true; log.push(...w.events); }
    expect(log.some((e) => e.t === "fizzle")).toBe(true);
    expect(log.some((e) => e.t === "explosion")).toBe(false);
  });
  it("a blade batting the grenade sends it back to blow on the grenadier", () => {
    const w = throwAt(90), log: SimEvent[] = [];
    let batted = false;
    for (let i = 0; i < 200; i++) {
      const g = w.bullets.find((b) => b.kind === "grenade");
      const onDeck = g && g.vy === 0 && g.owner !== w.player.id;
      step(w, onDeck && !batted ? A.light : 0);
      if (onDeck) batted = true;
      for (const b of w.bullets) b.dud = false;
      log.push(...w.events);
    }
    expect(log.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
  });
});

describe("rigging", () => {
  it("a deckhand cuts the sling over the hero; the shadow warns, the crate crushes whoever stays", async () => {
    const { ARENA } = await import("../src/data/arena.ts");
    const { CARGO } = await import("../src/data/combat.ts");
    const c = ARENA.cargo[0]!;
    const run = (leave: boolean) => {
      const w = createWorld(2, "deckhand"); w.player.x = c.x; w.foes[0]!.x = c.x + 40; w.foes[0]!.brain.cooldown = 0; w.foes[0]!.facing = -1;
      const log: SimEvent[] = []; let cutAt = -1;
      for (let i = 0; i < 120; i++) {
        step(w, leave && cutAt >= 0 && i > cutAt + 4 ? A.left : 0);
        log.push(...w.events);
        if (cutAt < 0 && w.events.some((e) => e.t === "ropeCut")) cutAt = i;
      }
      return { log, cutAt };
    };
    const stay = run(false);
    expect(stay.cutAt).toBeGreaterThan(0);
    expect(stay.log.some((e) => e.t === "cargoLand")).toBe(true);
    expect(stay.log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const flee = run(true);
    expect(flee.log.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
    expect(CARGO.warn).toBeGreaterThanOrEqual(18); // the shadow is a telegraph like any other
  });
  it("the hero can cut a sling to drop the crate on a foe", async () => {
    const { ARENA } = await import("../src/data/arena.ts");
    const c = ARENA.cargo[0]!;
    const w = createWorld(2, "duelist"); w.foes[0]!.x = c.x; w.foes[0]!.brain.passive = true; w.player.x = c.x - 20; w.player.facing = 1;
    const log: SimEvent[] = [];
    for (let i = 0; i < 100; i++) { step(w, (i < 20 ? A.jump : 0) | (i === 6 ? A.light : 0)); log.push(...w.events); }
    expect(log.some((e) => e.t === "ropeCut")).toBe(true);
    expect(log.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
  });
});

describe("overboard", () => {
  it("a heavy blow on a helpless foe at the ship's end throws him over and he drowns", () => {
    const w = createWorld(1, "deckhand"), f = w.foes[0]!;
    w.barrels = []; w.cargo = [];
    f.x = 454; f.brain.passive = true; f.facing = -1; w.player.x = 432; w.player.facing = 1;
    const log: SimEvent[] = [];
    step(w, A.heavy);
    for (let i = 0; i < 120; i++) { step(w, 0); log.push(...w.events); }
    expect(log.some((e) => e.t === "overboard" && e.kind === "foe")).toBe(true);
    expect(log.some((e) => e.t === "seaSplash")).toBe(true);
    expect(f.state).toBe("dead");
  });
  it("the hero thrown over climbs back aboard two diamonds lighter", () => {
    const w = createWorld(1, "merchant-guard"), f = w.foes[0]!;
    w.barrels = []; w.cargo = [];
    w.player.x = 34; f.x = 70; f.facing = -1; f.brain.cooldown = 1e9;
    f.attack = "cleave"; setState(f, "attack", 61);
    const log: SimEvent[] = [];
    for (let i = 0; i < 120; i++) { step(w, 0); log.push(...w.events); }
    expect(log.some((e) => e.t === "overboard" && e.kind === "player")).toBe(true);
    expect(w.player.hp).toBe(4 - 2 - 2); // the cleave's damage, then the sea's
    expect(w.player.over).toBe(false);
  });
});

describe("group combat", () => {
  it("one blade and one shot at a time: never more than one melee attacker", async () => {
    const { createBot, botInput } = await import("../src/sim/bot.ts");
    let maxAt = 0, attacks = 0;
    for (let s = 1; s <= 3; s++) {
      const w = createWorld(s, "deckhand,duelist,cook,merchant-guard,grenadier"), b = createBot("skilled", s);
      expect(w.foes.length).toBe(5);
      for (let i = 0; i < 3600 && w.phase !== "dead"; i++) {
        step(w, botInput(b, w));
        const { isRangedAttack } = await import("../src/data/enemies.ts");
        maxAt = Math.max(maxAt, w.foes.filter((f) => f.state === "attack" && !isRangedAttack(ENEMIES[f.type]!.attacks[f.attack]!)).length);
        attacks += w.events.filter((e) => e.t === "telegraph").length;
      }
    }
    expect(attacks).toBeGreaterThan(10);
    expect(maxAt).toBeLessThanOrEqual(1);
  });
});

describe("marine officer", () => {
  it("the feint turns into a delayed cut: a parry timed for the lunge is spent, a parry timed for the cut lands", () => {
    const run = (pressAt: number) => {
      const w = setup("marine-officer", 30), log: SimEvent[] = [];
      w.foes[0]!.brain.passive = false;
      force(w, "feint");
      for (let i = 1; i <= 60; i++) { step(w, i === pressAt ? A.parry : 0); log.push(...w.events); }
      return log;
    };
    // the lunge would land at 18; the feint becomes a cut at 12 whose blade lands 20 frames later (frame 32)
    expect(run(14).some((e) => e.t === "parry")).toBe(false);
    expect(run(27).some((e) => e.t === "parry")).toBe(true);
  });
});

describe("novice", () => {
  it("the whirl can hit more than once while he walks in", () => {
    const w = setup("novice-flail", 26), log: SimEvent[] = [];
    w.player.invuln = 0;
    force(w, "whirl");
    for (let i = 0; i < 90; i++) { step(w, 0); w.player.invuln = 0; log.push(...w.events); }
    expect(log.filter((e) => e.t === "hit" && e.target === "player").length).toBeGreaterThanOrEqual(2);
  });
});

describe("bell monk", () => {
  it("the toll sends a ground wave that stuns a hero on the deck and passes under a jumping one", () => {
    const stand = setup("monk-bell", 60), log: SimEvent[] = [];
    force(stand, "toll");
    for (let i = 0; i < 80; i++) { step(stand, 0); log.push(...stand.events); }
    expect(log.some((e) => e.t === "toll")).toBe(true);
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const jump = setup("monk-bell", 60), log2: SimEvent[] = [];
    force(jump, "toll");
    // the wave reaches the hero about (60-8)/3.2 = 16 frames after the toll at frame 34
    for (let i = 1; i <= 80; i++) { step(jump, i >= 42 && i <= 54 ? A.jump : 0); log2.push(...jump.events); }
    expect(log2.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
  });
});

describe("fog shade", () => {
  it("vanishes and reappears behind the hero, facing him; turning and parrying the backstab works", () => {
    const w = setup("fog-shade", 60), log: SimEvent[] = [];
    w.player.facing = 1;
    force(w, "vanish");
    let appearAt = -1;
    for (let i = 1; i <= 80; i++) {
      // after the reappearance: turn to face him, then parry as the knife comes
      const turn = appearAt > 0 && i < appearAt + 6 ? A.left : 0;
      const st = ENEMIES["fog-shade"]!.attacks.backstab!.startup; // parry as the knife comes, whatever its windup
      const parry = appearAt > 0 && i >= appearAt + st - 8 && i <= appearAt + st - 4 ? A.parry : 0;
      step(w, turn | parry);
      log.push(...w.events);
      if (appearAt < 0 && w.events.some((e) => e.t === "appear")) appearAt = i;
    }
    expect(appearAt).toBeGreaterThan(0);
    expect(w.foes[0]!.x).toBeLessThan(w.player.x + 2);
    expect(log.some((e) => e.t === "parry")).toBe(true);
  });
});

describe("storm witch", () => {
  it("the gust throws a hero standing at the rail into the sea", () => {
    const w = setup("storm-witch", 0);
    w.player.x = 40; w.foes[0]!.x = 120; w.barrels = []; w.cargo = [];
    const log: SimEvent[] = [];
    force(w, "gust");
    for (let i = 0; i < 120; i++) { step(w, 0); log.push(...w.events); }
    expect(log.some((e) => e.t === "gust")).toBe(true);
    expect(log.some((e) => e.t === "overboard" && e.kind === "player")).toBe(true);
  });
  it("a perfect parry sends the hex bolt back into her", () => {
    const w = setup("storm-witch", 90), log: SimEvent[] = [];
    w.barrels = [];
    force(w, "hex");
    let pressed = false;
    for (let i = 0; i < 160; i++) {
      const bolt = w.bullets.find((b) => b.kind === "bolt");
      const near = bolt && Math.abs(bolt.x - w.player.x) < 3.4 * 6 && !pressed;
      step(w, near ? A.parry : 0);
      if (near) pressed = true;
      log.push(...w.events);
    }
    expect(log.some((e) => e.t === "reflect")).toBe(true);
    expect(log.some((e) => e.t === "hit" && e.target === "foe")).toBe(true);
  });
});

describe("iron marine", () => {
  it("the shield stops light blows and pistol balls from the front; the hook tears it away", () => {
    const w = setup("iron-marine", 24), f = w.foes[0]!, log: SimEvent[] = [];
    f.facing = -1;
    step(w, A.light);
    for (let i = 0; i < 25; i++) { step(w, 0); log.push(...w.events); }
    expect(log.some((e) => e.t === "hit" && e.target === "foe")).toBe(false);
    expect(log.some((e) => e.t === "block" && e.target === "foe")).toBe(true);
    const w2 = setup("iron-marine", 100), log2: SimEvent[] = [];
    w2.foes[0]!.facing = -1; w2.barrels = [];
    step(w2, A.hook);
    for (let i = 0; i < 40; i++) { step(w2, 0); log2.push(...w2.events); }
    expect(log2.some((e) => e.t === "shieldRip")).toBe(true);
    expect(w2.foes[0]!.brain.shield).toBe(false);
  });
  it("a heavy blow goes through the shield onto his posture", () => {
    const w = setup("iron-marine", 26), f = w.foes[0]!;
    f.facing = -1;
    const p0 = f.posture;
    step(w, A.heavy);
    for (let i = 0; i < 30; i++) step(w, 0);
    expect(f.posture).toBeGreaterThan(p0 + 20);
  });
});

describe("chainshot gunner", () => {
  const atGun = () => {
    const w = setup("chainshot-gunner", 0);
    w.foes[0]!.x = 436; w.player.x = 200; w.barrels = [];
    return w;
  };
  it("roundshot is low: jumping it works, standing is a hit", () => {
    const stand = atGun(), log: SimEvent[] = [];
    force(stand, "roundshot");
    for (let i = 0; i < 120; i++) { step(stand, 0); log.push(...stand.events); }
    expect(log.some((e) => e.t === "cannon")).toBe(true);
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(true);
    const hop = atGun(), log2: SimEvent[] = [];
    force(hop, "roundshot");
    for (let i = 0; i < 120; i++) {
      const ball = hop.bullets.find((b) => b.kind === "roundshot");
      step(hop, ball && Math.abs(ball.x - hop.player.x) < 70 && Math.abs(ball.x - hop.player.x) > 30 ? A.jump : 0);
      log2.push(...hop.events);
    }
    expect(log2.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
  });
  it("chainshot flies high: it misses a standing hero and parts the slings in its path", () => {
    const w = atGun(), log: SimEvent[] = [];
    w.player.x = 100;
    force(w, "chainshot");
    for (let i = 0; i < 120; i++) { step(w, 0); log.push(...w.events); }
    expect(log.filter((e) => e.t === "ropeCut").length).toBe(2);
    expect(log.some((e) => e.t === "hit" && e.target === "player")).toBe(false);
  });
});

describe("unparryable tells", () => {
  it("every unparryable attack starts with an in-world danger telegraph (glint + tint), never a HUD icon", async () => {
    const { readFileSync } = await import("node:fs");
    const presenter = readFileSync("src/render/presenter.ts", "utf8");
    // the presenter turns the telegraph flag into the danger glint and the red-orange body tint
    expect(presenter).toMatch(/this\.vfx\.tell\([^;]*e\.unparryable/);
    expect(presenter).toMatch(/tg\.unparryable/);
    for (const T of Object.values(ENEMIES)) for (const [id, d] of Object.entries(T.attacks)) {
      const w = createWorld(1, T.id), f = w.foes[0]!;
      startFoeAttack(w, f, id);
      const tg = w.events.find((e) => e.t === "telegraph");
      expect(tg, `${T.id}.${id}`).toBeDefined();
      if (tg && tg.t === "telegraph") expect(tg.unparryable, `${T.id}.${id}`).toBe(!d.parryable);
    }
  });
});

describe("critic G2 pass 1 fixes", () => {
  it("every unparryable attack names its answer", () => {
    for (const T of Object.values(ENEMIES)) for (const [id, d] of Object.entries(T.attacks)) if (!d.parryable) expect(d.answer, `${T.id}.${id}`).toBeDefined();
  });
  it("bracing behind the guard keeps the hero on deck against the gust", () => {
    const w = setup("storm-witch", 0);
    w.player.x = 40; w.foes[0]!.x = 120; w.barrels = []; w.cargo = [];
    const log: SimEvent[] = [];
    force(w, "gust");
    for (let i = 1; i <= 120; i++) { step(w, i >= 20 && i <= 40 ? A.parry : 0); log.push(...w.events); }
    expect(log.some((e) => e.t === "overboard")).toBe(false);
  });
  it("in the real arena the deck gun does not set off a barrel next to its own crew", () => {
    const w = createWorld(3, "chainshot-gunner"), f = w.foes[0]!, log: SimEvent[] = [];
    f.x = 436; f.brain.cooldown = 1e9; w.player.x = 200;
    force(w, "roundshot");
    for (let i = 0; i < 100; i++) { step(w, 0); log.push(...w.events); }
    const near = log.filter((e) => e.t === "explosion" && Math.abs(e.x - f.x) < 60);
    expect(near.length).toBe(0);
  });
  it("no foe starts an attack during the hero's finisher and its slow motion, and he cannot be hit", () => {
    const w = createWorld(2, "deckhand,musketeer,cook"); w.barrels = []; w.cargo = [];
    const f = w.foes[0]!; f.x = w.player.x + 22; f.posture = 100;
    setState(f, "stagger", 100);
    for (const o of w.foes) o.brain.cooldown = 0;
    let started = 0, hits = 0, fin = false;
    for (let i = 0; i < 90; i++) {
      step(w, i === 0 ? A.light : 0);
      if (w.player.state === "finisher" || w.slowmo > 0) { fin = true; started += w.events.filter((e) => e.t === "telegraph").length; hits += w.events.filter((e) => e.t === "hit" && e.target === "player").length; }
    }
    expect(fin).toBe(true);
    expect(started).toBe(0);
    expect(hits).toBe(0);
  });
  it("lobbed things are spaced: at least 90 frames between ranged attack starts across the group", () => {
    const w = createWorld(4, "cook,grenadier,musketeer"); let last = -999, minGap = 1e9;
    const { isRangedAttack } = ENEMIES as unknown as { isRangedAttack: never };
    void isRangedAttack;
    for (let i = 0; i < 1800 && w.phase === "fight"; i++) {
      step(w, 0); w.player.invuln = 999;
      for (const e of w.events) if (e.t === "telegraph") {
        const f = w.foes.find((o) => o.id === e.id)!, d = ENEMIES[f.type]!.attacks[e.attack]!;
        if (d.thrown || d.ranged) { if (last > 0) minGap = Math.min(minGap, i - last); last = i; }
      }
    }
    expect(minGap).toBeGreaterThanOrEqual(90);
  });
});

describe("critic G2 pass 2 fixes", () => {
  it("group scheduler: booked impacts from different foes are never closer than the gap", async () => {
    const { createBot, botInput } = await import("../src/sim/bot.ts");
    const { TOKENS } = await import("../src/data/enemies.ts");
    for (const group of ["monk-bell,fog-shade,novice-flail", "marine-officer,grenadier,iron-marine", "cook,merchant-guard,deckhand"]) for (let s = 1; s <= 20; s++) {
      const w = createWorld(s, group), b = createBot("skilled", s);
      const booked: { tick: number; foe: number }[] = [];
      for (let i = 0; i < 1800 && w.phase === "fight"; i++) {
        const before = new Set(w.impacts);
        step(w, botInput(b, w));
        for (const im of w.impacts) if (!before.has(im)) booked.push(im);
      }
      booked.sort((a, c) => a.tick - c.tick);
      for (let k = 1; k < booked.length; k++) if (booked[k]!.foe !== booked[k - 1]!.foe) expect(booked[k]!.tick - booked[k - 1]!.tick, `${group} seed ${s}`).toBeGreaterThanOrEqual(TOKENS.impactGap);
    }
  });
  it("a roundshot spends itself before reaching the main-deck barrel at the bow", () => {
    const w = createWorld(3, "chainshot-gunner"), f = w.foes[0]!, log: SimEvent[] = [];
    f.x = 436; f.brain.cooldown = 1e9; w.player.x = 300; w.player.invuln = 999;
    force(w, "roundshot");
    for (let i = 0; i < 140; i++) { step(w, 0); log.push(...w.events); }
    expect(log.some((e) => e.t === "explosion")).toBe(false);
  });
  it("a kettle lands where its shadow is: on the hero's feet", () => {
    const w = setup("cook", 100);
    force(w, "kettle");
    for (let i = 0; i < 31; i++) step(w, 0);
    const k = w.bullets.find((b) => b.kind === "kettle")!;
    let x = k.x, y = k.y, vy = k.vy!;
    while (y < 220) { vy += k.g!; x += k.vx; y += vy; }
    expect(Math.abs(x - w.player.x)).toBeLessThan(4);
  });
  it("the witch gusts a hero who lingers at the rail over the side", () => {
    let overs = 0;
    for (let s = 1; s <= 10; s++) {
      const w = createWorld(s, "storm-witch");
      w.player.x = 70; w.foes[0]!.x = 200; w.cargo = []; w.foes[0]!.brain.cooldown = 0;
      for (let i = 0; i < 300 && w.phase === "fight"; i++) { step(w, 0); if (w.events.some((e) => e.t === "overboard" && e.kind === "player")) overs++; }
    }
    expect(overs).toBeGreaterThan(5);
  });
});

describe("critic G2 pass 3 fixes", () => {
  it("foes in a trio keep apart: median closest gap at least 24 px", async () => {
    const { createBot, botInput } = await import("../src/sim/bot.ts");
    const gaps: number[] = [];
    for (const group of ["cook,merchant-guard,deckhand", "monk-bell,fog-shade,novice-flail", "marine-officer,grenadier,iron-marine"]) for (let s = 1; s <= 10; s++) {
      const w = createWorld(s, group), b = createBot("skilled", s);
      for (let i = 0; i < 1200 && w.phase === "fight"; i++) {
        step(w, botInput(b, w));
        const xs = w.foes.filter((f) => f.state !== "dead" && Math.abs(f.y - w.player.y) < 10).map((f) => f.x).sort((a, c) => a - c);
        if (xs.length >= 2 && i % 10 === 0) { let m = 1e9; for (let k = 1; k < xs.length; k++) m = Math.min(m, xs[k]! - xs[k - 1]!); gaps.push(m); }
      }
    }
    gaps.sort((a, c) => a - c);
    expect(gaps[Math.floor(gaps.length / 2)]!).toBeGreaterThanOrEqual(24);
  });
  it("a broken foe one deck below can still be finished", async () => {
    const { FINISH } = await import("../src/data/combat.ts");
    expect(FINISH.reachY).toBeGreaterThanOrEqual(22 + 6);
  });
  it("a blade foe hops up onto the low deck the hero stands on; a gunman shoots up at him", () => {
    for (const [type, want] of [["novice-flail", "hop"], ["musketeer", "shot"]] as const) {
      const w = createWorld(3, type), p = w.player, f = w.foes[0]!;
      for (let i = 0; i < 60; i++) step(w, 0);
      p.x = 60; p.y = 200; p.vx = 0; p.vy = 0; p.onGround = true; // on the forecastle, 22 px up
      f.x = type === "musketeer" ? 170 : 90; f.y = w.level.floorY; f.vx = 0; f.brain.cooldown = 0;
      let done = false;
      for (let i = 0; i < 400 && !done; i++) { step(w, 0); p.x = 60; done = want === "hop" ? Math.abs(f.y - p.y) < 1 && f.onGround : f.state === "attack" && f.attack === "shot"; }
      expect(done, type).toBe(true);
    }
  });
  it("no trio fight stalls: an expert bot never runs out the clock", async () => {
    const { createBot, botInput } = await import("../src/sim/bot.ts");
    for (let s = 1; s <= 6; s++) {
      const w = createWorld(500 + s, "monk-bell,fog-shade,novice-flail"), b = createBot("expert", 500 + s);
      for (let i = 0; i < 7200 && w.phase === "fight"; i++) step(w, botInput(b, w));
      expect(w.phase, `seed ${500 + s}`).not.toBe("fight");
    }
  });
});

describe("critic G2 pass 4 fixes", () => {
  it("a musket ball leaves the muzzle and runs straight to a hero on the deck above", () => {
    const w = createWorld(4, "musketeer"), p = w.player, f = w.foes[0]!;
    for (let i = 0; i < 60; i++) step(w, 0);
    p.x = 60; p.y = 200; p.onGround = true; f.x = 170; f.brain.cooldown = 9999;
    startFoeAttack(w, f, "shot");
    let ball: { y: number; slope?: number } | undefined, hit = false;
    for (let i = 0; i < 80 && !hit; i++) {
      step(w, 0); p.x = 60;
      ball ??= w.bullets.find((b) => b.owner === f.id);
      hit = w.events.some((e) => e.t === "hit" && e.target === "player");
    }
    expect(ball!.slope!).toBeLessThan(0); // rising: the line drawn is the line flown
    expect(hit).toBe(true);
  });
  it("the gunner reaches a still hero anywhere: forecastle, quarterdeck, far deck", () => {
    for (const [x, y] of [[60, 200], [430, 200], [150, 222]] as const) {
      const w = createWorld(3, "chainshot-gunner"), p = w.player;
      let hits = 0;
      for (let i = 0; i < 1800 && w.phase === "fight" && !hits; i++) { if (p.state === "move") { p.x = x; if (p.y > y) p.y = y; } const hp = p.hp; step(w, 0); if (p.hp < hp) hits++; }
      expect(hits, `${x},${y}`).toBeGreaterThan(0);
    }
  });
  it("in a group the monk swings his bell, not only tolls, and tolls no more than about once in three seconds", async () => {
    const { createBot, botInput } = await import("../src/sim/bot.ts");
    let swings = 0, tolls = 0;
    for (let s = 1; s <= 6; s++) {
      const w = createWorld(500 + s, "monk-bell,fog-shade,novice-flail"), b = createBot("skilled", 500 + s);
      for (let i = 0; i < 1800 && w.phase === "fight"; i++) {
        step(w, botInput(b, w));
        for (const f of w.foes) if (f.type === "monk-bell" && f.state === "attack" && f.stateT === 1) f.attack === "swing" ? swings++ : tolls++;
      }
    }
    expect(swings).toBeGreaterThanOrEqual(6);
    expect(tolls).toBeLessThanOrEqual((6 * 30) / 2.8);
  });
  it("a cook lobs at a hero up on the yard", () => {
    const w = createWorld(2, "cook"), p = w.player, f = w.foes[0]!;
    for (let i = 0; i < 60; i++) step(w, 0);
    let thrown = false;
    for (let i = 0; i < 600 && !thrown; i++) { p.x = 240; p.y = 132; p.vy = 0; p.onGround = true; step(w, 0); thrown = f.state === "attack" && f.attack === "kettle"; }
    expect(thrown).toBe(true);
  });
});

describe("critic G2 pass 5 fixes", () => {
  it("the gunner works his gun: a cannon shot in at least 80% of skilled fights", async () => {
    const { createBot, botInput } = await import("../src/sim/bot.ts");
    let fired = 0;
    for (let s = 1; s <= 20; s++) {
      const w = createWorld(500 + s, "chainshot-gunner"), b = createBot("skilled", 500 + s);
      let shot = false;
      for (let i = 0; i < 7200 && w.phase === "fight" && !shot; i++) { step(w, botInput(b, w)); shot = w.events.some((e) => e.t === "cannon"); }
      if (shot) fired++;
    }
    expect(fired).toBeGreaterThanOrEqual(16);
  });
  it("a musket shot flies the line laid at the start of the aim, and that line is what is drawn", () => {
    const w = createWorld(4, "musketeer"), p = w.player, f = w.foes[0]!;
    for (let i = 0; i < 60; i++) step(w, 0);
    p.x = 60; p.y = 200; p.onGround = true; f.x = 170; f.brain.cooldown = 9999;
    startFoeAttack(w, f, "shot");
    const laid = f.brain.aimSlope;
    expect(laid).toBeLessThan(-0.05);
    for (let i = 0; i < 50; i++) { step(w, A.right); if (w.bullets.some((b) => b.owner === f.id)) break; }
    expect(w.bullets.find((b) => b.owner === f.id)!.slope).toBe(laid);
  });
});
