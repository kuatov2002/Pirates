// Scripted players for balance sims and captures. A bot reads only what a human can see on screen (foe pose and
// how long it has been winding up), reacts after a human-like delay drawn from its own PRNG, and returns a held mask.
import { A } from "./actions.ts";
import { enemyType } from "../data/enemies.ts";
import { impactTick } from "./foe.ts";
import { makeRng, next, int, type Rng } from "./rng.ts";
import type { World } from "./types.ts";
import { nextInChain, techniqueDef } from "../data/chain.ts";
import { navGraph, surfaceOf, firstMove, takeoff, hopAim, type NavEdge } from "./nav.ts";
import { wetDepth, swimming } from "./water.ts";
import { groundBelow } from "./body.ts";
import { FLOOD, THROWN } from "../data/combat.ts";

export type Policy = "naive" | "newbie" | "skilled" | "expert";

// jumpLead: frames before an unparryable lands that the jump goes; a newbie's is as sloppy as his parry
// readsChain: fences at the reach of the next blow in the chain (a player who knows his row) instead of one fixed band
// blind: cannot tell an unparryable blow from another (tries to parry it); lapse: the share of windups he does not
// answer at all (looking elsewhere, still learning the keys): a first-time player, as near as a bot comes to one
export interface Profile { reaction: [number, number]; parryLead: [number, number]; jumpLead: [number, number]; aggression: number; usePistol: number; jumpThrust: number; readsChain?: boolean; blind?: boolean; lapse?: number }
const PROFILES: Record<Policy, Profile> = {
  naive: { reaction: [18, 32], parryLead: [-8, 26], jumpLead: [-2, 24], aggression: 0.6, usePistol: 0.05, jumpThrust: 0, blind: true, lapse: 0.35 },
  newbie: { reaction: [14, 26], parryLead: [-4, 20], jumpLead: [-2, 24], aggression: 0.5, usePistol: 0.1, jumpThrust: 0.15 },
  skilled: { reaction: [9, 16], parryLead: [-3, 17], jumpLead: [9, 16], aggression: 0.35, usePistol: 0.4, jumpThrust: 0.65 },
  expert: { reaction: [6, 10], parryLead: [1, 12], jumpLead: [10, 14], aggression: 0.45, usePistol: 0.6, jumpThrust: 0.9 },
};

export interface Bot {
  policy: Policy; rng: Rng; plan: number[]; seen: number[]; mashIn: number; tune?: Partial<Profile>;
  tried?: { from: number; key: string; tick: number }; // the last move of a route he made, to see whether it got him off
  barred?: Map<string, number>; // moves that brought him back where he started, set aside until the tick given
  ship?: World["level"]; // the ship those were learnt on: the next ship's surfaces and ticks are her own
  aimX?: number; // a hop's landing spot: once over it, the steering is let go (held on, a hop onto a crate ran on into the wall)
}

/** `tune` overrides parts of the policy's profile (for the metrics' alternative models). */
export function createBot(policy: Policy, seed: number, tune?: Partial<Profile>): Bot {
  return { policy, rng: makeRng(seed ^ 0x5bd1e995), plan: [], seen: [], mashIn: 0, tune };
}

const hold = (b: Bot, at: number, mask: number, frames: number) => {
  for (let i = 0; i < frames; i++) b.plan[at + i] = (b.plan[at + i] ?? 0) | mask;
};

/** The foe the bot is dealing with: in a group the nearest one swinging, otherwise the nearest. */
function target(w: World) {
  // (a captain waiting aloof is no one to fight yet: blows only ring off him; the men who can be fought come first)
  const p = w.player, live = w.foes.filter((o) => o.state !== "dead"), fightable = live.filter((o) => !o.brain.passive), alive = fightable.length ? fightable : live;
  const by = (list: typeof alive) => list.sort((a, c) => Math.abs(a.x - p.x) - Math.abs(c.x - p.x))[0];
  return { alive, f: by(alive.filter((o) => o.state === "attack")) ?? by(alive) };
}

