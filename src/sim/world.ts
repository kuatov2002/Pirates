import { A } from "./actions.ts";
import { makeRng } from "./rng.ts";
import { DECK_ARENA, type Level } from "../data/arena.ts";
import { FEEL } from "../data/feel.ts";
import { DEATH, FINISH, OVERBOARD, THROWN, FLOOD, BOARD, HURT, SYNERGY, PARRY, HEART } from "../data/combat.ts";
import { hurtPlayer, attackDef, setAlight } from "./combat.ts";
import { setState, groundBelow } from "./body.ts";
import { createPlayer, stepPlayer } from "./player.ts";
import { createFoe, stepFoe } from "./foe.ts";
import { stepBullets } from "./combat.ts";
import { stepBoss } from "./boss.ts";
import { stepBelfry, holdRope } from "./belfry.ts";
import { stepBattery } from "./battery.ts";
import { stepHub } from "./hub.ts";
import { ignite, createBarrels, stepBarrels, createCargo, stepCargo, createYards, stepYards, liveLevel, createChests, stepChests } from "./props.ts";
import { createFloods, stepFloods, breathe, stepHeel, breachAt } from "./water.ts";
import { dispatchHooks, carries, charmFired } from "./mods.ts";
import { stepStorm } from "./storm.ts";
import { MODS } from "../data/modifiers.ts";
import { CHAIN } from "../data/chain.ts";
import { RUN } from "../data/seas.ts";
import type { World, Foe, Fighter } from "./types.ts";
import { enemyType } from "../data/enemies.ts";

export type { World, SimEvent, Player, Foe, Fighter } from "./types.ts";

const WIN_PAUSE = 100; // frames between a finished duellist and the next one stepping onto the deck

/** The arena's enemies for this duel: one per listed type, spread back from the given x. */
function spawnGroup(w: World, x: number): World["foes"] {
  const types = w.duelType.split(",");
  // gun crew start at the breech of the deck gun, if there is one
  // "duelist*" in a duel list is an elite of that type; on a ship the last post is the captain's
  const elite = (f: Foe, last: boolean, t: string) => { f.elite = t.trim().endsWith("*") || last; return f; };
  const crew = (f: Foe) => { const g = w.level.cannon; if (g && enemyType(f.type).ai.gunCrew) { f.x = g.x - g.facing * 16; f.y = g.y ?? w.level.floorY; f.facing = g.facing as 1 | -1; } return f; };
  // a generated ship puts each enemy on one of its slots
  if (w.level.spawns?.length) return types.map((t, i) => { const s = w.level.spawns![i % w.level.spawns!.length]!; return elite(crew(createFoe(t.trim().replace("*", ""), w.nextId++, s.x, s.y)), i === types.length - 1 && types.length > 1, t); });
  const dir = x > 240 ? -1 : 1;
  return types.map((t, i) => elite(crew(createFoe(t.trim().replace("*", ""), w.nextId++, x - dir * i * 26 * (i % 2 ? -1 : 1) + (i > 0 ? dir * 10 : 0), w.level.floorY)), false, t));
}

export function createWorld(seed: number, foeType = "duelist", level: Level = DECK_ARENA): World {
  const w = createWorldShell(seed, foeType, level);
  w.foes = spawnGroup(w, level.foeStart);
  return w;
}

function createWorldShell(seed: number, foeType: string, base: Level): World {
  const level = liveLevel(base);
  return {
    level, base, yards: createYards(level), floods: createFloods(level), heel: { angle: 0, target: 0 }, storm: null, board: null, arrival: null, mods: [], build: { chain: [...CHAIN.start], trophies: [], tattoos: [], charged: [true, true] },
    duelType: foeType,
    seed, tick: 0, rng: makeRng(seed), prevHeld: 0,
    player: createPlayer(level.playerStart, groundBelow(level, level.playerStart, level.startProbeY ?? 0)),
    foes: [],
    bullets: [], barrels: createBarrels(level), chests: createChests(level), coins: [], purse: 0, charms: {}, lastFoeAttack: 0, gun: level.cannon ? { x: level.cannon.x, y: level.cannon.y ?? level.floorY, facing: level.cannon.facing, turn: 0, reload: 0 } : null, cargo: createCargo(level), events: [], phase: "fight", phaseT: 0, slowmo: 0, slowmoDelay: 0, scrapeT: -1e9, hazards: [], impacts: [], calm: 0, rangedCalm: 0, slowAcc: 0, nextId: 2, duels: 0, endless: !level.ship, // a ship is taken once: no fresh crew
  };
}

