// g7.boss2 (D097): the Skerries flagship in three phases (the great bell, the drowned, the abbot) and the abbot's two
// blows worth taking (the censer, the vault), both as he swings them and as the hero does once taken.
import { describe, it, expect } from "vitest";
import { skerriesFlagship, startRun, boardingWorld } from "../src/ui/runflow.ts";
import { createWorld, step, type World } from "../src/sim/world.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { A } from "../src/sim/actions.ts";
import { BELFRY, TROPHY_G7, HEART } from "../src/data/combat.ts";
import { DECK_Y } from "../src/sim/shipgen.ts";
import { standsAt, groundBelow } from "../src/sim/body.ts";

const quiet = (w: World) => { for (const f of w.foes) f.brain.passive = true; };
const kill = (w: World, type: string) => { for (const f of w.foes) if (f.type === type) { f.hp = 0; f.state = "dead"; } };
function run(w: World, n: number, held = 0) { const ev: { t: string; x?: number; y?: number }[] = []; for (let i = 0; i < n; i++) { step(w, held); ev.push(...(w.events as { t: string }[])); } return ev; }

describe("the great bell (phase 1)", () => {
  it("swings back a full tell before each stroke, and each stroke sends a wave both ways along the planks under it", () => {
    const w = skerriesFlagship(5); quiet(w); w.player.invuln = 1e6;
    const b = w.belfry!, ev = run(w, BELFRY.first + BELFRY.every + 4);
    const swings = ev.map((e, i) => [e, i] as const).filter(([e]) => e.t === "bellSwing").length, tolls = ev.filter((e) => e.t === "greatToll");
    expect(tolls.length).toBe(2);
    expect(swings).toBe(2);
    expect(BELFRY.tell).toBeGreaterThanOrEqual(30); // a heavy's telegraph at least (CLAUDE.md)
    // the first stroke: exactly when planned, the swing a tell before it
    // (seed 12: planks both sides of her mast; where a hatch opens beside it that wave dies there, as a monk's does)
    const w2 = skerriesFlagship(12); quiet(w2); w2.player.invuln = 1e6;
    let swingAt = -1, tollAt = -1;
    for (let i = 0; i < BELFRY.first + 5 && tollAt < 0; i++) { step(w2, 0); for (const e of w2.events) { if (e.t === "bellSwing" && swingAt < 0) swingAt = w2.tick; if (e.t === "greatToll" && tollAt < 0) tollAt = w2.tick; } }
    expect(tollAt - swingAt).toBe(BELFRY.tell);
    // on her planks both ways, and the hold under them rings too
    const waves = w2.bullets.filter((q) => q.kind === "wave" && q.great);
    const top = waves.filter((q) => q.y === w2.belfry!.deck - 4);
    expect(top.map((q) => Math.sign(q.vx)).sort()).toEqual([-1, 1]);
    expect(waves.some((q) => q.y > w2.belfry!.deck)).toBe(true);
  });
  it("a wave wounds a hero standing on its planks and passes under one who jumps it", () => {
    for (const jump of [false, true]) {
      const w = skerriesFlagship(12); quiet(w);
      const b = w.belfry!, x = b.x + 50; w.player.x = x; w.player.y = b.deck; w.player.onGround = true; w.player.vx = 0;
      const hp = w.player.hp;
      for (let i = 0; i < BELFRY.first + 60; i++) {
        const q = w.bullets.find((o) => o.kind === "wave" && o.vx > 0), near = q && w.player.x - q.x < 22;
        step(w, jump && (near || !w.player.onGround) ? A.jump : 0);
        w.player.x = x; // (stays where he is)
      }
      expect(w.player.hp < hp, `jump ${jump}`).toBe(!jump);
    }
  });
  it("no stroke while nobody works the rope; both ringers down, the bell comes down and its last toll runs on twice as far", () => {
    const w = skerriesFlagship(5); quiet(w); w.player.invuln = 1e6;
    for (const id of w.belfry!.ringers) { const f = w.foes.find((o) => o.id === id)!; f.x += 40; f.brain.holdX = -1; }
    expect(run(w, BELFRY.first + 30).some((e) => e.t === "greatToll")).toBe(false);
    kill(w, "monk-bell");
    const ev = run(w, BELFRY.fall + 3);
    expect(w.belfry!.phase).toBe(2);
    expect(ev.some((e) => e.t === "bellCrash")).toBe(true);
    expect(Math.max(...w.bullets.filter((q) => q.kind === "wave").map((q) => q.life))).toBeGreaterThan(BELFRY.waveLife);
  });
});