export function botInput(b: Bot, w: World): number {
  const out = decide(b, w), p = w.player, { f } = target(w);
  // a blow goes out facing the foe: while a press is being made or waits in the buffer, the bot never holds away
  // (a blow takes its facing from the held direction, so backing off while it fires swings at the air behind)
  const swinging = (out | (p.bufferLeft > 0 ? p.bufferAction : 0)) & (A.light | A.heavy);
  if (!f || !swinging) return out;
  const toward = f.x > p.x ? A.right : A.left;
  return (out & ~(A.left | A.right)) | toward;
}

function decide(b: Bot, w: World): number {
  const pr = b.tune ? { ...PROFILES[b.policy], ...b.tune } : PROFILES[b.policy], p = w.player;
  const { alive, f } = target(w);
  if (w.phase === "dead") return w.phaseT > 40 && w.phaseT % 2 ? A.jump : 0;
  let out = b.plan.shift() ?? 0;
  if (b.aimX !== undefined) {
    if (!b.plan.length || p.onGround && p.vy === 0 && p.y < 9999 && b.plan.length < 2) b.aimX = undefined;
    else if (!p.onGround && ((out & A.right && p.x + p.vx * 6 >= b.aimX) || (out & A.left && p.x + p.vx * 6 <= b.aimX))) out &= ~(A.left | A.right); // (let go before it: the drift carries him on)
  }
  if (!f || f.state === "dead" || p.state === "dead") return out;
  const dx = f.x - p.x, dist = Math.abs(dx), toward = dx > 0 ? A.right : A.left, away = dx > 0 ? A.left : A.right;

  // every new windup on deck gets its own planned answer, timed to when that attack will actually arrive
  for (const o of alive) {
    if (o.state !== "attack" || o.stateT > 1) continue;
    const key = o.id * 100000 + (w.tick - o.stateT);
    if (b.seen.includes(key)) continue;
    b.seen.push(key);
    if (b.seen.length > 16) b.seen.shift();
    const d = enemyType(o.type).attacks[o.attack];
    if (!d) continue;
    if (d.waves && Math.abs(o.y - p.y) > 4) continue; // a wave runs along its own planks only: one struck on another deck never comes
    const arrive = Math.max(1, impactTick(w, o, o.attack) - w.tick);
    const react = int(b.rng, pr.reaction[0], pr.reaction[1]);
    if (pr.lapse && next(b.rng) < pr.lapse) continue; // (not seen in time)
    // (a vault comes down at his back: the parry is turned the other way, to where he will land)
    const ahead = (o.x > p.x) !== !!d?.leap, to = ahead ? A.right : A.left, from = ahead ? A.left : A.right;
    if (!d.parryable && !pr.blind) {
      const right = next(b.rng) < pr.jumpThrust; // how often this player reads the answer correctly
      // backing off a long reach only works with room behind: another man, the hull or the rail there, and he jumps it
      const shut = (side: number, room: number) => alive.some((q) => q !== o && Math.sign(q.x - p.x) === side && Math.abs(q.x - p.x) < room && Math.abs(q.y - p.y) < 20) ||
        (side < 0 ? p.x - w.level.left : w.level.right - p.x) < room ||
        w.level.solids.some((q) => q.y0 < p.y - 10 && q.y1 > p.y - 10 && (side < 0 ? q.x1 <= p.x && q.x1 > p.x - room : q.x0 >= p.x && q.x0 < p.x + room));
      const side = o.x > p.x ? -1 : 1, boxed = shut(side, d.reach[1] + 8);
      const ans = right && !(d.answer === "back" && boxed) ? (d.answer ?? "jump") : "jump";
      // a lob is stepped under, towards the thrower; with a man or a wall that way, out the other side of its splash
      const under = d.thrown && shut(-side, 2 * THROWN.splash) ? from : to;
      if (ans === "jump") hold(b, Math.max(react, arrive - int(b.rng, pr.jumpLead[0], pr.jumpLead[1])), A.jump | (Math.abs(o.x - p.x) < 40 ? to : 0), 16);
      // keep clear until the thing has actually arrived, or the next step walks you back into it
      else if (ans === "back") hold(b, react, from, Math.max(20, arrive + 6 - react));
      // a lob only hurts where it lands: step in under its arc (towards the thrower) rather than back into a corner
      // the throw is aimed at the release, so step only once it has left the hand
      else if (ans === "move") hold(b, d.thrown ? d.startup + Math.ceil(react / 2) : react, d.thrown ? under : from, d.thrown ? 16 : Math.max(20, arrive + 6 - react));
      else if (ans === "brace") hold(b, Math.max(react, arrive - 10), A.parry, 16);
      else if (ans === "stay" && p.loaded && next(b.rng) < pr.usePistol) hold(b, react, A.shoot, 1);
    } else {
      const lead = int(b.rng, pr.parryLead[0], pr.parryLead[1]);
      const at = Math.max(react, arrive - lead);
      // face this attacker just before the parry (a foe behind you, or the second of two)
      for (let i = Math.max(0, at - 3); i < at + 3; i++) b.plan[i] = (b.plan[i] ?? 0) & ~(A.left | A.right); // stop backing off for the turn
      hold(b, Math.max(0, at - 3), to, 2);
      hold(b, at, A.parry, b.policy === "newbie" || b.policy === "naive" ? 2 : 3);
    }
  }
  // a string of passes (a censer, a squall): every pass after the first parried as it comes, off his own frames
  // (a perfect parry's freeze puts the later ones back, so they are not planned ahead with the first)
  if (b.policy !== "newbie") for (const o of alive) {
    const d = o.state === "attack" ? enemyType(o.type).attacks[o.attack] : undefined;
    if (!d?.rehit || !d.parryable || o.stateT <= d.startup || o.stateT >= d.startup + d.active) continue;
    const nextPass = d.startup + Math.ceil((o.stateT - d.startup + 1) / d.rehit) * d.rehit;
    if (nextPass < d.startup + d.active && nextPass - o.stateT === 3 && Math.abs(o.x - p.x) < d.reach[1] + 20) { out |= A.parry; out &= ~(A.left | A.right); out |= o.x > p.x ? A.right : A.left; }
  }
  // the battery laid (a ship's gun fired by its beat, not a man's windup): low, jumped as the ball comes; high, stayed under
  const lay = w.battery?.lay, layGun = w.gun;
  if (lay && layGun && b.policy !== "newbie" && !b.seen.includes(-lay.at - 1)) {
    b.seen.push(-lay.at - 1); if (b.seen.length > 16) b.seen.shift();
    const d = enemyType("chainshot-gunner").attacks[lay.high ? "chainshot" : "roundshot"]!;
    if (!lay.high && Math.sign(p.x - layGun.x) === layGun.facing) {
      const arrive = lay.at + d.startup + Math.max(0, Math.abs(p.x - layGun.x) - 22) / d.cannon!.speed - w.tick;
      hold(b, Math.max(0, Math.round(arrive - int(b.rng, pr.jumpLead[0], pr.jumpLead[1]))), A.jump, 16);
    }
  }
  // hazards first, even with an answer queued: step out of a scalding puddle, out from under a cut sling or a sagging yard
  const puddle = w.hazards.find((h) => Math.abs(h.x - p.x) <= h.half + 4 && Math.abs(h.y - p.y) < 4);
  const falling = w.cargo.find((c) => (c.state === "cut" || c.state === "falling") && Math.abs(c.x - p.x) < 20);
  const yard = w.yards.find((yd) => (yd.state === "cut" || yd.state === "falling") && p.x > yd.x0 - 6 && p.x < yd.x1 + 6 && p.y > yd.y);
  // a shell's landing marked on the planks: out from under it
  const shell = w.boss?.shells.find((s) => s.flight - s.t < 50 && Math.abs(s.tx - p.x) < 30 && Math.abs(s.ty - p.y) < 20);
  // a ringing wave with no man's windup behind it (the great bell's) running at him along his planks: jumped as it
  // comes, at his jump lead
  const lead = (pr.jumpLead[0] + pr.jumpLead[1]) / 2;
  const wave = w.bullets.find((q) => q.kind === "wave" && q.owner !== p.id && !w.foes.some((o) => o.id === q.owner) && Math.abs(q.y + 4 - p.y) < 6 &&
    Math.sign(p.x - q.x) === Math.sign(q.vx) && (Math.abs(p.x - q.x) - p.w / 2) / Math.abs(q.vx) < lead);
  if (wave && p.onGround && p.state === "move" && b.policy !== "newbie") hold(b, 0, A.jump, 12);
  // a loose gun rolling at him along his planks: jumped as it comes
  const gun = w.gun;
  if (gun?.loose && !gun.over && b.policy !== "newbie" && p.onGround && p.state === "move" && Math.abs(gun.y - p.y) < 4 && Math.abs(gun.vx ?? 0) > 0.6 &&
    Math.sign(p.x - gun.x) === Math.sign(gun.vx ?? 0) && (Math.abs(p.x - gun.x) - 18) / Math.abs(gun.vx!) < lead) hold(b, 0, A.jump, 14);
  const danger = puddle ?? falling ?? (shell ? { x: shell.tx } : undefined);
  if (b.policy !== "newbie" && (danger || yard)) {
    const away = yard ? (p.x - yard.x0 < yard.x1 - p.x ? A.left : A.right) : p.x >= danger!.x ? A.right : A.left;
    // a wall that way (the hull, a hold's side): the other way, past it, rather than pressed into the wall under it
    const wall = (d: number) => w.level.solids.some((q) => p.x + d * (p.w / 2 + 3) > q.x0 && p.x + d * (p.w / 2 + 3) < q.x1 && p.y - 10 > q.y0 && p.y - 10 < q.y1);
    const dir = wall(away === A.right ? 1 : -1) ? (away === A.right ? A.left : A.right) : away;
    return (out & ~(A.left | A.right)) | dir;
  }
  if (b.plan.length) return out;
  // the foe up on another deck, down in a hold, on a yard: the first step of the way there, as a player finds it
  const way = route(b, w, f);
  if (way !== null) return out | way;

  if (b.policy === "newbie" && dist < 60 && --b.mashIn <= 0) {
    b.mashIn = int(b.rng, 4, 9);
    out |= next(b.rng) < 0.6 ? A.parry : A.light;
  }
  // the fencing band: a fixed one, or from the reach of the blow the next press will throw
  let far = 34, near = 20;
  if (pr.readsChain) {
    const n = nextInChain(w.build.chain, p.state === "attack" || p.comboGrace > 0 ? p.chainIx : 0), reach = techniqueDef(n.tech, n.mods).reach[1];
    // the blade reaches the foe's body (half his width past the tip); bodies are kept a stride apart anyway
    far = reach + f.w / 2 - 4; near = Math.max((p.w + f.w) / 2 + 10, far - 14);
  }
  // open windows: finish a broken guard, punish recovery, otherwise keep a fencing distance and press
  if (f.state === "stagger") return dist > (pr.readsChain ? far : 26) ? toward : w.tick % 2 ? A.light : 0;
  const recovering = f.state === "parried" || f.state === "hurt" || f.state === "pulled" ||
    (f.state === "attack" && f.stateT > (enemyType(f.type).attacks[f.attack]?.startup ?? 99) + 4 &&
      !(enemyType(f.type).attacks[f.attack]?.rehit && enemyType(f.type).attacks[f.attack]!.parryable && f.stateT < enemyType(f.type).attacks[f.attack]!.startup + enemyType(f.type).attacks[f.attack]!.active)); // (a string of passes to parry is still coming)
  if (recovering && dist < far) return out | (w.tick % 6 === 0 ? A.light : 0);
  if (dist > far) out |= toward;
  else if (dist < near) out |= away;
  // press a foe that is only waiting: light strings, a heavy into a raised guard
  // (one who knows his row pokes as the foe walks into the reach of his next blow, twice as often)
  else if ((f.state === "move" || f.state === "guard") && w.tick % (pr.readsChain ? 6 : 12) === 0 && next(b.rng) < pr.aggression) hold(b, 0, f.state === "guard" || next(b.rng) < 0.2 ? A.heavy : A.light, 1);
  if (dist > 90 && p.loaded && next(b.rng) < pr.usePistol * 0.02) hold(b, 0, A.shoot, 1);
  // a captain's blow, charged, thrown now and then when a man is near (heavy with up for the first, down for the second)
  const slot = w.build.trophies.findIndex((_, i) => w.build.charged[i] !== false);
  if (slot >= 0 && dist < 60 && b.policy !== "newbie" && next(b.rng) < pr.aggression * 0.03) hold(b, 0, A.heavy | (slot === 0 ? A.up : A.down), 1);
  return out;
}

