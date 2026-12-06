import { describe, it, expect } from "vitest";
import { HEALTH } from "../src/data/combat.ts";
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
          hurt = p.hp < hp || w.events.some((e) => e.t === "yardCut"); p.hp = HEALTH.player;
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
        step(w, 0); p.hp = HEALTH.player;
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
        step(w, 0); p.hp = HEALTH.player;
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

  // G3 pass 7: overlap and pops are asserted together (one can be bought with the other), over 100 bot boardings
  it("over 100 skilled-bot boardings bodies are rarely inside each other, never snap, never swap sides back and forth", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts"), { createBot, botInput } = await import("../src/sim/bot.ts");
    const MOVES = ["hop", "dodge", "pulled", "attack"], HERO_MOVES = ["dodge", "roll", "dash"];
    let frames = 0, inside = 0, heroSnaps = 0, foePops = 0, flipRuns = 0, jitters = 0;
    for (const type of TYPES) for (let seed = 9000; seed < 9020; seed++) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), b = createBot("skilled", seed), p = w.player;
      const was = new Map<number, { x: number; state: string; onGround: boolean; d: number }>(), pops = new Map<number, number[]>();
      let px = p.x, pGround = p.onGround, flips = 0;
      const pop = (id: number, t: number) => { const ps = (pops.get(id) ?? []).filter((q) => t - q < 60); ps.push(t); pops.set(id, ps); if (ps.length === 5) jitters++; };
      for (let t = 0; t < 3 * 3600 && w.phase === "fight"; t++) {
        step(w, botInput(b, w)); frames++;
        if (p.state === "dead") break;
        // inside: grounded, centres closer than half the narrower body, within 16 px of height
        if (p.onGround && w.foes.some((f) => f.state !== "dead" && !f.over && f.onGround && Math.abs(f.x - p.x) < Math.min(p.w, f.w) / 2 && Math.abs(f.y - p.y) <= 16)) inside++;
        // a snap: the hero grounded both frames moves 6+ px sideways in one frame, not by his own dodge
        if (p.onGround && pGround && Math.abs(p.x - px) >= 6 && !HERO_MOVES.includes(p.state)) { heroSnaps++; pop(-1, t); }
        let flip = false;
        for (const f of w.foes) {
          const q = was.get(f.id), d = f.x - p.x;
          // a pop: a grounded foe moves 6+ px sideways in one frame, not in his own hop, dodge, pull or blow
          if (q && q.onGround && f.state !== "dead" && !MOVES.includes(f.state) && !MOVES.includes(q.state) && Math.abs(f.x - q.x) >= 6) { foePops++; pop(f.id, t); }
          // a swap: hero and foe on one footing trade sides by 6+ px in a frame
          if (q && f.state !== "dead" && f.onGround && p.onGround && Math.abs(f.y - p.y) < 1 && !["hop", "dodge", "pulled"].includes(f.state) && !HERO_MOVES.includes(p.state) && Math.sign(q.d) !== Math.sign(d) && Math.abs(q.d - d) >= 6) flip = true;
          was.set(f.id, { x: f.x, state: f.state, onGround: f.onGround, d });
        }
        flips = flip ? flips + 1 : 0;
        if (flips === 3) flipRuns++; // a flip-flop: swapped back and forth three frames running
        px = p.x; pGround = p.onGround;
      }
    }
    const perMin = (n: number) => (n / frames) * 3600;
    expect(inside / frames).toBeLessThanOrEqual(0.01); // 0.27% here (D071)
    expect(perMin(heroSnaps)).toBeLessThanOrEqual(1); // 0.2
    expect(perMin(foePops)).toBeLessThanOrEqual(3); // 1.0
    expect(flipRuns).toBe(0);
    expect(jitters).toBeLessThanOrEqual(1); // five pops in a second by one body, the hero counted
  }, 600000);

  // G3 pass 6: a crush never locks a man in a hurt pose, and its scrape is one sound, not a buzz
  it("no foe is held in a fresh hurt for half a second, and crush scrapes never buzz", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts"), { createBot, botInput } = await import("../src/sim/bot.ts");
    let held = 0, worstWindow = 0;
    for (const bot of [true, false]) for (const type of TYPES) for (let seed = 9000; seed < 9006; seed++) {
      const { level } = generateShip(seed, type);
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), b = createBot("skilled", seed), p = w.player;
      const fresh = new Map<number, number>(), scr: number[] = [];
      for (let t = 0; t < 3600 && w.phase === "fight"; t++) {
        step(w, bot ? botInput(b, w) : 0); if (!bot) p.hp = HEALTH.player;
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

describe("standoffs at the bow (G3 critic pass 7)", () => {
  it("a grenadier never stands still and idle 40-56 px from a standing hero for 2 s: he backs out of his blast or closes to the hanger", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts");
    let boardings = 0, worst = 0;
    for (const type of ["warship", "fireship"] as const) for (let seed = 9000; seed < 9040; seed++) {
      const { level } = generateShip(seed, type), crew = shipCrew(seed, type, level.spawns!.length);
      if (!crew.includes("grenadier")) continue;
      boardings++;
      const w = createWorld(seed, crew.join(","), level), p = w.player, run = new Map<number, number>();
      for (let t = 0; t < 3600 && w.phase === "fight"; t++) {
        const hp = p.hp; step(w, 0); p.hp = Math.max(hp, p.hp);
        for (const f of w.foes) {
          if (f.type !== "grenadier" || f.state === "dead") continue;
          const d = Math.abs(f.x - p.x), still = Math.abs(f.y - p.y) < 2 && f.onGround && p.onGround && d >= 40 && d <= 56 && f.state === "move" && Math.abs(f.vx) < 0.05;
          const n = still ? (run.get(f.id) ?? 0) + 1 : 0; run.set(f.id, n); worst = Math.max(worst, n);
        }
      }
    }
    expect(boardings).toBeGreaterThan(30);
    expect(worst).toBeLessThan(120);
  }, 240000);
  it("an idle hero on the bow's small platform is reached and hurt within 20 s on every ship that has one", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts");
    let ships = 0, late = 0;
    for (const type of ["merchant", "warship", "fireship", "ghost"] as const) for (let seed = 5000; seed < 5060; seed++) {
      const { level } = generateShip(seed, type), plat = level.platforms.find((q) => q.x0 === 50 && q.x1 === 90);
      if (!plat) continue;
      ships++;
      const w = createWorld(seed, shipCrew(seed, type, level.spawns!.length).join(","), level), p = w.player, x = (plat.x0 + plat.x1) / 2;
      let hurt = false;
      for (let t = 0; t < 1200 && !hurt && w.phase === "fight"; t++) {
        if (p.state === "move") { p.x = x; p.y = plat.y; p.vx = 0; p.vy = 0; p.onGround = true; }
        const hp = p.hp; step(w, 0); hurt = p.hp < hp || p.state === "hurt"; p.hp = Math.max(hp, p.hp);
      }
      if (!hurt) late++;
    }
    expect(ships).toBeGreaterThan(60);
    expect(late).toBe(0);
  }, 240000);
  it("a warship's gun has its crew's place on whole planks, and no gunner stands 20 s by a silent gun at an idle hero", async () => {
    const { shipCrew } = await import("../src/sim/shipgen.ts");
    let guns = 0, statues = 0;
    for (let seed = 9000; seed < 9200; seed++) {
      const { level } = generateShip(seed, "warship"), c = level.cannon, g = c && { ...c, y: c.y ?? level.floorY };
      if (!g) continue;
      guns++;
      const place = g.x - g.facing * 16;
      for (const x of [place - 6, place, place + 6]) expect(Math.abs(groundBelow(level, x, g.y - 1) - g.y)).toBeLessThan(0.5);
      if (seed >= 9040) continue; // the long run on the first 40
      const w = createWorld(seed, shipCrew(seed, "warship", level.spawns!.length).join(","), level), p = w.player, still = new Map<number, number>();
      let silent = 0;
      for (let t = 0; t < 3600 && w.phase === "fight"; t++) {
        const hp = p.hp; step(w, 0); p.hp = Math.max(hp, p.hp);
        silent = w.events.some((e) => e.t === "cannon") ? 0 : silent + 1;
        for (const f of w.foes) {
          const n = f.state === "move" && Math.abs(f.vx) < 0.05 && Math.abs(f.x - place) < 12 && Math.abs(f.y - g.y) < 2 ? (still.get(f.id) ?? 0) + 1 : 0;
          still.set(f.id, n);
          if (n >= 1200 && silent >= 1200) { statues++; still.set(f.id, -1e9); }
        }
      }
    }
    expect(guns).toBeGreaterThan(150);
    expect(statues).toBe(0);
  }, 240000);
});
