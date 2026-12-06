// The Baltic flagship (GDD: a ship-level boss in three phases). A mortar on her quarterdeck lobs shells on the deck
// where the hero stands (each landing marked on the planks for its whole flight); kill the two men who serve it and
// the linstock one of them drops lands on its powder: the blast holes a hold, she heels and floods, and her crew fight
// on the slope. When only her admiral is left on his feet he draws (he has stood on his quarterdeck giving orders, and
// fights before then only if he is wounded). He has two blows worth taking. All deterministic: the world's PRNG.
import { BOSS } from "../data/combat.ts";
import { next } from "./rng.ts";
import { groundBelow } from "./body.ts";
import { explodeAt } from "./props.ts";
import { breachAt } from "./water.ts";
import { upThroughHatch } from "./battery.ts";
import { DECK_Y } from "./shipgen.ts";
import { enemyType } from "../data/enemies.ts";
import type { World, Boss } from "./types.ts";

/** Set the flagship's battery and her admiral on a generated ship: the mortar and its powder on the raised deck at
 * her stern, the mortar crew (the first two of `crewIds`) beside it, the admiral behind them. */
export function rigFlagship(w: World): void {
  const L = w.level, raised = L.solids.filter((s) => s.y0 < L.floorY - 60 && s.y1 >= s.y0 + 10 && s.x1 - s.x0 >= 60).sort((a, b) => b.x1 - a.x1)[0];
  const deck = raised ?? { x0: L.right - 140, x1: L.right - 20, y0: groundBelow(L, L.right - 80, 0) };
  const mx = Math.round(deck.x0 + (deck.x1 - deck.x0) * 0.3), y = deck.y0;
  const admiral = w.foes.find((f) => f.type === "admiral")!, crew = w.foes.filter((f) => f !== admiral).slice(0, 2);
  crew.forEach((f, i) => { f.x = mx + (i ? 18 : -18); f.y = y; f.onGround = true; f.brain.holdX = f.x; }); // one each side of it
  // the admiral aft of the mortar, on the uppermost footing there (the poop, where she has one), where a body stands
  // clear of any cabin or rail, well out of the powder's blast
  const top = (x: number) => groundBelow(L, x, -60);
  const fits = (x: number) => { const fy = top(x); return fy <= y && !L.solids.some((s) => s.x0 + 2 < x + 8 && s.x1 - 2 > x - 8 && s.y0 < fy - 0.5 && s.y1 > fy - 43); };
  admiral.x = [...Array(40).keys()].map((k) => L.right - 14 - k * 4).find((x) => x >= mx + 30 && fits(x)) ?? mx + 30; admiral.y = top(admiral.x); admiral.onGround = true; admiral.facing = -1; // clear of the powder's blast
  admiral.brain.passive = true; admiral.brain.holdX = admiral.x; admiral.brain.rope = true; // (held at his place aloof: no heel or shove carries him into the fight before his phase)
  w.boss = { phase: 1, mortar: { x: mx, y, facing: -1 }, powder: { x: mx - 20, y }, shells: [], nextShell: w.tick + BOSS.firstShell, crew: crew.map((f) => f.id), admiral: admiral.id, blowAt: -1, posts: crew.map((f) => f.x), coverT: 0, crewDown: false };
}