/** Out of a flooded hold to a foe above: a held jump is one stroke, so he strokes as a player does, a press every
 * SWIM_STROKE frames (held most of it: afloat, it is a leap that wants the jump held), toward the way up (the route's first move from the planks under him) until he stands again. */
const SWIM_STROKE = 10;
const DECK_UNDER = 8; // a deck's planking: its underside this far below its top
function swimUp(b: Bot, w: World, f: World["foes"][number]): number {
  const p = w.player, L = w.level, g = navGraph(L);
  const here = surfaceOf(L, g, p.x, p.y, false), there = surfaceOf(L, g, f.x, f.y, true) ?? surfaceOf(L, g, f.x, f.y, false);
  const e = here && there && here.id !== there.id ? firstMove(g, here.id, there.id, p.x) : null, to = e ? g.S[e.to]! : null;
  // the press that will be a leap (head and shoulders out) is steered through its arc as a hop is: out of the water
  // the fencing would have him drift for the foe instead of the planks
  if (to && w.tick % SWIM_STROKE === 0 && wetDepth(w, p) < p.h * FLOOD.leap) {
    const at = hopAim(p.x, to), dir = at > p.x + 1 ? A.right : at < p.x - 1 ? A.left : 0;
    const late = p.y - p.h < to.y + DECK_UNDER ? 0 : 8; // a head under the deck's underside clears it first
    hold(b, 0, A.jump, 18); hold(b, late, dir, 26); b.aimX = undefined; // (a leap is steered all the way: its own arc, no hop's aim)
    return b.plan.shift() ?? A.jump;
  }
  // (under the way up until he leaps; rising with his head above the deck's underside, across for it at once)
  const across = !!to && (p.y <= to.y - 2 || (p.vy < 0 && p.y - p.h < to.y + DECK_UNDER));
  const aim = !e || !to ? f.x : across ? hopAim(p.x, to) : takeoff(e, p.x);
  const dir = aim > p.x + 2 ? A.right : aim < p.x - 2 ? A.left : 0;
  return dir | (w.tick % SWIM_STROKE < SWIM_STROKE - 2 ? A.jump : 0); // held: from the surface the press is a leap out
}

