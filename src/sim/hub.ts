// The hero's own ship at anchor, between voyages (GDD: hub). Nothing on it is explained: it is laid out so that using
// it teaches the controls. A sparring dummy stands on the main deck (his stick comes round slow and plain: guard,
// parry, the chain, the finisher; finished, he stands back up). Ratlines go up to the yard, and the ship's bell hangs
// there: to set sail the hero climbs and strikes it. A hatch with a crate stair drops into the hold and climbs back.
import { generateShip, DECK_Y } from "./shipgen.ts";
import { createWorld } from "./world.ts";
import { createFoe } from "./foe.ts";
import { groundBelow } from "./body.ts";
import { A } from "./actions.ts";
import type { World } from "./types.ts";
import { CHEST } from "../data/combat.ts";

export const HUB = {
  seed: 15, // the hull: a merchant with one yard on ratlines, one hatch and its stair, no deck gun
  dummyAft: 70, // px aft of where the hero stands up from the boat
  rise: 120, // frames a finished dummy lies on the planks before he is propped up again
  sailAfter: 60, // frames from the bell to weighing anchor
};

// sailIn: frames from the bell's ring until the ship is under way (the toll is heard out); sail: she is.
// chest: the old sea chest in the hold, its heirlooms (struck open, the choice is laid out); book: the ship's log on
// its lectern at the stern (stood at, its pages are open); shut: a voyage is kept, still to be sailed on, so the
// chest only rattles (an heirloom is for a new voyage). waiting: home from a lost voyage, he stands on the yard by the
// bell, and until he leaves it a jump (the press that brought him home) rings it as well as a blade does
export interface Hub {
  bell: { x: number; y: number; ring: number; swing: number }; dummyX: number; dummyY: number; downT: number; sailIn: number; sail: boolean;
  chest: { x: number; y: number; open: boolean; shake: number; swing: number; shut: boolean }; book: { x: number; y: number }; waiting: boolean;
}

/** The hero's blade on the old chest in the hold: it bursts open on the first stroke (its heirlooms are laid out). */
function strikeHeirlooms(w: World, p: World["player"], d: { reach: readonly [number, number]; height: readonly [number, number] }): void {
  const c = w.hub?.chest;
  if (!c || c.open || c.swing === p.swings) return;
  const rel = (c.x - p.x) * p.facing;
  if (rel < d.reach[0] - 9 || rel > d.reach[1] + 9 || p.y + d.height[0] > c.y || p.y + d.height[1] < c.y - 14) return;
  c.swing = p.swings; c.shake = 8;
  p.freeze = Math.max(p.freeze, CHEST.hitstop); // (the blade sticks a moment, as in any chest)
  // barred while a voyage is kept: a dull knock on the iron band, no lock to spring; else it bursts open
  if (c.shut) { w.events.push({ t: "chestShut", x: c.x, y: c.y - 8 }); return; }
  w.events.push({ t: "chestHit", x: c.x, y: c.y - 8, blows: 0 });
  c.open = true; w.events.push({ t: "chestOpen", x: c.x, y: c.y - 10 });
}

/** The hero's blade on the ship's bell (once a swing): it rings, and the ship weighs anchor. */
export function strikeBell(w: World, p: World["player"], d: { reach: readonly [number, number]; height: readonly [number, number] }): void {
  strikeHeirlooms(w, p, d);
  const b = w.hub?.bell;
  if (!b || b.swing === p.swings) return;
  const rel = (b.x - p.x) * p.facing;
  if (rel < d.reach[0] - 6 || rel > d.reach[1] + 6 || p.y + d.height[0] > b.y + 2 || p.y + d.height[1] < b.y - 16) return;
  ring(w);
  b.swing = p.swings;
}
function ring(w: World): void {
  const h = w.hub!; h.bell.ring = 40;
  if (h.sailIn === 0) h.sailIn = HUB.sailAfter;
  w.events.push({ t: "shipBell", x: h.bell.x, y: h.bell.y - 8 });
}

/** His own ship; `atBell`: stood on the yard by the bell, facing it (home from a lost voyage, one swing from the next). */
export function createHub(atBell = false, kept = false): World {
  const { level } = generateShip(HUB.seed, "merchant");
  const own = { ...level, barrels: [], cargo: [], chests: [], yards: [], spawns: [] }; // a clean deck: nothing to blow up, drop or loot
  const w = createWorld(HUB.seed, "dummy", own);
  w.endless = false;
  const yard = level.yards![0]!, d = w.foes[0]!;
  // his post: a flat stretch of the main deck aft of the boarding spot, a stride clear of any step or hatch either side
  const flat = (x: number) => [-24, -12, 0, 12, 24].every((o) => groundBelow(own, x + o, -60) === DECK_Y);
  d.x = [...Array(60).keys()].map((k) => level.playerStart + HUB.dummyAft + k * 4).find(flat) ?? level.playerStart + HUB.dummyAft;
  d.y = groundBelow(own, d.x, -60); d.onGround = true; d.facing = -1; d.brain.holdX = d.x;
  d.elite = true; // (his practice stroke is a signature: read it with a perfect parry, take it with the finisher)
  // the old chest stands on the hold floor at its far end from the stair; the log lies on its lectern by the stern
  const hold = level.holds![0]!, hatch = level.ship!.hatches[0]!;
  const chestX = Math.abs(hold.x0 - hatch.x0) > Math.abs(hold.x1 - hatch.x1) ? hold.x0 + 16 : hold.x1 - 16;
  const bookX = level.right - 40;
  w.hub = {
    bell: { x: Math.round((yard.x0 + yard.x1) / 2), y: yard.y, ring: 0, swing: -1 }, dummyX: d.x, dummyY: d.y, downT: 0, sailIn: 0, sail: false,
    chest: { x: chestX, y: groundBelow(own, chestX, hold.floor - 20), open: false, shake: 0, swing: -1, shut: kept }, book: { x: bookX, y: groundBelow(own, bookX, -60) }, waiting: atBell,
  };
  if (atBell) { const p = w.player; p.x = w.hub.bell.x - 18; p.y = yard.y; p.facing = 1; p.onGround = true; }
  return w;
}

/** One step of the hub: the dummy propped up again once finished; after the bell, the ship weighs anchor. */
export function stepHub(w: World, pressed = 0): void {
  const h = w.hub;
  if (!h) return;
  if (h.waiting) {
    const p = w.player;
    // (the jump that rings it lifts him off the yard this same step: it is the press, not where he now is, that counts)
    if (pressed & A.jump && h.sailIn === 0) { ring(w); h.waiting = false; }
    else if (p.y !== h.bell.y || Math.abs(p.x - h.bell.x) > 30) h.waiting = false; // (he has left the yard: a jump is a jump again)
  }
  if (h.bell.ring > 0) h.bell.ring--;
  if (h.chest.shake > 0) h.chest.shake--;
  if (h.sailIn > 0 && --h.sailIn === 0) h.sail = true;
  const d = w.foes[0];
  if (!d || d.state === "dead") {
    if (++h.downT >= HUB.rise) {
      const n = createFoe("dummy", w.nextId++, h.dummyX, h.dummyY);
      n.facing = -1; n.brain.holdX = h.dummyX;
      w.foes = [n]; h.downT = 0;
      w.events.push({ t: "appear", x: n.x, y: n.y });
    }
  }
  // he is a post: knocked or parried aside, he rocks back onto it
  if (d && d.state !== "dead" && d.onGround) { d.x += (h.dummyX - d.x) * 0.35; d.vx = 0; }
}