describe("the great bell (phase 1), held to", () => {
  it("a wave dies against a wall or a step across its planks, never runs through it", () => {
    const w = createWorld(3, "duelist"); w.foes[0]!.brain.passive = true;
    const deck = w.player.y; w.level = { ...w.level, solids: [...w.level.solids, { x0: 300, x1: 330, y0: deck - 30, y1: deck }] }; // (a copy: the duel deck is shared)
    w.bullets.push({ x: 260, y: deck - 4, vx: 2.4, life: 200, owner: -1, kind: "wave", great: true });
    let maxX = 0; for (let i = 0; i < 60; i++) { step(w, 0); for (const q of w.bullets) maxX = Math.max(maxX, q.x); }
    expect(maxX).toBeLessThanOrEqual(302);
  });
  it("the ringers keep to the rope wherever the hero goes, and the bell keeps its beat", () => {
    const w = skerriesFlagship(12); for (const f of w.foes) if (f.type !== "monk-bell") f.brain.passive = true;
    const p = w.player; p.invuln = 1e6;
    const tolls: number[] = [];
    for (let i = 0; i < BELFRY.first + 3 * BELFRY.every + 2; i++) {
      // the hero walks the deck to and fro well clear of them, then stands off in the bow
      step(w, i % 200 < 100 ? A.left : 0);
      for (const e of w.events) if (e.t === "greatToll") tolls.push(w.tick);
    }
    expect(tolls).toEqual([0, 1, 2, 3].map((k) => BELFRY.first + k * BELFRY.every));
    w.belfry!.ringers.forEach((id, i) => expect(Math.abs(w.foes.find((f) => f.id === id)!.x - w.belfry!.posts[i]!)).toBeLessThan(10));
  });
});

describe("the bell coming down", () => {
  it("lands even when its very tick was stepped past (a finisher's slow fall): phase 2 never waits on a missed frame", () => {
    const w = skerriesFlagship(5); quiet(w); kill(w, "monk-bell"); w.player.invuln = 1e6;
    step(w, 0); const b = w.belfry!;
    expect(b.phase).toBe(2);
    b.fallAt = w.tick - BELFRY.fall - 5; // (as if the frame of the crash had gone by unstepped)
    const ev = run(w, 2);
    expect(ev.some((e) => e.t === "bellCrash")).toBe(true);
    expect(b.riseAt).toBeGreaterThan(0);
  });
  it("a captain waiting aloof for his phase cannot be wounded: every blow rings off his guard", () => {
    const w = skerriesFlagship(5); const abbot = w.foes.find((f) => f.type === "abbot")!, p = w.player;
    p.x = abbot.x - 22; p.y = abbot.y; p.onGround = true; p.facing = 1;
    const ev = []; for (let i = 0; i < 40; i++) { step(w, i % 12 === 0 ? A.light : 0); ev.push(...w.events.map((e) => e.t)); }
    expect(abbot.hp).toBe(150);
    expect(ev).toContain("block");
  });
});