/** Reset the duel in place: same PRNG stream continues, so a session replays exactly from its input log. */
function restart(w: World): void {
  w.player = createPlayer(w.level.playerStart, groundBelow(w.level, w.level.playerStart, w.level.startProbeY ?? 0));
  w.foes = spawnGroup(w, w.level.foeStart);
  w.bullets = [];
  w.barrels = createBarrels(w.level);
  w.chests = createChests(w.level); w.coins = []; w.purse = 0;
  w.cargo = createCargo(w.level);
  if (w.yards.some((y) => y.state !== "up")) w.level = liveLevel(w.base); // the dropped yards are rigged again
  w.yards = createYards(w.level);
  w.floods = createFloods(w.level);
  w.heel = { angle: 0, target: 0 };
  w.hazards = [];
  w.gun = w.level.cannon ? { x: w.level.cannon.x, y: w.level.cannon.y ?? w.level.floorY, facing: w.level.cannon.facing, turn: 0, reload: 0 } : null;
  w.phase = "fight";
  w.phaseT = 0;
  w.slowmo = 0;
  w.events.push({ t: "restart" });
}

/** Scalding puddles: stand in one and it bites, then again every puddleBite frames; they cool after a while. */
function stepHazards(w: World): void {
  const p = w.player;
  for (const h of w.hazards) {
    h.life--;
    if (h.bite > 0) h.bite--;
    if (h.fire) {
      // burning planks: a man who stands in them catches, a barrel in them is lit, the flames lick up now and again
      for (const f of w.foes) if (f.burnT === 0 && f.state !== "dead" && f.onGround && Math.abs(f.x - h.x) <= h.half && Math.abs(f.y - h.y) < 4) setAlight(w, f);
      for (const b of w.barrels) if (b.alive && b.fuse === 0 && !b.wet && Math.abs(b.x - h.x) <= h.half + 4 && Math.abs(b.y - h.y) < 4) ignite(b, 40);
      if (h.life % 40 === 0) w.events.push({ t: "burn", x: h.x, y: h.y - 24, caught: false, floor: true });
      continue;
    }
    if (h.bite === 0 && p.state !== "dead" && p.invuln === 0 && p.onGround && Math.abs(p.x - h.x) <= h.half && Math.abs(p.y - h.y) < 4) {
      hurtPlayer(w, p, 1, Math.sign(p.x - h.x || 1) * 1.5, { x: p.x, y: p.y - 6 }, false);
      h.bite = THROWN.puddleBite;
    }
  }
  w.hazards = w.hazards.filter((h) => h.life > 0);
}

/** Bodies that went over the side hit the water: foes drown, the hero is hauled back aboard at a cost. */
/** The highest deck the hero can stand on at x, counting only decks and crates (not yards): where a man hauled
 * back aboard is set down. Null where there is nothing to stand on or no headroom. */
export function deckAt(L: Level, x: number): number | null {
  const tops = L.solids.filter((s) => x - 6 > s.x0 + 2 && x + 6 < s.x1 - 2).map((s) => s.y0).sort((a, b) => a - b);
  for (const y of tops) if (!L.solids.some((s) => s.x0 < x + 6 && s.x1 > x - 6 && s.y0 < y - 0.5 && s.y1 > y - 38)) return y;
  return L.solids.length ? null : L.floorY;
}

function overboard(w: World): void {
  const seaY = w.level.seaY ?? OVERBOARD.seaY;
  for (const f of [w.player, ...w.foes]) {
    if (!f.over || f.y < seaY || f.y > seaY + 50) continue;
    w.events.push({ t: "seaSplash", x: f.x, y: seaY, kind: f.kind });
    // a drowned foe stays under: still over the side, far below the waterline
    if (f.kind === "foe") { f.hp = 0; setState(f, "dead"); f.y = seaY + 400; f.vx = 0; f.vy = 0; continue; }
    f.over = false;
    const p = w.player;
    // hauled back aboard over the side he went: the first deck he can stand on, working in from that end
    const L = w.level, side = p.x < (L.left + L.right) / 2 ? -1 : 1;
    let back = { x: side < 0 ? L.left + 40 : L.right - 40, y: L.floorY };
    for (let d = 30; d < L.right - L.left; d += 4) { const x = side < 0 ? L.left + d : L.right - d, y = deckAt(L, x); if (y !== null && y < seaY) { back = { x, y }; break; } }
    p.x = back.x; p.y = back.y - 30; p.vx = 0; p.vy = 0;
    // («Стеклянный поплавок»: a float keeps him up: hauled back aboard unhurt)
    if (carries(w, "glass-float")) charmFired(w, "glass-float");
    else p.hp = Math.max(0, p.hp - OVERBOARD.playerDamage * HEART);
    if (p.hp === 0) { setState(p, "dead"); w.phase = "dead"; w.phaseT = 0; w.events.push({ t: "death", x: p.x, y: p.y, kind: "player" }); }
    else { setState(p, "move"); p.invuln = 60; }
  }
}

