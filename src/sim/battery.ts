// The Strait flagship (GDD: a ship-level boss in three phases), a man-of-war in a gale. 1, the battery: her deck gun
// worked by two gunners held at it, low roundshot along the planks (jump it) and high chainshot (stay down) by turns.
// 2, the loose gun: with both gunners down its breeching parts and it rolls with the deck as she heaves, crushing
// whoever is on the planks in its path (jump it, keep uphill of it, or bring her marines into its way), while two
// iron marines climb up through her hatches. 3, the commodore: when the last of them is down the gun goes over the
// side at the next rail it reaches and he draws. He has two blows worth taking. Deterministic: no PRNG here.
import { BATTERY, STORM, GUN } from "../data/combat.ts";
import { groundBelow, standsAt, setState, approach } from "./body.ts";
import { createFoe, startFoeAttack } from "./foe.ts";
import { hurtPlayer, hurtFoe } from "./combat.ts";
import { DECK_Y } from "./shipgen.ts";
import type { World, Foe } from "./types.ts";

/** The gun's crew at its breech, held there; the commodore aft and aloof. */
export function rigBattery(w: World): void {
  const L = w.level, g = w.gun!, commodore = w.foes.find((f) => f.type === "commodore")!, crew = w.foes.filter((f) => f.type === "chainshot-gunner").slice(0, 2);
  crew.forEach((f, i) => {
    const x = [g.x - g.facing * (16 + i * 18), g.x - g.facing * 16 + (i ? 20 : 0)].find((px) => standsAt(L, px, g.y, f.w, f.h)) ?? g.x - g.facing * 16;
    f.x = x; f.y = g.y; f.onGround = true; f.brain.holdX = x; f.brain.rope = true; f.facing = g.facing as 1 | -1;
  });
  const top = (px: number) => groundBelow(L, px, -60);
  commodore.x = [...Array(40).keys()].map((k) => L.right - 14 - k * 4).find((px) => standsAt(L, px, top(px), commodore.w, commodore.h)) ?? L.right - 30;
  commodore.y = top(commodore.x); commodore.onGround = true; commodore.facing = -1; commodore.brain.passive = true;
  w.battery = { phase: 1, gunners: crew.map((f) => f.id), marines: [], commodore: commodore.id, hit: {}, nextShot: w.tick + BATTERY.firstShot, high: false };
}

export function stepBattery(w: World): void {
  const b = w.battery, g = w.gun;
  if (!b || !g) return;
  const alive = (id: number) => { const f = w.foes.find((o) => o.id === id); return f && f.state !== "dead" ? f : undefined; };
  // the battery on its beat: a gunner at the breech swings the gun round to the hero if he is behind it, then fires,
  // low along the planks and high by turns (each with the gun's own windup for its tell)
  if (b.phase === 1 && w.phase === "fight" && w.tick >= b.nextShot) {
    const crew = b.gunners.map(alive).find((f) => f && f.state === "move" && Math.abs(f.x - f.brain.holdX) < 10);
    if (crew && g.turn === 0) {
      if (Math.sign(w.player.x - g.x) !== g.facing) { g.turn = GUN.turnFrames; w.events.push({ t: "gunTurn", x: g.x, y: g.y }); b.nextShot = w.tick + GUN.turnFrames + 4; }
      else { crew.facing = g.facing as 1 | -1; startFoeAttack(w, crew, b.high ? "chainshot" : "roundshot"); b.high = !b.high; b.nextShot = w.tick + BATTERY.beat; }
    } else b.nextShot = w.tick + 10;
  }
  if (b.phase === 1 && b.gunners.every((id) => !alive(id))) {
    // the last of her gunners down: the breeching parts and the gun is loose; her marines come up from below
    b.phase = 2; g.loose = true; g.vx = 0; g.rolled = 0;
    w.events.push({ t: "ropeCut", x: g.x, y: g.y - 10 });
    for (let i = 0; i < BATTERY.marines; i++) { const f = climbUp(w, i); if (f) b.marines.push(f.id); }
  }
  if (g.loose && !g.over) roll(w, g, b);
  if (b.phase === 2 && w.foes.every((f) => f.id === b.commodore || f.state === "dead")) b.phase = 3;
  const c = alive(b.commodore);
  if (c && c.brain.passive && b.phase === 3) {
    c.brain.passive = false; c.brain.cooldown = Math.max(c.brain.cooldown, 40);
    c.brain.script = ["rod", "stance"]; // he shows his hand: the storm called down, then the steel held up
    w.events.push({ t: "horn", x: c.x, y: c.y - 40 });
  }
}