describe("the ringers fought at the rope", () => {
  it("the expert bot fighting them: they stay at the rope four fifths of phase 1 and the bell keeps near its beat", async () => {
    const { createBot, botInput } = await import("../src/sim/bot.ts");
    let atPost = 0, frames = 0, short = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const w = skerriesFlagship(seed), b = createBot("expert", seed); let tolls = 0, len = 0;
      for (let t = 0; t < 8000 && w.belfry!.phase === 1 && w.phase === "fight"; t++) {
        step(w, botInput(b, w)); w.player.hp = 4 * HEART; len++;
        if (w.events.some((e) => e.t === "greatToll")) tolls++;
        for (const [i, id] of w.belfry!.ringers.entries()) { const f = w.foes.find((o) => o.id === id)!; if (f.state === "dead") continue; frames++; if (Math.abs(f.x - w.belfry!.posts[i]!) <= 8 && Math.abs(f.y - w.belfry!.deck) < 4) atPost++; }
      }
      if (len > BELFRY.first + BELFRY.every && tolls < Math.floor((len - BELFRY.first) / BELFRY.every) - 1) short++;
    }
    expect(atPost / frames).toBeGreaterThan(0.8);
    expect(short).toBe(0);
  }, 120000);
});

describe("the drowned (phase 2)", () => {
  it("climb her side at the hero's back, harmless until over; then two together, one behind him and one before him; then the abbot draws", () => {
    const w = skerriesFlagship(5); quiet(w); kill(w, "monk-bell"); kill(w, "novice-flail");
    const p = w.player; p.invuln = 1e6;
    // (where there are planks at his back and before him)
    const ok = (x: number) => [x - BELFRY.riseBehind, x + BELFRY.riseBehind].every((q) => standsAt(w.level, q, DECK_Y, 13, 40));
    p.x = [...Array(60).keys()].map((k) => 120 + k * 5).find(ok)!; p.y = DECK_Y; p.facing = 1;
    const hx = p.x, groups: number[][] = [], seen = new Set<number>(); let hurtWhileClimbing = false;
    for (let i = 0; i < 2000 && w.belfry!.phase === 2 || i < BELFRY.fall + 2; i++) {
      step(w, 0);
      const fresh = w.foes.filter((f) => f.type === "fog-shade" && !seen.has(f.id));
      if (fresh.length) { groups.push(fresh.map((f) => f.x)); for (const f of fresh) { seen.add(f.id); expect(f.state).toBe("rise"); } }
      for (const f of w.foes) if (f.type === "fog-shade" && f.state === "rise" && f.stateT > 0 && w.events.some((e) => e.t === "strike")) hurtWhileClimbing = true;
      for (const f of w.foes) if (f.type === "fog-shade" && f.state === "move" && f.stateT > 20) { f.hp = 0; f.state = "dead"; } // (cut down once he is over)
    }
    expect(hurtWhileClimbing).toBe(false);
    expect(groups.map((g) => g.length)).toEqual([1, 2]);
    expect(groups[0]![0]!).toBeLessThan(hx); // the first at his back (he faces right)
    expect(groups[1]!.some((x) => x < hx) && groups[1]!.some((x) => x > hx)).toBe(true);
    expect(w.belfry!.phase).toBe(3);
    expect(w.foes.find((f) => f.type === "abbot")!.brain.passive).toBe(false);
  });
  it("to a hero below decks they drop down a hatch onto his own footing, never up through the planks", () => {
    const w = skerriesFlagship(5); quiet(w); kill(w, "monk-bell"); kill(w, "novice-flail");
    const p = w.player; p.invuln = 1e6;
    const floor = groundBelow(w.level, w.belfry!.x - 30, DECK_Y + 1); p.x = w.belfry!.x - 30; p.y = floor; p.onGround = true;
    let s: (typeof w.foes)[number] | undefined;
    for (let i = 0; i < BELFRY.fall + BELFRY.riseFirst + 80; i++) { step(w, 0); s ??= w.foes.find((f) => f.type === "fog-shade"); }
    expect(s).toBeDefined();
    expect(s!.state).not.toBe("rise");
    expect(s!.y).toBe(floor);
  });
});

