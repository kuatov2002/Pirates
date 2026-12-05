import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { generateShip, DECK_Y } from "../src/sim/shipgen.ts";
import { WATERLINE } from "../src/data/modules.ts";
import { groundBelow } from "../src/sim/body.ts";

describe("hauled back aboard (G3 critic pass 1, blocker 1)", () => {
  it("a hero gone over either side of any generated ship is set down on a deck he can stand on, above the sea", () => {
    for (const type of ["merchant", "warship", "fireship", "cog", "ghost"] as const) for (let seed = 1; seed <= 20; seed++) for (const side of [-1, 1]) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, "deckhand", level), p = w.player;
      for (const f of w.foes) { f.brain.passive = true; f.x = (level.left + level.right) / 2; }
      p.over = true; p.x = side < 0 ? level.left - 6 : level.right + 6; p.y = level.seaY! + 1; p.vy = 2;
      for (let i = 0; i < 90; i++) step(w, 0);
      expect(p.over, `${type} ${seed} ${side}`).toBe(false);
      expect(p.onGround, `${type} ${seed} ${side}`).toBe(true);
      expect(p.y, `${type} ${seed} ${side}`).toBeLessThan(DECK_Y + WATERLINE);
      expect(p.x).toBeGreaterThan(level.left); expect(p.x).toBeLessThan(level.right);
    }
  });
});

describe("the crew gets about the ship (G3 critic pass 1, blocker 2)", () => {
  it("a hero standing idle at the boarding spot is reached and struck within 60 s on every ship tried", async () => {
    const { SHIP_TYPES } = await import("../src/data/modules.ts");
    for (const type of ["merchant", "warship", "fireship", "cog", "ghost"] as const) for (let seed = 1; seed <= 4; seed++) {
      const { level } = generateShip(seed, type);
      const pool = SHIP_TYPES[type].foes, crew = (level.spawns ?? []).map((_, k) => pool[k % pool.length]).join(",");
      const w = createWorld(seed, crew, level), p = w.player, sx = p.x, sy = p.y;
      let hit = false;
      for (let t = 0; t < 3600 && !hit && w.phase === "fight"; t++) { if (p.state === "move") { p.x = sx; p.y = sy; p.vx = 0; p.vy = 0; p.onGround = true; } const hp = p.hp; step(w, 0); hit = p.hp < hp; }
      expect(hit, `${type} ${seed}`).toBe(true);
    }
  });
});