/** Before boarding a generated ship: up to three ways aboard, one of each kind the ship offers (over the bow, swung
 * in onto a yard, through a breach into a hold). Nothing moves until the hero is aboard. */
export function beginBoarding(w: World): void {
  const E = w.level.ship?.entries ?? [];
  const bow = { kind: "bow" as const, x: w.player.x, y: w.player.y };
  const options = [bow, ...(["yard", "breach"] as const).map((k) => E.find((e) => e.kind === k)).filter((e): e is NonNullable<typeof e> => !!e)];
  w.board = { options, index: 0 };
  w.phase = "board";
  w.phaseT = 0;
}

function stepBoarding(w: World, pressed: number): void {
  const b = w.board!;
  const dir = (pressed & A.right ? 1 : 0) - (pressed & A.left ? 1 : 0);
  if (dir) { b.index = (b.index + dir + b.options.length) % b.options.length; w.events.push({ t: "uiMove", index: b.index }); }
  if ((!(pressed & (A.light | A.jump)) || w.phaseT < BOARD.settle) && w.phaseT < BOARD.auto) return;
  const e = b.options[b.index]!, p = w.player;
  p.x = e.x; p.y = e.y; p.vx = 0; p.vy = 0; p.onGround = true; p.facing = 1;
  if (e.kind === "bow") { p.vx = 1.6; p.vy = -3.4; p.onGround = false; } // over the bow rail in one vault
  if (e.kind === "yard") { p.y = e.y - BOARD.swingDrop; p.vx = 0.6; p.onGround = false; } // let go of the boarding line just above the yard
  w.arrival = { kind: e.kind, x: e.x, y: e.y, tick: w.tick };
  w.calm = BOARD.grace; // a moment to find his feet: nobody starts a blow (or a cut) on a man just come aboard
  // («Долг ганзе»: a merchant's crew knows the debtor: no grace, they come at him at once)
  if (w.charms.debt) { w.calm = 0; for (const f of w.foes) f.brain.cooldown = 0; charmFired(w, "hansa-debt"); }
  // («Бутылка рома»: he comes over the rail swaying with last night's rum)
  if (w.charms.rum) { setState(p, "guardbreak", RUN.rumSway); charmFired(w, "rum-bottle"); }
  if (e.kind === "breach") breachAt(w, e.x, e.y - 6, false); // the hole he came in by lets the sea in
  w.events.push({ t: "board", kind: e.kind, x: e.x, y: e.y });
  w.board = null;
  w.phase = "fight";
  w.phaseT = 0;
}

/** Out of air under water: the hero is wounded and thrown about by it; a foe weakens and drowns. */
function drown(w: World): void {
  const p = w.player;
  if (p.state !== "dead") breathe(w, p, () => hurtPlayer(w, p, 1, 0, { x: p.x, y: p.y - p.h }, false));
  for (const f of w.foes) {
    if (f.state === "dead" || f.over) continue;
    breathe(w, f, () => {
      f.hp = Math.max(0, f.hp - FLOOD.drownFoe);
      f.flash = 4;
      if (f.hp === 0) { setState(f, "dead"); w.events.push({ t: "death", x: f.x, y: f.y, kind: "foe" }); }
    });
  }
}

/** Push a body sideways, but never into a solid: bodies part in the open, a hull or a crate stops the shove. */
/** Push a body aside, never into a solid and never off the edge it stands on; false when it would not go. */
const HELPLESS = new Set(["stagger", "hurt", "parried", "pulled"]);
const CRUSH_HOLD = 30; // frames after a stumble in which the man is not crushed again (one stumble, one scrape)
const PUSH_MAX = 2; // px a frame bodies are pushed apart: they slide, they never snap
const DEEP = 13, PUSH_DEEP = 4; // bodies closer than this are inside each other: parted faster (a blow's step outruns 2 px)

