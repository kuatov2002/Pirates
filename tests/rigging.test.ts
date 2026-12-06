import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { groundBelow } from "../src/sim/body.ts";
import { YARD, HEART } from "../src/data/combat.ts";
import { generateShip, DECK_Y } from "../src/sim/shipgen.ts";
import { SHIP_TYPES } from "../src/data/modules.ts";

const yardY = 132; // the duel deck's yard

function run(w: ReturnType<typeof createWorld>, frames: number, input = 0) {
  for (let i = 0; i < frames; i++) step(w, input);
}

describe("[Такелаж] yards come down", () => {
  it("a blade through the halyard at its pin drops the yard on the foe under it, not on the cutter", () => {
    const w = createWorld(1, "cook"), p = w.player;
    for (const f of w.foes) f.brain.passive = true;
    w.foes[0]!.x = 240; p.x = 150; p.facing = -1; // mid-span: too far from either end to get clear
    run(w, 2);
    step(w, A.light);
    run(w, 12);
    const yd = w.yards[0]!;
    expect(yd.state).toBe("cut");
    expect(w.level.platforms.some((q) => q.y === yardY)).toBe(true); // still rigged while it sags: the warning
    const hp = w.foes.map((f) => f.hp);
    run(w, YARD.warn + 40);
    expect(yd.state).toBe("down");
    expect(w.level.platforms.some((q) => q.y === yardY)).toBe(false);
    expect(w.level.anchors.some((a) => Math.abs(a.y - yardY) < 8)).toBe(false);
    w.foes.forEach((f, i) => expect(f.hp).toBeLessThanOrEqual(Math.max(0, hp[i]! - YARD.damageFoe)));
    expect(p.hp).toBe(4 * HEART);
    expect(w.cargo.every((c) => c.state === "gone")).toBe(true); // the slung crates came down with it
  });

  it("a foe near the end of a sagging yard reads its shadow and gets clear; one in the middle does not", () => {
    const w = createWorld(1, "deckhand,cook"), p = w.player;
    w.foes[0]!.x = 206; w.foes[1]!.x = 244;
    for (const f of w.foes) { f.brain.cooldown = 9999; f.brain.passive = true; } // practice dummies: they still run from a falling yard
    run(w, 2);
    p.x = 244; p.y = yardY; p.vy = 0; p.onGround = true; // up on the yard: the foes wait under him
    run(w, 30);
    const hp = w.foes.map((f) => f.hp);
    w.yards[0]!.state = "cut"; w.yards[0]!.t = 0;
    run(w, YARD.warn + 40);
    expect(w.foes[0]!.hp).toBe(hp[0]);
    expect(w.foes[1]!.hp).toBeLessThan(hp[1]!);
  });

  it("a pistol ball crossing the halyard parts it", () => {
    const w = createWorld(1, "deckhand"), p = w.player;
    w.foes[0]!.brain.passive = true; w.foes[0]!.x = 300; p.x = 60; p.facing = 1;
    run(w, 2);
    step(w, A.shoot);
    let cut = false;
    for (let i = 0; i < 60 && !cut; i++) { step(w, 0); cut = w.yards[0]!.state !== "up"; }
    expect(cut).toBe(true);
  });

  it("a hero standing on the yard falls with it and is not crushed by it", () => {
    const w = createWorld(1, "deckhand"), p = w.player;
    w.foes[0]!.brain.passive = true; w.foes[0]!.x = 400;
    run(w, 2);
    p.x = 240; p.y = yardY; p.vy = 0; p.onGround = true;
    run(w, 2);
    w.yards[0]!.state = "cut"; w.yards[0]!.t = YARD.warn - 1;
    run(w, 60);
    expect(p.y).toBeGreaterThan(yardY + 60);
    expect(p.hp).toBe(4 * HEART);
  });

  it("a deckhand at the pin brings the yard down on a hero under it; the hero who stays is crushed", () => {
    const w = createWorld(2, "deckhand"), p = w.player, f = w.foes[0]!;
    run(w, 2);
    p.x = 240; f.x = 140; f.brain.cooldown = 0;
    let target = -1;
    for (let i = 0; i < 60 && target < 0; i++) { step(w, 0); p.x = 240; if (f.state === "attack" && f.attack === "hookcut") target = f.brain.slingId; }
    expect(target).toBe(w.yards[0]!.id);
    for (let i = 0; i < 140 && w.yards[0]!.state !== "down"; i++) { step(w, 0); p.x = 240; }
    expect(w.yards[0]!.warn).toBe(YARD.foeWarn);
    expect(p.hp).toBe((4 - YARD.damagePlayer) * HEART);
  });

  it("the witch never drops a yard from across the deck, and no cutter drops one on a hero still reeling", () => {
    const w = createWorld(2, "storm-witch"), p = w.player, f = w.foes[0]!;
    run(w, 2);
    for (let i = 0; i < 400; i++) { step(w, 0); p.x = 240; f.x = 120; }
    expect(w.yards[0]!.state).toBe("up");
    const v = createWorld(2, "deckhand"), q = v.player, g = v.foes[0]!;
    run(v, 2);
    for (let i = 0; i < 200; i++) { step(v, 0); q.x = 240; g.x = 140; q.invuln = 30; }
    expect(v.yards[0]!.state).toBe("up");
  });

  it("a restart rigs the dropped yard again", () => {
    const w = createWorld(1, "deckhand");
    w.yards[0]!.state = "cut"; w.yards[0]!.t = YARD.warn - 1;
    run(w, 60);
    expect(w.level.platforms.some((q) => q.y === yardY)).toBe(false);
    w.player.hp = 0 * HEART; w.player.state = "dead"; w.phase = "dead";
    for (let i = 0; i < 400 && (w.phase as string) !== "fight"; i++) step(w, i % 2 ? A.jump : 0);
    expect(w.phase).toBe("fight");
    expect(w.yards[0]!.state).toBe("up");
    expect(w.level.platforms.some((q) => q.y === yardY)).toBe(true);
  });

  it("every yard aloft on a generated ship has a halyard to a pin on the bulwark, clear of the yard's own span", () => {
    for (const type of Object.keys(SHIP_TYPES)) for (let seed = 1; seed <= 20; seed++) {
      const { level } = generateShip(seed, type as keyof typeof SHIP_TYPES);
      const aloft = level.platforms.filter((q) => level.ship!.sections.some((s) => s.kind === "mast" && q.x0 >= s.x0 && q.x1 <= s.x1) && q.y < DECK_Y - 60);
      expect(level.yards!.length, `${type} ${seed}`).toBe(aloft.length);
      for (const yd of level.yards!) {
        expect(yd.pinX < yd.x0 - 4 || yd.pinX > yd.x1 + 4, `${type} ${seed} pin under its yard`).toBe(true);
        expect(yd.pinX).toBeGreaterThanOrEqual(level.left);
        expect(yd.pinX).toBeLessThanOrEqual(level.right);
      }
    }
  });

  it("a hook bitten into a ring on a falling yard lets go instead of pulling to another ring", () => {
    const w = createWorld(1, "deckhand"), p = w.player;
    w.foes[0]!.brain.passive = true; w.foes[0]!.x = 420;
    run(w, 2);
    p.x = 230; p.facing = -1;
    step(w, A.hook | A.up);
    let zipping = false;
    for (let i = 0; i < 40 && !zipping; i++) { step(w, 0); zipping = p.state === "zip"; }
    expect(zipping).toBe(true);
    w.yards[0]!.state = "cut"; w.yards[0]!.t = YARD.warn - 1;
    step(w, 0); // the yard drops at the end of this step
    expect(p.hook === null || p.hook.anchorIx < 0).toBe(true); // not left pointing at whatever ring now has its index
    step(w, 0);
    expect(p.state).not.toBe("zip");
  });
});