describe("the abbot", () => {
  it("vaults over a hero who stands, comes down at his back turned and strikes: turning to parry it reads it", () => {
    for (const turn of [false, true]) {
      const w = createWorld(3, "abbot*"), p = w.player, f = w.foes[0]!;
      step(w, 0); step(w, 0); p.x = 200; f.x = 240; f.facing = -1; p.facing = 1; f.brain.cooldown = 1e9;
      startFoeAttack(w, f, "vault"); const hp = p.hp; let minY = f.y; const floor = f.y;
      const ev = []; let landedBehind = false;
      for (let i = 0; i < 80; i++) { step(w, turn && i >= 36 && i < 46 ? (i < 38 ? A.left : A.parry) : 0); minY = Math.min(minY, f.y); ev.push(...w.events.map((e) => e.t)); if (f.state === "attack" && f.stateT === 43) landedBehind = f.x < p.x && f.onGround; }
      expect(floor - minY, "clears a man's height").toBeGreaterThan(44);
      expect(landedBehind).toBe(true);
      expect(ev).toContain("vault");
      if (turn) { expect(p.hp).toBe(hp); expect(ev).toContain("parry"); expect(f.brain.readT).toBe("vault"); }
      else expect(p.hp).toBe(hp - 2 * HEART);
    }
  });
  it("the censer passes three times, each parryable; the third perfectly parried reads it", () => {
    const w = createWorld(3, "abbot*"), p = w.player, f = w.foes[0]!;
    step(w, 0); p.x = 200; f.x = 236; f.facing = -1; p.facing = 1; f.brain.cooldown = 1e9;
    startFoeAttack(w, f, "censer");
    const hits = [26, 37, 48]; // startup, then every rehit
    const ev = [];
    for (let i = 0; i < 90; i++) { const due = f.state === "attack" && hits.some((h) => h - f.stateT >= 2 && h - f.stateT <= 3); step(w, due ? A.parry : 0); ev.push(...w.events.map((e) => e.t)); }
    expect(ev.filter((e) => e === "parry").length).toBe(3);
    expect(f.brain.readT).toBe("censer");
  });
  it("a voyage's second flagship is the Skerries flagship", () => {
    const fl = startRun(3); fl.run.sea = 1;
    const node = fl.run.seas[1]!.nodes.find((n) => n.kind === "flagship")!, w = boardingWorld(fl, node);
    expect(w.belfry).toBeDefined();
    expect(w.foes.some((f) => f.type === "abbot" && f.elite)).toBe(true);
    expect(w.sea).toBe("skerries");
  });
});