/** The loose gun: it gathers way downhill as she heaves, rebounds off a wall or a hatch's edge, crushes whoever is
 * on the planks in its way, and in the commodore's phase goes over the side at the next rail it reaches. */
function roll(w: World, g: NonNullable<World["gun"]>, b: NonNullable<World["battery"]>): void {
  const L = w.level, s = Math.max(-1, Math.min(1, w.heel.angle / STORM.swell));
  // (the commodore's phase: she lists hard, and the gun runs for the nearer end and over it: the duel is his)
  const out = b.phase === 3 ? (g.x - L.left < L.right - g.x ? -1 : 1) : 0;
  g.vx = approach(g.vx ?? 0, out ? out * BATTERY.rollTop * 1.5 : s * BATTERY.rollTop, out ? BATTERY.rollAccel * 3 : BATTERY.rollAccel);
  const nx = g.x + g.vx!, half = 11;
  const wall = L.solids.some((q) => nx + half > q.x0 && nx - half < q.x1 && q.y0 < g.y - 1 && q.y1 > g.y - 14);
  const edge = Math.abs(groundBelow(L, nx + Math.sign(g.vx!) * half, g.y - 2) - g.y) > 1;
  const rail = nx < L.left + half || nx > L.right - half;
  // (bound for the rail in his phase, a wall or a hatch on the way only checks it a moment)
  if (out && (wall || edge) && !rail) { g.vx = 0; g.x += out * 2; return; }
  if (rail && b.phase === 3) { g.over = true; g.x = nx; w.events.push({ t: "seaSplash", x: nx, y: g.y, kind: "foe" }); return; }
  if (wall || edge || rail) {
    if (Math.abs(g.vx!) > 0.4) w.events.push({ t: "barrelThud", x: g.x, y: g.y });
    g.vx = -g.vx! * BATTERY.bounce;
    return;
  }
  const before = Math.floor((g.rolled ?? 0) / 16);
  g.x = nx; g.rolled = (g.rolled ?? 0) + Math.abs(g.vx!);
  if (Math.floor(g.rolled / 16) > before && Math.abs(g.vx!) > 0.3) w.events.push({ t: "barrelRoll", x: g.x, y: g.y, speed: Math.min(1, Math.abs(g.vx!) / BATTERY.rollTop) });
  if (Math.abs(g.vx!) < BATTERY.crushSpeed) return;
  // over a man on these planks: the hero on his feet (in the air, it goes under him), any foe
  const dir = Math.sign(g.vx!), p = w.player, fresh = (id: number) => (b.hit[id] ?? -1e9) < w.tick - 40;
  if (p.state !== "dead" && p.onGround && Math.abs(p.y - g.y) < 4 && Math.abs(p.x - g.x) < half + p.w / 2 && fresh(p.id) && p.invuln === 0) {
    b.hit[p.id] = w.tick; hurtPlayer(w, p, BATTERY.crushHero, dir * 4, { x: p.x, y: p.y - 10 }, true);
  }
  for (const f of w.foes) if (f.state !== "dead" && f.onGround && Math.abs(f.y - g.y) < 4 && Math.abs(f.x - g.x) < half + f.w / 2 && fresh(f.id) && f.id !== b.commodore) {
    b.hit[f.id] = w.tick; hurtFoe(w, f, BATTERY.crushFoe, BATTERY.crushPosture, dir * 4, { x: f.x, y: f.y - 10 }, true, 8);
  }
}

/** An iron marine up through one of her hatches (the i-th from the gun), climbing out onto the planks beside it;
 * with no hatch, up her side at the stern. */
function climbUp(w: World, i: number): Foe | undefined {
  const L = w.level, hs = (L.ship?.hatches ?? []).map((h) => (h.x0 + h.x1) / 2), g = w.gun!;
  const spots = [...hs.sort((a, c) => Math.abs(a - g.x) - Math.abs(c - g.x)).flatMap((hx) => [hx - 30, hx + 30]), L.right - 40, L.left + 40];
  const at = spots.filter((x) => standsAt(L, x, DECK_Y, 17, 42))[i] ?? spots.find((x) => standsAt(L, x, DECK_Y, 17, 42));
  if (at === undefined) return undefined;
  const f = createFoe("iron-marine", w.nextId++, at, DECK_Y);
  f.facing = w.player.x >= at ? 1 : -1; f.brain.cooldown = 40;
  setState(f, "rise", BATTERY.climb); // up the ladder: open to a cut while he climbs
  w.foes.push(f);
  w.events.push({ t: "climbStep", x: at, y: DECK_Y });
  return f;
}