export function stepBoss(w: World): void {
  const b = w.boss;
  if (!b) return;
  const p = w.player, admiral = w.foes.find((f) => f.id === b.admiral);
  // shells in flight: down where they were laid, bursting like a powder barrel
  for (const s of b.shells) {
    if (++s.t === Math.round(s.flight * 0.55)) w.events.push({ t: "whistle", x: s.tx, y: s.ty }); // over the top of its arc, coming down
    // (a shell bursts on her planks: it does not hole her; the powder room going up is what does, the turn of the fight)
    if (s.t >= s.flight) explodeAt(w, s.tx, s.ty - 9, BOSS.shellDamage, false);
  }
  b.shells = b.shells.filter((s) => s.t < s.flight);
  if (b.phase === 1) {
    // a hero who keeps below decks is out of the shells' reach: after a while the mortarmen leave the mortar and come
    // down for him, and go back to it once he has been out on the open deck as long (below decks was no refuge from
    // her crew; ducking in and out of a hatch does not send them to and fro)
    const covered = p.state !== "dead" && groundBelow(w.level, p.x, -60) < p.y - 4;
    b.coverT = covered ? Math.min(BOSS.coverLeave + 1, b.coverT + 1) : Math.max(0, b.coverT - 1);
    if (b.coverT > BOSS.coverLeave) b.crewDown = true;
    else if (b.coverT === 0) b.crewDown = false;
    b.crew.forEach((id, i) => { const f = w.foes.find((o) => o.id === id); if (f) f.brain.holdX = b.crewDown ? -1 : b.posts[i]!; });
    const served = w.foes.some((f) => b.crew.includes(f.id) && f.state !== "dead" && Math.abs(f.x - b.mortar.x) < BOSS.serveDist && Math.abs(f.y - b.mortar.y) < 4 && f.state !== "hurt" && f.state !== "stagger");
    if (served && w.tick >= b.nextShell && p.state !== "dead" && w.phase === "fight") {
      // laid on where the hero stands now: a step or two off it and it misses; it comes down out of the sky, so it
      // bursts on the uppermost planks there (below decks he is under cover from it, not from her crew)
      const tx = p.x + (next(w.rng) * 2 - 1) * BOSS.spread, ty = groundBelow(w.level, tx, -60);
      b.shells.push({ tx, ty, t: 0, flight: BOSS.flight });
      w.events.push({ t: "mortar", x: b.mortar.x, y: b.mortar.y - 12, tx, ty });
      b.nextShell = w.tick + BOSS.every;
    }
    // the mortar's men down: the linstock falls on the powder
    if (b.blowAt < 0 && b.crew.every((id) => w.foes.find((f) => f.id === id)?.state === "dead")) {
      b.blowAt = w.tick + BOSS.linstock;
      w.events.push({ t: "fizzle", x: b.powder.x, y: b.powder.y - 6 });
    }
    if (b.blowAt >= 0 && w.tick >= b.blowAt) {
      explodeAt(w, b.powder.x, b.powder.y - 9);
      // the blast goes down through her: the hold nearest the stern is holed wide and she settles by it
      const hold = [...w.floods].sort((a, c) => Math.abs((a.x0 + a.x1) / 2 - b.powder.x) - Math.abs((c.x0 + c.x1) / 2 - b.powder.x))[0];
      if (hold) breachAt(w, Math.max(hold.x0 + 4, Math.min(hold.x1 - 4, b.powder.x)), hold.floor - 8, true);
      b.phase = 2;
      // she settles by the stern and the sea comes in over her waist at that end, against the quarterdeck: it rises on
      // a clock, wading-deep then deeper, and the fight is pushed up her slope (the lesson: keep to the high side)
      const dir = Math.sign(b.powder.x - (w.level.left + w.level.right) / 2) || 1;
      let step = b.powder.x;
      for (let k = 0; k < 120 && Math.abs(groundBelow(w.level, step, -60) - DECK_Y) > 1; k++) step -= dir * 4;
      const x0 = dir > 0 ? Math.max(w.level.left + 40, step - BOSS.seaReach) : step, x1 = dir > 0 ? step : Math.min(w.level.right - 40, step + BOSS.seaReach);
      w.floods.push({ x0, x1, top: DECK_Y - 70, floor: DECK_Y, level: DECK_Y - BOSS.seaFirst, rate: BOSS.seaRate, breachX: step, t: 0, capTo: DECK_Y - BOSS.seaDepth });
      w.events.push({ t: "seaSplash", x: step, y: DECK_Y - 4, kind: "foe" });
      // her crew below come up out of the holed ship to fight on her slope (the lesson of the heeling deck)
      // (up the forward hatches, on her high side: they come down the slope at the hero, through the water if he waits in it)
      for (let i = 0; i < BOSS.crew; i++) upThroughHatch(w, i % 2 ? "merchant-guard" : "deckhand", i, b.powder.x - Math.sign(b.powder.x - (w.level.left + w.level.right) / 2) * 400);
    }
  }
  // her crew down (or her admiral wounded): he draws
  if (admiral && admiral.state !== "dead" && admiral.brain.passive) {
    const alone = w.foes.every((f) => f === admiral || f.state === "dead"), hurt = admiral.hp < enemyType(admiral.type).hp;
    if ((b.phase === 2 && alone) || hurt) {
      admiral.brain.passive = false; admiral.brain.rope = false; admiral.brain.holdX = -1; admiral.brain.cooldown = Math.max(admiral.brain.cooldown, BOSS.drawBeat);
      admiral.brain.script = [...(enemyType(admiral.type).shows ?? [])]; // he shows his hand: the anchor, then the squall
      b.phase = 3;
      w.events.push({ t: "horn", x: admiral.x, y: admiral.y - 40 });
    }
  }
}

export type { Boss };