describe("the abbot as a captain", () => {
  it("takes two deathblows: the first takes a mark, he is thrown back with his health and guard again; the second fells him", () => {
    const w = createWorld(3, "abbot*"), p = w.player, f = w.foes[0]!;
    step(w, 0); p.x = 200; f.x = 222; p.facing = 1; f.brain.cooldown = 1e9;
    const open = () => { f.state = "stagger"; f.stateT = 0; f.stateLen = 60; f.hp = 30; f.posture = 100; };
    open(); for (let i = 0; i < 3; i++) step(w, A.light); run(w, 70);
    expect(f.state).not.toBe("dead");
    expect(f.brain.marks).toBe(1);
    expect(f.hp).toBe(150); // his health all back
    expect(f.brain.guardT + f.brain.armourT).toBeGreaterThanOrEqual(0);
    expect(f.brain.script).toEqual(["censer", "vault", "censer"]);
    f.x = p.x + 22; f.brain.cooldown = 1e9; f.brain.script = []; open();
    for (let i = 0; i < 3; i++) step(w, A.light); run(w, 70);
    expect(f.state).toBe("dead");
  });
  it("waking, with planks at the hero's back, his first blow is the vault and the next the censer", () => {
    const w = skerriesFlagship(5); kill(w, "monk-bell"); kill(w, "novice-flail"); w.belfry!.phase = 3; w.belfry!.drowned = 0;
    const p = w.player, abbot = w.foes.find((f) => f.type === "abbot")!;
    p.invuln = 1e6; p.y = abbot.y; p.onGround = true;
    p.x = [...Array(30).keys()].map((k) => abbot.x - 40 - k * 2).find((x) => standsAt(w.level, x - 26, abbot.y, 17, 44) && standsAt(w.level, x, abbot.y, 13, 40))!;
    const blows: string[] = [];
    for (let i = 0; i < 900 && blows.length < 2; i++) { const x = p.x; step(w, 0); p.x = x; p.invuln = 1e6; if (abbot.state === "attack" && abbot.stateT === 1) blows.push(abbot.attack); }
    expect(blows).toEqual(["vault", "censer"]);
  });
  it("with no planks at the hero's back he never starts a vault (its tell would lie): he waits on it, then gives it up", () => {
    const w = createWorld(3, "abbot*"), p = w.player, f = w.foes[0]!;
    step(w, 0); p.x = w.level.left + 14; f.x = p.x + 40; f.brain.script = ["vault"]; f.brain.cooldown = 0;
    const blows: string[] = [], at: number[] = [];
    for (let i = 0; i < 400; i++) { p.x = w.level.left + 14; p.invuln = 1e6; step(w, 0); if (f.state === "attack" && f.stateT === 1) { blows.push(f.attack); at.push(i); } }
    expect(at[0]).toBeGreaterThanOrEqual(59); // (no blow at all while he waits on it)
    expect(blows).not.toContain("vault"); // no tell that lies
    expect(f.brain.script).toEqual([]); // waited on, then given up (a hero at the rail does not hold him off for ever)
    expect(blows.length).toBeGreaterThan(0); // and he fights on
  });
  it("a vault with no planks at the hero's back becomes a jab from the ground, not a hang in the air", () => {
    const w = createWorld(3, "abbot"), p = w.player, f = w.foes[0]!;
    step(w, 0); p.x = w.level.left + 12; f.x = p.x + 40; f.facing = -1; f.brain.cooldown = 1e9;
    startFoeAttack(w, f, "vault");
    let air = 0; for (let i = 0; i < 40; i++) { step(w, 0); if (!f.onGround) air++; }
    expect(air).toBe(0);
    expect(f.attack).toBe("jab");
  });
});

describe("the abbot's blows, taken", () => {
  it("«Прыжок с посохом»: over the man before him, down at his back turned, the blow in it", () => {
    const w = createWorld(3, "deckhand"), p = w.player, f = w.foes[0]!;
    step(w, 0); p.x = 200; f.x = 240; p.facing = 1; f.brain.passive = true; f.brain.cooldown = 1e9;
    w.build.trophies = ["vault"]; w.build.charged = [true];
    const hp = f.hp; for (let i = 0; i < 60; i++) step(w, i < 3 ? A.heavy | A.up : 0);
    expect(p.x).toBeGreaterThan(f.x);
    expect(p.facing).toBe(-1);
    expect(f.hp).toBeLessThan(hp);
  });
  it("«Кадило»: round both ways; the men it reaches cannot start a blow while the smoke lasts", () => {
    const w = createWorld(3, "deckhand,deckhand"), p = w.player;
    step(w, 0); p.x = 200; w.foes[0]!.x = 230; w.foes[1]!.x = 170; p.facing = 1;
    for (const f of w.foes) f.brain.cooldown = 0;
    w.build.trophies = ["censer"]; w.build.charged = [true];
    for (let i = 0; i < 3; i++) step(w, A.heavy | A.up);
    let smoked = false;
    for (let i = 0; i < 40; i++) { step(w, 0); if (w.foes.every((f) => f.brain.smokeT > 0)) smoked = true; }
    expect(smoked).toBe(true);
    let started = 0;
    for (let i = 0; i < TROPHY_G7.censerSmoke - 50; i++) { step(w, 0); for (const f of w.foes) if (f.state === "attack" && f.stateT === 1) started++; }
    expect(started).toBe(0);
  });
});