function shove(w: World, f: World["player"] | World["foes"][number], dx: number, crushed = false): boolean {
  const x = f.x + dx, half = f.w / 2;
  if (x - half < w.level.left || x + half > w.level.right) return false; // the hull's ends are walls too (past them he was clamped back through whoever pushed him)
  if (w.level.solids.some((s) => s.x0 + 2 < x + half && s.x1 - 2 > x - half && s.y0 < f.y - 0.5 && s.y1 > f.y - f.h)) return false;
  // (a man in control holds at an edge; one reeling, broken or out cold goes where he is pushed)
  if (f.onGround && !crushed && !HELPLESS.has(f.state) && groundBelow(w.level, x, f.y - 1) > f.y + 0.5) return false;
  f.x = x;
  return true;
}

/** A real drop beside a body: open air at his side clear of any wall, inside the hull's ends, with lower planks
 * under it (a higher crate behind him is a wall, not an edge). */
function dropBeside(w: World, f: Fighter, out: number): boolean {
  const L = w.level, x = f.x + out * 12, half = f.w / 2;
  if (x - half < L.left || x + half > L.right) return false;
  if (L.solids.some((s) => s.x0 + 2 < x + half && s.x1 - 2 > x - half && s.y0 < f.y - 0.5 && s.y1 > f.y - f.h)) return false;
  return groundBelow(L, x, f.y - 1) > f.y + 0.5;
}

/** «Проклятая кукла»: a parry pressed and its stance run out with no perfect parry in it costs a heart (never the last:
 * a curse, not a death); a perfect one clears the press (and its hook gives a heart back). */
function dollStep(w: World): void {
  if (!carries(w, "cursed-doll")) return;
  const p = w.player;
  if (w.events.some((e) => e.t === "parryPress")) w.charms.dollPress = w.tick;
  const at = w.charms.dollPress ?? 0;
  if (at > 0 && w.tick - at >= ((w.sea && PARRY.stanceBySea[w.sea]) || PARRY.stanceFrames)) {
    w.charms.dollPress = 0;
    if (p.hp > HEART && p.state !== "dead") { p.hp -= HEART; charmFired(w, "cursed-doll"); }
  }
}

/** «Кегельбан»: a man thrown helpless and fast along the planks bowls over the man standing in his path; the pin goes
 * down for the long count and flies on with most of the ball's speed, the ball keeps the rest. */
function bowl(w: World): void {
  for (const b of w.foes) {
    if (b.state === "dead" || b.over || !HELPLESS.has(b.state) || Math.abs(b.vx) < SYNERGY.bowl) continue;
    for (const pin of w.foes) {
      if (pin === b || pin.state === "dead" || pin.over || !pin.onGround || HELPLESS.has(pin.state) || pin.state === "hop") continue;
      if (Math.abs(pin.y - b.y) > 16 || Math.abs(pin.x - b.x) > Math.max((pin.w + b.w) / 2 + 2, 26) || Math.sign(pin.x - b.x) !== Math.sign(b.vx)) continue; // (at a crowd's spacing: men keep a body apart)
      // (the pin takes most of the ball's speed and flies on down the line himself: pins knock pins)
      setState(pin, "hurt", HURT.heavyHitstun + HURT.tripExtra); pin.brain.tripped = true; pin.vx = b.vx * 0.85; pin.vy = -1.2; pin.onGround = false;
      b.vx *= 0.4;
      w.events.push({ t: "trip", x: pin.x, y: pin.y }, { t: "barrelThud", x: pin.x, y: pin.y });
    }
  }
}

/** Keep grounded bodies from walking through each other: hero against foes, and foes against each other. */
const vaulting = (f: Fighter) => f.state === "attack" && !f.onGround && !!attackDef(f).leap;