/** Getting about the ship to a foe on another surface: the first move of the shortest route there (the crew's own
 * route graph): walk to its takeoff, then hop up, drop through, walk off or take the ratlines. null: same footing,
 * or no way there (then he fences from where he is). */
function route(b: Bot, w: World, f: World["foes"][number]): number | null {
  const p = w.player, L = w.level;
  if (b.ship !== L) { b.ship = L; b.tried = undefined; b.barred = undefined; }
  if (p.state === "climb") return A.up; // on the ratlines: up to the yard
  if (wetDepth(w, p) > 6 && (!p.onGround || swimming(w, p)) && p.state === "move" && f.y < p.y - 16) return swimUp(b, w, f); // in the water, off his feet or out of his depth (a jump there is only a stroke)
  if (!p.onGround || p.state !== "move") return null;
  // (on cargo or a barrel, which the graph does not hold: the planks under them)
  const g = navGraph(L), here = surfaceOf(L, g, p.x, p.y, true) ?? surfaceOf(L, g, p.x, p.y, false), there = surfaceOf(L, g, f.x, f.y, f.onGround || f.state === "climb");
  if (!here || !there || here.id === there.id) return null;
  if (Math.abs(f.y - p.y) <= 16 && Math.abs(f.x - p.x) < 40) return null; // a step up or down: within a blade's reach
  // a move that left him where he was (a man standing on the lip he hops for, say) is set aside a while: another way
  const barred = (b.barred ??= new Map()), key = (e: NavEdge) => `${here.id}>${e.to}:${e.kind}:${e.fromLo}`;
  if (b.tried && b.tried.from === here.id && w.tick - b.tried.tick < 120) {
    // the only way up failed twice: back off along his own planks and let the man on the lip come down after him
    if ((barred.get(b.tried.key) ?? 0) > w.tick) { b.tried = undefined; hold(b, 0, f.x > p.x ? A.left : A.right, 90); return f.x > p.x ? A.left : A.right; }
    barred.set(b.tried.key, w.tick + 900);
  } else if (b.tried && w.tick - b.tried.tick < 120 && here.y > (g.S[b.tried.from]?.y ?? Infinity) + 1 && !b.tried.key.startsWith(`${b.tried.from}>${here.id}:`)) {
    // a hop that came down lower than it went up from (his head met a beam the crew's floating hop clears) failed too,
    // though it left him on other planks: without this he walked back and tried it again for the rest of the fight
    barred.set(b.tried.key, w.tick + 900);
  }
  b.tried = undefined;
  const e = firstMove(g, here.id, there.id, p.x, (q) => (barred.get(key(q)) ?? 0) > w.tick) ?? firstMove(g, here.id, there.id, p.x);
  if (!e) return null;
  // (a hop off at the end of its takeoff nearest the planks it goes to: his jump hangs over a lip only a few frames,
  // where the crew's hop floats across)
  const to = g.S[e.to]!, near = e.kind === "hop" ? (to.x0 >= e.fromHi ? to.x0 : to.x1 <= e.fromLo ? to.x1 : p.x) : p.x, at = takeoff(e, near);
  if (e.kind === "drop" && e.walkOff) return e.walkOff > 0 ? A.right : A.left; // over the edge at a walk
  if (Math.abs(p.x - at) > 2) return at > p.x ? A.right : A.left;
  b.tried = { from: here.id, key: key(e), tick: w.tick };
  if (e.kind === "climb") { hold(b, 0, A.up, 12); return A.up; }
  if (e.kind === "drop") { hold(b, 0, A.down | A.jump, 4); return A.down | A.jump; }
  // a hop: jump held to its full height, steering for where the crew land
  // (up beside a deck, through a hatch: no drift until the feet are over its lip, as the crew hop, or he hits its
  // underside; the jump peaks about 48 px up at frame 18)
  // (a head already above the deck's underside, DECK_UNDER px below its top, cannot meet it: steer at once, sliding
  // up its side; waiting the usual frames let a 40 px hop out of a hatch come down short of the lip)
  const aim = hopAim(at, to), dir = aim > p.x + 1 ? A.right : aim < p.x - 1 ? A.left : 0, rise = p.y - to.y;
  // (standing under an opening in that deck, a hatch, there is no underside over his head: across at once too, up the
  // hatch's edge, or a hop out of a deep hold peaks with his feet short of the lip)
  const open = groundBelow(L, p.x, to.y - 1) > to.y + 1;
  const late = rise - p.h - DECK_UNDER <= 0 || open ? 0 : rise > 8 ? Math.min(16, Math.ceil(rise / 4)) : 2;
  hold(b, 0, A.jump, 18); hold(b, late, dir, 28); b.aimX = wetDepth(w, p) > 2 ? undefined : aim; // (out of water a hop is steered all the way)
  return A.jump;
}