describe("routes a crew can really take (G3 critic pass 2, blocker 2)", () => {
  it("hops land where they aim (under 8% fall back), and no foe is ever pushed into the hull", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts");
    let hops = 0, failed = 0, inSolid = 0;
    for (const type of ["merchant", "warship", "fireship", "cog", "ghost"] as const) for (let seed = 1; seed <= 3; seed++) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), p = w.player, sx = p.x, sy = p.y;
      const start = new Map<number, number>();
      for (let t = 0; t < 1200 && w.phase === "fight"; t++) {
        if (p.state === "move") { p.x = sx; p.y = sy; p.vx = 0; p.vy = 0; p.onGround = true; }
        p.invuln = 5;
        step(w, 0);
        for (const f of w.foes) {
          if (f.state === "hop" && f.stateT === 1 && f.brain.hopUp) { hops++; start.set(f.id, f.y); }
          const y0 = start.get(f.id);
          // judged against the surface under the aim point (a leap over a crate lands on the deck beyond, not on the crate)
          if (y0 !== undefined && f.state !== "hop") { if (Math.abs(f.y - Math.round(y0)) < 12 && f.y > groundBelow(level, f.brain.hopX, f.brain.hopY) + 2) failed++; start.delete(f.id); }
          if (f.state !== "dead" && level.solids.some((q) => q.x0 + 3 < f.x + f.w / 2 && q.x1 - 3 > f.x - f.w / 2 && q.y0 + 3 < f.y && q.y1 > f.y - f.h + 3)) inSolid++;
        }
      }
    }
    expect(hops).toBeGreaterThan(30);
    expect(failed / hops).toBeLessThan(0.08);
    expect(inSolid).toBe(0);
  });

  // a loop is the same hop again and again (a route up the crate stair and over the crates is many different hops)
  it("a foe that lands stays landed: no hop loops on 100 ships against an idle hero at the bow", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts");
    let lands = 0, falls = 0, worst = 0;
    for (const type of ["merchant", "warship", "fireship", "cog", "ghost"] as const) for (let k = 0; k < 20; k++) {
      const seed = 5000 + k, { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), p = w.player, sx = p.x, sy = p.y;
      const hops = new Map<string, number>(), landT = new Map<number, number>();
      for (let t = 0; t < 3600 && w.phase === "fight"; t++) {
        if (p.state === "move") { p.x = sx; p.y = sy; p.vx = 0; p.vy = 0; p.onGround = true; }
        const hp = p.hp; step(w, 0); p.hp = Math.max(p.hp, hp);
        for (const f of w.foes) {
          if (f.state === "dead") continue;
          if (f.state === "hop" && f.stateT === 1) { const k = `${f.id} ${Math.round(f.brain.hopX)} ${Math.round(f.brain.hopY)}`; hops.set(k, (hops.get(k) ?? 0) + 1); }
          if (f.state === "move" && f.stateT === 0 && f.onGround) { lands++; landT.set(f.id, t); }
          const lt = landT.get(f.id);
          if (lt !== undefined && t - lt <= 30 && !f.onGround && f.state === "move" && f.vy > 0.5) { falls++; landT.delete(f.id); }
        }
      }
      worst = Math.max(worst, ...hops.values());
    }
    expect(worst).toBeLessThanOrEqual(3);
    expect(falls / lands).toBeLessThan(0.05);
  }, 120000);

  it("a fog-shade comes out of the fog only where a body fits: never inside the hull", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts");
    const { createBot, botInput } = await import("../src/sim/bot.ts");
    let appears = 0, inSolid = 0;
    for (let seed = 8000; seed < 8020; seed++) for (const policy of ["newbie", "skilled"] as const) {
      const { level } = generateShip(seed, "ghost");
      const crew = shipCrew(seed, "ghost", level.spawns!.length).map((t, i) => (i % 2 ? "fog-shade" : t));
      const w = createWorld(seed, crew.join(","), level), b = createBot(policy, seed);
      for (let t = 0; t < 2400 && w.phase === "fight"; t++) {
        step(w, botInput(b, w));
        appears += w.events.filter((e) => e.t === "appear").length;
        for (const f of w.foes) if (f.state !== "dead" && !f.over && level.solids.some((q) => q.x0 + 3 < f.x + f.w / 2 && q.x1 - 3 > f.x - f.w / 2 && q.y0 + 3 < f.y && q.y1 > f.y - f.h + 3)) inSolid++;
      }
    }
    expect(appears).toBeGreaterThan(20);
    expect(inSolid).toBe(0);
  }, 120000);

  // G3 pass 4: stillness is not progress. The crew must keep coming, wherever the hero stands.
  const TYPES = ["merchant", "warship", "fireship", "cog", "ghost"] as const;
  it("no refuge: an idle hero on any surface of 15 ships is hurt, or his yard dropped, within 60 s", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts"), { navGraph } = await import("../src/sim/nav.ts");
    const refuges: string[] = [];
    for (const type of TYPES) for (let seed = 5000; seed < 5003; seed++) {
      const { level } = generateShip(seed, type), crew = shipCrew(seed, type, level.spawns!.length).join(",");
      for (const s of navGraph(createWorld(seed, crew, level).level).S.filter((q) => q.x1 - q.x0 >= 20)) {
        const w = createWorld(seed, crew, level), p = w.player, x = Math.round((s.x0 + s.x1) / 2);
        let hurt = false;
        for (let t = 0; t < 3600 && !hurt && w.phase === "fight"; t++) {
          if (p.state === "move") { p.x = x; p.y = s.y; p.vx = 0; p.vy = 0; p.onGround = true; }
          const hp = p.hp; step(w, 0);
          hurt = p.hp < hp || w.events.some((e) => e.t === "yardCut"); p.hp = 4;
        }
        if (!hurt) refuges.push(`${type} ${seed} ${s.x0}-${s.x1}@${s.y}`);
      }
    }
    expect(refuges).toEqual([]);
  }, 120000);

  it("the crew keeps coming at an idle hero at the bow: under 2% of foes stand 30 s without attacking", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts");
    let foes = 0, idle = 0;
    for (const type of TYPES) for (let seed = 5000; seed < 5012; seed++) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), p = w.player, sx = p.x, sy = p.y;
      const stillSince = new Map<number, number>(), attacked = new Set<number>(), last = new Map<number, number>();
      for (let t = 0; t < 3600 && w.phase === "fight"; t++) {
        if (p.state === "move") { p.x = sx; p.y = sy; p.vx = 0; p.vy = 0; p.onGround = true; }
        step(w, 0); p.hp = 4;
        for (const f of w.foes) {
          if (f.state === "attack") attacked.add(f.id);
          const moved = Math.abs(f.x - (last.get(f.id) ?? f.x)) > 0.3 || f.state !== "move";
          if (moved || !stillSince.has(f.id)) stillSince.set(f.id, t);
          last.set(f.id, f.x);
        }
      }
      for (const f of w.foes) if (f.state !== "dead") { foes++; if (!attacked.has(f.id) && 3600 - stillSince.get(f.id)! >= 1800) idle++; }
    }
    expect(idle / foes).toBeLessThan(0.02);
  }, 120000);

  it("in a skilled bot's boardings foes rarely stand inside each other and few fights stall", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts"), { createBot, botInput } = await import("../src/sim/bot.ts");
    let frames = 0, stacked = 0, stalls = 0;
    for (const type of TYPES) for (let seed = 9000; seed < 9006; seed++) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), b = createBot("skilled", seed);
      let t = 0;
      for (; t < 3 * 3600 && w.phase === "fight"; t++) {
        step(w, botInput(b, w)); frames++;
        const al = w.foes.filter((f) => f.state !== "dead" && f.onGround);
        if (al.some((a, i) => al.some((c, j) => j > i && Math.abs(a.y - c.y) < 1 && Math.abs(a.x - c.x) < 8))) stacked++;
      }
      if (w.phase === "fight") stalls++;
    }
    expect(stacked / frames).toBeLessThan(0.02);
    expect(stalls).toBeLessThanOrEqual(3);
  }, 180000);

  // G3 pass 5: a crowd that stops when the hero waits looks broken; bodies are never drawn inside each other
  it("a crowd keeps attacking a hero who stands and waits: >= 0.8 starts a second, never 5 s with a blade ready and idle", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts"), { enemyType, isRangedAttack } = await import("../src/data/enemies.ts");
    let crowdF = 0, starts = 0, worst = 0;
    for (const type of TYPES) for (let seed = 9000; seed < 9006; seed++) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), p = w.player;
      let idle = 0;
      for (let t = 0; t < 3600 && w.phase === "fight"; t++) {
        step(w, 0); p.hp = 4;
        const near = w.foes.filter((f) => f.state !== "dead" && f.onGround && Math.abs(f.y - p.y) < 4 && Math.abs(f.x - p.x) < 80);
        const started = w.foes.some((f) => f.state === "attack" && f.stateT === 1);
        if (near.length >= 2) { crowdF++; if (started) starts++; }
        const ready = near.some((f) => f.state === "move" && f.brain.cooldown === 0 && !f.brain.passive && Object.entries(enemyType(f.type).ai.weights).some(([id, k]) => { const d = enemyType(f.type).attacks[id]!; return !isRangedAttack(d) && !d.cutsRope && (Math.abs(f.x - p.x) > enemyType(f.type).ai.farDist ? k.far : k.near) > 0 && Math.abs(f.x - p.x) <= d.reach[1] + 6; }));
        const broken = w.foes.some((f) => f.state === "stagger" && f.hp <= 0); // a man left for the deathblow blocks his lane: the hero's move
        idle = ready && !started && !broken ? idle + 1 : 0;
        worst = Math.max(worst, idle);
      }
    }
    expect(starts / crowdF * 60).toBeGreaterThanOrEqual(0.8);
    expect(worst).toBeLessThan(300);
  }, 180000);

  it("in a skilled bot's boardings the hero and a foe are rarely drawn inside each other on any footing, and nobody jitters", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts"), { createBot, botInput } = await import("../src/sim/bot.ts");
    let frames = 0, inside = 0, jitters = 0;
    for (const type of TYPES) for (let seed = 9000; seed < 9006; seed++) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), b = createBot("skilled", seed), p = w.player;
      const last = new Map<number, number>(), pops = new Map<number, number[]>();
      for (let t = 0; t < 3600 && w.phase === "fight"; t++) {
        step(w, botInput(b, w)); frames++;
        if (w.foes.some((f) => f.state !== "dead" && Math.abs(f.x - p.x) < (p.w + f.w) / 4 && Math.abs(f.y - p.y) <= 16)) inside++;
        for (const f of w.foes) {
          const dx = Math.abs(f.x - (last.get(f.id) ?? f.x)); last.set(f.id, f.x);
          if (dx >= 6 && f.state !== "dodge" && f.state !== "hop" && f.state !== "attack") { const ps = (pops.get(f.id) ?? []).filter((q) => t - q < 60); ps.push(t); pops.set(f.id, ps); if (ps.length >= 5) { jitters++; pops.set(f.id, []); } }
        }
      }
    }
    expect(inside / frames).toBeLessThan(0.03); // a regression guard on 30 boardings (2.1% here); over 100 boardings it is 0.5% (D068)
    expect(jitters).toBeLessThanOrEqual(2); // (iron marines on crate stairs, faster parting of bodies inside each other: D068)
  }, 180000);

  // G3 pass 6: a crush never locks a man in a hurt pose, and its scrape is one sound, not a buzz
  it("no foe is held in a fresh hurt for half a second, and crush scrapes never buzz", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts"), { createBot, botInput } = await import("../src/sim/bot.ts");
    let held = 0, worstWindow = 0;
    for (const bot of [true, false]) for (const type of TYPES) for (let seed = 9000; seed < 9006; seed++) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), b = createBot("skilled", seed), p = w.player;
      const fresh = new Map<number, number>(), scr: number[] = [];
      for (let t = 0; t < 3600 && w.phase === "fight"; t++) {
        step(w, bot ? botInput(b, w) : 0); if (!bot) p.hp = 4;
        for (const f of w.foes) { const n = f.state === "hurt" && f.stateT <= 1 ? (fresh.get(f.id) ?? 0) + 1 : 0; fresh.set(f.id, n); if (n >= 30) held++; }
        for (const e of w.events) if (e.t === "scrape" && w.foes.some((f) => Math.abs(f.x - e.x) < 1)) scr.push(t);
        while (scr.length && t - scr[0]! >= 60) scr.shift();
        worstWindow = Math.max(worstWindow, scr.length);
      }
    }
    expect(held).toBe(0);
    expect(worstWindow).toBeLessThanOrEqual(6);
  }, 240000);
});