function separate(w: World): void {
  const p = w.player;
  for (let i = 0; i < w.foes.length; i++) for (let j = i + 1; j < w.foes.length; j++) {
    const a = w.foes[i]!, b = w.foes[j]!;
    if ((a.brain.passive && a.brain.rope) || (b.brain.passive && b.brain.rope)) continue; // (nor jostles his own crew)
    // two men on their feet jostle only on the same footing (crate steps are 14 px apart: neighbours, not a crowd)
    // (but on neighbouring steps never inside each other: within 12 px apart they part whatever the footing)
    if (a.state === "dead" || b.state === "dead" || a.over || b.over || Math.abs(a.y - b.y) > (a.onGround && b.onGround && Math.abs(a.x - b.x) >= 12 ? 4 : 16)) continue;
    const min = Math.max((a.w + b.w) / 2 + 2, 26), dx = b.x - a.x; // foes keep a body's width apart: a crowd, never a blob
    if (Math.abs(dx) >= min) continue;
    const push = Math.min(Math.abs(dx) < DEEP ? PUSH_DEEP : PUSH_MAX, (min - Math.abs(dx)) / 2), s = dx === 0 ? (a.id < b.id ? 1 : -1) : Math.sign(dx); // a slide apart, not a snap
    // a hop lands where it was aimed: the one in the air is not pushed, the one on the planks gives way for both
    const ha = a.state === "hop", hb = b.state === "hop";
    if (ha && hb) continue;
    // a man stumbling off a crush is on his way over: shoved no more than 2 px on top of his stumble (the two added up
    // to a 7 px pop), while the pair still part (left alone, the two stood stacked)
    const sa = w.tick - a.brain.crushedT < CRUSH_HOLD / 2, sb = w.tick - b.brain.crushedT < CRUSH_HOLD / 2;
    const pa = sa ? Math.min(push, PUSH_MAX) : push, pb = sb ? Math.min(push, PUSH_MAX) : push;
    // one that cannot give way (a wall, an edge at his heels) holds, and the other gives way for both
    const both = Math.min(2 * push, 5);
    const movedA = !ha && shove(w, a, -s * (hb ? (sa ? pa : both) : pa)), movedB = !hb && shove(w, b, s * (ha ? (sb ? pb : both) : pb));
    if (!ha && !hb && movedA !== movedB) { if (movedA && !sa) shove(w, a, -s * (both - pa)); else if (movedB && !sb) shove(w, b, s * (both - pb)); }
  }
  for (const f of w.foes) {
    if (f.state === "dead" || f.state === "hop" || p.state === "dead" || p.state === "zip") continue; // a hop lands where it was aimed
    if (vaulting(f) || vaulting(p)) continue; // a body sprung over another off a staff passes over him
    if (f.brain.passive && f.brain.rope) continue; // (a captain held aloof at his place stands aside: he never bars the way)
    if (p.state === "attack" && attackDef(p).through && p.stateT < attackDef(p).startup + attackDef(p).active + 6) continue; // («Толчок плечом»: the rush carries him through)
    // (on different footings they may stand close, but never inside each other: a man on a crate step is no ghost)
    if (Math.abs(p.y - f.y) > (p.onGround && f.onGround && Math.abs(f.x - p.x) >= 12 ? 4 : 16)) continue;
    const min = (p.w + f.w) / 2 + 10, dx = f.x - p.x;
    if (Math.abs(dx) >= min) continue;
    const push = Math.min(Math.abs(dx) < DEEP ? PUSH_DEEP : PUSH_MAX, (min - Math.abs(dx)) / 2), s = dx === 0 ? f.facing * -1 : Math.sign(dx);
    // the hero's own shoulder can put a foe over an edge when the two are inside each other or he walks or strikes
    // into him (only the crowd's pushes are refused there: those made loops; a hero standing still on a small platform
    // shoved off every man who came up a stride from him); the hero himself slides 2 px a frame at most, whether the
    // foe gave way or not: he is never snapped
    shove(w, f, s * push, Math.abs(dx) < DEEP || p.state === "attack" || (Math.abs(p.vx) > 0.1 && Math.sign(p.vx) === s));
    shove(w, p, -s * Math.min(push, PUSH_MAX));
    // close inside a body's width, neither keeps walking into the other: bodies block like a low wall (the lunge of a
    // blow still carries him in; footwork does not)
    if (Math.abs(dx) < (p.w + f.w) / 2 + 2) {
      if (p.onGround && p.state === "move" && Math.sign(p.vx) === s) p.vx = 0;
      if (f.onGround && f.state === "move" && Math.sign(f.vx) === -s) f.vx = 0;
    }
  }
  // two still standing inside each other after all that (the hero at a wall, two men squeezed against a lip): the
  // crowd crushes the foe with the edge at his back over it (the hero is one of the crowd, never the one crushed)
  const bodies = [p, ...w.foes];
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    const a = bodies[i]!, b = bodies[j]!;
    if (a.state === "dead" || b.state === "dead" || !a.onGround || !b.onGround || Math.abs(a.y - b.y) > 0.5 || Math.abs(a.x - b.x) >= 8) continue;
    // (he stumbles off it: a kick over the edge, the reeling pose and one scrape of his boots, never a snap; only
    // toward a real drop his body can go over, not into a wall or a higher crate or the rail; and once a stumble is
    // under way he is left to it)
    for (const [m, out] of [[a, Math.sign(a.x - b.x) || -1], [b, Math.sign(b.x - a.x) || 1]] as const) {
      if (m === p || m.state === "attack" || m.state === "hop" || w.tick - (m as Foe).brain.crushedT < CRUSH_HOLD) continue;
      if (!dropBeside(w, m, out)) continue;
      if (m.state !== "stagger") setState(m, "hurt", 14);
      m.vx = out * 2.2; (m as Foe).brain.crushedT = w.tick;
      if (w.tick - w.scrapeT >= 8) { w.events.push({ t: "scrape", x: m.x, y: m.y }); w.scrapeT = w.tick; }
      break;
    }
  }
}