describe("the yard is no refuge (critic G2 pass 6, M6)", () => {
  const stillOnYard = (type: string, seed: number, frames: number) => {
    const w = createWorld(seed, type), p = w.player;
    for (let i = 0; i < 2; i++) step(w, 0);
    let dropped = -1, reached = -1;
    for (let i = 0; i < frames && w.phase === "fight"; i++) {
      if (dropped < 0 && w.yards[0]!.state === "up") { p.x = 240; p.y = 132; p.vx = 0; p.vy = 0; p.onGround = true; }
      step(w, 0);
      if (dropped < 0 && w.yards[0]!.state !== "up") dropped = i;
      if (reached < 0 && w.foes.some((f) => Math.abs(f.y - 132) < 1 && f.onGround)) reached = i;
    }
    return { dropped, reached };
  };
  it("a deckhand walks to the pin and drops a hero standing still on the yard within 6 s, on most seeds", () => {
    let n = 0;
    for (let s = 1; s <= 6; s++) { const r = stillOnYard("deckhand", 500 + s, 360); if (r.dropped >= 0) n++; }
    expect(n).toBeGreaterThanOrEqual(5);
  });
  it("a blade climbs the ratlines and comes onto the yard after him", () => {
    for (const type of ["duelist", "merchant-guard", "novice-flail"]) {
      const r = stillOnYard(type, 501, 900);
      expect(r.reached, type).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("critic G2 pass 7 fixes", () => {
  it("every foe type touches a hero standing still on the yard within 8 s on at least 5/6 seeds", async () => {
    const { ENEMIES } = await import("../src/data/enemies.ts");
    for (const t of Object.keys(ENEMIES).filter((k) => !k.endsWith("-bare") && ENEMIES[k]!.sea !== "home")) { // (the dummy on his post goes nowhere)
      let ok = 0;
      for (let s = 1; s <= 6; s++) {
        const w = createWorld(500 + s, t), p = w.player;
        step(w, 0);
        let touched = false;
        for (let i = 0; i < 480 && !touched; i++) {
          if (p.state === "move" && w.yards[0]!.state === "up") { p.x = 240; p.y = 132; p.vx = 0; p.vy = 0; p.onGround = true; }
          const hp = p.hp; step(w, 0);
          touched = p.hp < hp || w.yards[0]!.state !== "up" || p.y > 140;
        }
        if (touched) ok++;
      }
      expect(ok, t).toBeGreaterThanOrEqual(5);
    }
  });
  it("a hero mashing light at the head of the ratlines cannot bring a lone duellist to 0 in 30 s unhit", () => {
    for (let s = 1; s <= 4; s++) {
      const w = createWorld(500 + s, "duelist"), p = w.player;
      step(w, 0);
      let hit = false;
      for (let i = 0; i < 1800 && w.phase === "fight"; i++) {
        if (p.state === "move") { p.x = 205; p.y = 132; p.vx = 0; p.vy = 0; p.onGround = true; p.facing = -1; }
        const near = w.foes.some((f) => Math.abs(f.x - p.x) < 30 && f.state !== "dead");
        const hp = p.hp; step(w, near && i % 4 === 0 ? A.light : 0); if (p.hp < hp) hit = true;
      }
      expect(w.foes[0]!.hp > 0 || hit, `seed ${500 + s}`).toBe(true);
    }
  });
});

describe("critic G2 pass 8 fixes", () => {
  // the hero walks to the head of whichever ratlines are being climbed and strikes every 4 frames
  const masher = (type: string, seed: number, press: number) => {
    const w = createWorld(seed, type), p = w.player, heads = (w.level.shrouds ?? []).map((s) => s.x1);
    step(w, 0);
    let hit = false;
    for (let i = 0; i < 1800 && w.phase === "fight"; i++) {
      const climber = w.foes.find((f) => f.state === "climb");
      const at = climber ? heads[climber.brain.shroud]! : heads[0]!;
      if (p.state === "move") { p.x = at + (at < 240 ? 4 : -4); p.y = 132; p.vx = 0; p.vy = 0; p.onGround = true; p.facing = at < 240 ? -1 : 1; }
      const near = w.foes.some((f) => Math.abs(f.x - p.x) < 34 && f.state !== "dead");
      const hp = p.hp; step(w, near && i % 4 === 0 ? press : 0); if (p.hp < hp) hit = true;
    }
    return { killed: w.foes[0]!.hp <= 0 || w.foes[0]!.state === "dead", hit };
  };
  it("the head of the ratlines is no free kill: an adaptive masher, light or heavy, never kills unhit", () => {
    for (const type of ["duelist", "novice-flail", "monk-bell"]) for (const press of [A.light, A.heavy]) for (let s = 1; s <= 6; s++) {
      const r = masher(type, 500 + s, press);
      expect(!r.killed || r.hit, `${type} seed ${500 + s} ${press === A.light ? "light" : "heavy"}`).toBe(true);
    }
  });
  it("the monk and the shade reach a still hero anywhere on the yard", () => {
    for (const type of ["monk-bell", "fog-shade"]) for (const x of [206, 240, 274]) {
      let ok = 0;
      for (let s = 1; s <= 6; s++) {
        const w = createWorld(500 + s, type), p = w.player;
        step(w, 0);
        let touched = false;
        for (let i = 0; i < 600 && !touched; i++) {
          if (p.state === "move") { p.x = x; p.y = 132; p.vx = 0; p.vy = 0; p.onGround = true; }
          const hp = p.hp; step(w, 0); touched = p.hp < hp;
        }
        if (touched) ok++;
      }
      expect(ok, `${type} at ${x}`).toBeGreaterThanOrEqual(5);
    }
  });
  it("no spot on a raised deck is a refuge: every whole x on both decks is reached by a blade within 8 s", () => {
    for (const deck of [{ x0: 24, x1: 100 }, { x0: 380, x1: 456 }]) for (let x = deck.x0 + 2; x <= deck.x1 - 2; x++) {
      const w = createWorld(501, "duelist"), p = w.player;
      step(w, 0);
      let touched = false;
      for (let i = 0; i < 480 && !touched; i++) {
        if (p.state === "move") { p.x = x; p.y = 200; p.vx = 0; p.vy = 0; p.onGround = true; }
        const hp = p.hp; step(w, 0); touched = p.hp < hp;
      }
      expect(touched, `hero at ${x}`).toBe(true);
    }
  });
  it("the gunner touches a still hero beside his gun, from his spawn at the breech", () => {
    for (let x = 380; x <= 410; x += 2) {
      const w = createWorld(501, "chainshot-gunner"), p = w.player;
      step(w, 0);
      let touched = false;
      for (let i = 0; i < 900 && !touched; i++) { if (p.state === "move") { p.x = x; p.y = 200; p.vx = 0; p.vy = 0; p.onGround = true; } const hp = p.hp; step(w, 0); touched = p.hp < hp; }
      expect(touched, `hero at ${x}`).toBe(true);
    }
  });
  it("a toll wave never rolls on over air: it ends where its planks end", () => {
    const w = createWorld(501, "monk-bell"), p = w.player, f = w.foes[0]!;
    step(w, 0);
    p.x = 60; f.x = 240; f.y = 132; f.onGround = true; f.brain.cooldown = 1e9; // the monk on the yard
    startFoeAttack(w, f, "toll");
    for (let i = 0; i < 120; i++) {
      step(w, 0);
      for (const b of w.bullets.filter((q) => q.kind === "wave")) expect(Math.abs(groundBelow(w.level, b.x, b.y + 3) - (b.y + 4))).toBeLessThanOrEqual(1);
    }
  });
  it("a vault strike is a parryable light blow: a hero parrying on the hand-on-the-yard beat is never hit by it", () => {
    for (const type of ["duelist", "merchant-guard", "novice-flail", "marine-officer", "monk-bell", "fog-shade", "iron-marine", "deckhand"]) for (let s = 1; s <= 10; s++) {
      const w = createWorld(600 + s, type), p = w.player, f = w.foes[0]!, heads = (w.level.shrouds ?? []).map((q) => q.x1);
      step(w, 0);
      let vaults = 0, hitByVault = false;
      for (let i = 0; i < 900 && w.phase === "fight"; i++) {
        const climber = w.foes.find((o) => o.state === "climb"), at = climber ? heads[climber.brain.shroud]! : heads[0]!;
        if (p.state === "move") { p.x = at + (at < 240 ? 4 : -4); p.y = 132; p.vx = 0; p.vy = 0; p.onGround = true; p.facing = at < 240 ? -1 : 1; }
        const vaulting = f.state === "attack" && f.brain.vault;
        if (vaulting && f.stateT === 1) vaults++;
        const hp = p.hp;
        step(w, vaulting && f.stateT === 2 ? A.parry : 0);
        if (p.hp < hp && f.brain.vault && f.state === "attack") hitByVault = true;
      }
      expect(hitByVault, `${type} seed ${600 + s} (${vaults} vaults)`).toBe(false);
    }
  });
  it("a vault strike takes its turn: in the trios none lands within the scheduler's gap of another foe's blow", async () => {
    const { TOKENS } = await import("../src/data/enemies.ts");
    let vaults = 0, clashes = 0;
    for (const crew of ["deckhand,musketeer", "cook,merchant-guard,deckhand", "monk-bell,fog-shade,novice-flail", "marine-officer,grenadier,iron-marine"]) for (let s = 1; s <= 20; s++) {
      const w = createWorld(700 + s, crew), p = w.player;
      step(w, 0);
      for (let i = 0; i < 1500 && w.phase === "fight"; i++) {
        if (p.state === "move") { p.x = 240; p.y = 132; p.vx = 0; p.vy = 0; p.onGround = true; }
        step(w, 0); if (p.hp <= 1) p.hp = 4;
        for (const f of w.foes) if (f.state === "attack" && f.brain.vault && f.stateT === 1) {
          vaults++;
          const at = w.tick + 7;
          if (w.impacts.some((m) => m.foe !== f.id && Math.abs(m.tick - at) < TOKENS.impactGap)) clashes++;
        }
      }
    }
    expect(vaults).toBeGreaterThan(20);
    expect(clashes).toBe(0);
  });
  it("torn off the ratlines twice, a climber hits the deck broken and can be finished at the foot", () => {
    for (const type of ["duelist", "merchant-guard", "novice-flail", "marine-officer", "monk-bell", "iron-marine", "fog-shade"]) for (let s = 1; s <= 6; s++) {
      const w = createWorld(800 + s, type), p = w.player, f = w.foes[0]!, heads = (w.level.shrouds ?? []).map((q) => q.x1);
      step(w, 0);
      let tears = 0, staggered = false, was = f.state;
      for (let i = 0; i < 2400 && !staggered && w.phase === "fight"; i++) {
        const at = f.state === "climb" ? heads[f.brain.shroud]! : heads[0]!;
        if (p.state === "move") { p.x = at + (at < 240 ? 4 : -4); p.y = 132; p.vx = 0; p.vy = 0; p.onGround = true; p.facing = at < 240 ? -1 : 1; }
        const reach = f.state === "climb" && Math.abs(f.x - p.x) < 30 && Math.abs(f.y - p.y) < 30;
        step(w, reach && i % 4 === 0 ? A.heavy : 0); if (p.hp <= 1) p.hp = 4;
        if (was === "climb" && f.state !== "climb" && f.state !== "move") tears++;
        if (tears >= 2 && f.state === "stagger") staggered = true;
        was = f.state;
      }
      if (tears >= 2) expect(staggered, `${type} seed ${800 + s}`).toBe(true);
    }
  });
  it("a toll wave ends at the rail: it never runs out over the sea", () => {
    for (let s = 1; s <= 10; s++) {
      const w = createWorld(900 + s, "monk-bell"), f = w.foes[0]!;
      step(w, 0);
      f.x = 40 + s * 3; f.brain.cooldown = 1e9; w.player.x = 300;
      startFoeAttack(w, f, "toll");
      for (let i = 0; i < 120; i++) { step(w, 0); for (const b of w.bullets.filter((q) => q.kind === "wave")) { expect(b.x).toBeGreaterThanOrEqual(w.level.left); expect(b.x).toBeLessThanOrEqual(w.level.right); } }
    }
  });
});

describe("a slung crate on a generated ship", () => {
  it("drops onto the deck under it, not through the planks to the level's floor line, and crushes only who stands there", () => {
    let w: ReturnType<typeof createWorld> | null = null;
    for (let s = 1; s < 200 && !w; s++) {
      for (const type of ["merchant", "cog", "warship"] as const) {
        const { level } = generateShip(s, type), v = createWorld(s, "deckhand", level), c = v.cargo[0];
        if (c && groundBelow(v.level, c.x, c.y) < v.level.floorY - 8) { w = v; break; }
      }
    }
    expect(w).not.toBeNull();
    const v = w!, c = v.cargo[0]!, deck = groundBelow(v.level, c.x, c.y), p = v.player;
    for (const f of v.foes) { f.brain.passive = true; f.x = c.x + 200; }
    p.x = c.x; p.y = deck; p.vy = 0; p.onGround = true;
    c.state = "falling";
    let landed = -1;
    for (let i = 0; i < 120 && landed < 0; i++) { step(v, 0); if ((c.state as string) === "gone") landed = c.y; }
    expect(landed).toBe(deck);
    expect(p.hp).toBeLessThan(4 * HEART);
  });
});