export function step(w: World, held: number): void {
  const pressed = held & ~w.prevHeld;
  w.prevHeld = held;
  w.events.length = 0;
  w.tick++;
  w.phaseT++;

  if (w.phase === "board") { stepBoarding(w, pressed); return; }
  if (w.phase === "dead" && w.phaseT > DEATH.restartDelay && pressed & (A.jump | A.light | A.parry)) { restart(w); return; }
  if (w.phase === "won" && w.phaseT > WIN_PAUSE && w.endless) {
    w.foes = spawnGroup(w, w.player.x < 240 ? w.level.right - 40 : w.level.left + 40);
    w.phase = "fight";
    w.phaseT = 0;
  }

  // («Песочные часы»: the slow beat after a finisher lasts twice as long)
  if (w.slowmoDelay > 0 && --w.slowmoDelay === 0) { const glass = carries(w, "hourglass"); w.slowmo = FINISH.slowmoFrames * (glass ? 2 : 1); if (glass) charmFired(w, "hourglass"); }
  if (w.calm > 0) w.calm--;
  if (w.impacts.length && w.impacts[0]!.tick < w.tick - 30) w.impacts = w.impacts.filter((i) => i.tick >= w.tick - 30);
  if (w.rangedCalm > 0) w.rangedCalm--;
  // slow motion: actors advance on a fraction of steps; input is still sampled every step
  let advance = true;
  if (w.slowmo > 0) {
    w.slowmo--;
    w.slowAcc += FINISH.slowmoRate;
    advance = w.slowAcc >= 1;
    if (advance) w.slowAcc -= 1;
  } else if (w.phase === "dead" && w.phaseT < DEATH.slowFrames) {
    w.slowAcc += 0.5;
    advance = w.slowAcc >= 1;
    if (advance) w.slowAcc -= 1;
  }
  if (!advance) {
    // keep the press in the player's buffer so it fires when time resumes
    stepPlayerInputOnly(w, held, pressed);
    return;
  }
  const frozen = [w.player, ...w.foes].filter((f) => f.freeze > 0);
  stepPlayer(w, w.player, held, pressed);
  for (const f of w.foes) stepFoe(w, f);
  stepBullets(w);
  stepBarrels(w);
  stepChests(w);
  stepCargo(w);
  stepYards(w);
  stepFloods(w);
  stepStorm(w);
  stepBoss(w);
  stepBelfry(w);
  stepBattery(w);
  stepHub(w, pressed);
  stepHeel(w);
  drown(w);
  stepHazards(w);
  if (w.gun) { if (w.gun.reload > 0) w.gun.reload--; if (w.gun.turn > 0 && --w.gun.turn === 0) w.gun.facing = -w.gun.facing; }
  // hitstop counts down after everyone has stepped, so attacker and target freeze for exactly the same frames
  for (const f of frozen) if (f.freeze > 0) f.freeze--;
  overboard(w);
  bowl(w); // (before the bodies are parted: the crowd's spacing would push the pin clear of the ball)
  separate(w);
  holdRope(w);
  dispatchHooks(w, MODS); // the carried modifiers answer what happened this step
  dollStep(w);
  if (w.phase === "fight" && !w.hub && w.foes.length > 0 && w.foes.every((f) => f.state === "dead")) { // (the hub's dummy falling is no victory)
    w.phase = "won";
    w.phaseT = 0;
    w.duels++;
  }
}

function stepPlayerInputOnly(w: World, held: number, pressed: number): void {
  const p = w.player;
  const bits = [A.parry, A.light, A.heavy, A.shoot, A.hook];
  for (const b of bits) if (pressed & b) { p.bufferAction = b; p.bufferLeft = FEEL.actionBufferFrames; break; }
  if (pressed & A.jump) p.jumpBuffer = FEEL.jumpBufferFrames;
  if (!(held & A.jump)) p.jumpHeld = false;
}
