import { FEEL } from "../data/feel.ts";
import { attackLength, type AttackDef } from "../data/attacks.ts";
import { STANCE, MARK, POSTURE, HOP, GUN, FLOOD, MUSKET, VAULT, BOARD, BARREL, CURSED } from "../data/combat.ts";
import { enemyType, TOKENS, isRangedAttack } from "../data/enemies.ts";
import { approach, integrate, footsteps, regenPosture, setState, groundBelow, standsAt } from "./body.ts";
import { attackDef, foeStrikesPlayer, readSignature, stepBurn, stepBleed, setStartFoeAttack } from "./combat.ts";
import { carries, charmFired } from "./mods.ts";
import { cutRope, cutYard, yardOver } from "./props.ts";
import { wetDepth, swimming, deckDrift } from "./water.ts";
import { navGraph, surfaceOf, firstMove, clearLine, launchHop, steerHop, takeoff, hopAim, type NavEdge } from "./nav.ts";
import { ARENA } from "../data/arena.ts";
import { CARGO, YARD } from "../data/combat.ts";
import { next, range } from "./rng.ts";
import type { Foe, World } from "./types.ts";

export function createFoe(type: string, id: number, x: number, y: number): Foe {
  const T = enemyType(type), AI = T.ai;
  return {
    id, kind: "foe", type, x, y, vx: 0, vy: 0, w: T.w, h: T.h, onGround: true, dropThrough: 0, facing: -1,
    hp: T.hp, posture: 0, postureIdle: 0, state: "move", stateT: 0, stateLen: 0, attack: "", swingHit: false, swings: 0, blocked: false,
    freeze: 0, invuln: 0, flash: 0, walkPhase: 0, over: false, breath: FLOOD.breath, burnT: 0, bleedT: 0,
    brain: { cooldown: AI.openingDelay, blocksInRow: 0, heavyBlocked: false, guardLeft: 0, riposte: false, thinkIn: 0, passive: false, taken: 0, aimY: 0, slingId: -1, shield: !!T.shield, lastRanged: -1e9, offGun: GUN.leaveAfter, aimSlope: 0, pressIn: false, shroud: -1, climbT: 0, climbLost: 0, read: false, readT: null, sigHp: 0, sigNear: false, goingTo: NaN, lastMelee: -1e9, queueT: 0, netT: 0, smokeT: 0, marks: T.marks ?? 1, script: [], scriptWait: 0, riseTo: NaN, rope: false, guardT: 0, armourT: 0, stuckAt: -1e9, gunOffUntil: 0, answerHeavy: false, tripped: false, waveFrom: -1, breakNow: false, lastHitT: -1e9, holdX: -1, crushedT: -1e9, brokenT: 0, vault: false, noClimbUntil: 0, hopX: 0, hopY: 0, hopUp: false, gripWait: 0, torn: false, tollImmune: 0, teacher: false },
    elite: false,
  };
}

/** Is the token this attack needs free? One blade and one shot may be committed at a time across all foes. */
const CLIMB_FOE = 0.8; // foes climb at this fraction of the hero's pace: he can get up first, and down again
const HEX_MAX_SLOPE = 1; // a hex climbs as steeply as it falls short: one px up for each px across
const BROKEN_FALLS = 300; // frames a man broken at no health stands open before he goes down on his own
const ROD_LEAD = 8; // frames the rod's lightning strikes the blade before the arc runs
const SCRIPT_WAIT = 60; // frames a captain waits on a scripted blow he cannot throw yet before he gives it up
const T_JAB = "jab"; // the blow a refused vault turns into (the abbot's staff)
const HOLD_LEAVE = 90; // px: a man at his post leaves it only for a hero this close on his own deck
const HEAVY_READ = 5; // frames into the hero's heavy windup before a foe in its reach raises his guard against it
const RANGED_STALE = 150; // frames without a shot or a throw after which a shooter in sight takes the route anyway
const QUEUE_PATIENCE = 45; // frames a foe waits his turn at a takeoff before going anyway
const QUEUE_GAP = 26; // a foe this close ahead, nearer the same takeoff, goes first
const SIG_LATE = 10; // frames before a signature strikes from which standing in its reach counts as facing it
const CLIMB_RETRY = 90; // frames a foe who gave up on the ratlines leaves them be
const CLIMB_HEAD_CLEAR = 30; // a foe does not start up ratlines whose head the hero stands this close to
const CLIMB_GIVE_UP = 20; // frames the hero may be off the yard before a climber turns back

/** The frame this attack would reach the hero if started now: blade landing, ball or lob arrival, wave arrival, blast. */
export function impactTick(w: World, f: Foe, id: string): number {
  const T = enemyType(f.type), d = T.attacks[id]!, p = w.player, dist = Math.abs(p.x - f.x);
  if (d.feint) return w.tick + d.feint.at + T.attacks[d.feint.into]!.startup;
  if (d.teleport) return w.tick + d.startup + T.attacks[d.teleport.into]!.startup;
  let t = w.tick + (f.brain.vault ? VAULT.startup : d.startup); // a vault strike lands at its own, quicker beat
  if (d.ranged) t += dist / d.ranged.speed;
  if (d.bolt) t += dist / d.bolt.speed;
  if (d.cannon) t += Math.abs(p.x - (w.gun?.x ?? f.x)) / d.cannon.speed;
  if (d.waves) t += Math.max(0, dist - 8) / d.waves.speed;
  if (d.thrown) t += d.thrown.flight + (d.thrown.kind === "grenade" ? 50 : 0);
  if (d.cutsRope) t += yardTarget(w, f) ? YARD.foeWarn + 18 : CARGO.warn + 14;
  return Math.round(t);
}

/** A yard a rope-cutter can bring down on the hero: the hero stands under it and the cutter is within reach of its pin. */
function yardTarget(w: World, f: Foe) {
  const p = w.player, AI = enemyType(f.type).ai;
  // never on a hero still reeling from a blow or just hauled back aboard: a yard on top of that is no longer a choice
  if (!AI.ropeCutter || p.state === "hurt" || p.invuln > 0) return undefined;
  // a hero who has just swung aboard onto a yard gets to stand on it a moment before anyone goes for its pin
  if (w.arrival?.kind === "yard" && w.tick - w.arrival.tick < BOARD.yardGrace) return undefined;
  // only a cutter who goes to the pin himself drops a yard: a hex from across the deck would hide whose doing it was
  if (enemyType(f.type).attacks[AI.ropeCutter]!.ranged || (AI.ropeCutRange ?? 64) > 64) return undefined;
  // a blade never parts chain rigging or an iron mast's halyard: a cutter does not go for a pin that only rings
  if (w.level.rigging === "iron" || w.level.rigging === "chain") return undefined;
  // a hero under it is crushed; one standing on it is dropped to the deck
  // (of the yards over him or under his feet, the one whose pin this man can reach)
  const range = AI.ropeCutRange ?? 64;
  const on = w.yards.filter((q) => q.state === "up" && p.onGround && Math.abs(p.y - q.y) < 0.5 && p.x >= q.x0 && p.x <= q.x1);
  const over = w.yards.filter((q) => q.state === "up" && q.y < p.y - 1 && p.x >= q.x0 && p.x <= q.x1 && yardOver(w, p.x, p.y) !== undefined);
  return [...on, ...over].find((q) => Math.abs(q.pinX - f.x) < range);
}

/** A foe on the hero's footing, free to swing, with a blade (not a shot, not a rope cut) his chooser would pick at
 * this distance and that reaches the hero from where he stands. */
function readyBlade(w: World, o: Foe): boolean {
  const p = w.player, T = enemyType(o.type), dist = Math.abs(o.x - p.x);
  if (o.state !== "move" || o.brain.passive || !o.onGround || o.brain.cooldown > 0 || Math.abs(o.y - p.y) >= 4) return false;
  const far = dist > T.ai.farDist;
  return Object.entries(T.ai.weights).some(([id, k]) => { const d = T.attacks[id]; return !!d && !isRangedAttack(d) && !d.cutsRope && (far ? k.far : k.near) > 0 && dist <= d.reach[1] + 6; });
}

export function tokenFree(w: World, f: Foe, id: string): boolean {
  // the hero's finisher is his moment: nobody starts a swing until it and its slow-mo are over
  if (w.player.state === "finisher" || w.slowmo > 0 || w.slowmoDelay > 0 || w.calm > 0) return false;
  const ranged = isRangedAttack(enemyType(f.type).attacks[id]!);
  if (ranged && w.rangedCalm > 0) return false;
  if (ranged && w.foes.some((o) => o !== f && o.state === "attack" && !isRangedAttack(enemyType(o.type).attacks[o.attack]!) && o.stateT < enemyType(o.type).attacks[o.attack]!.startup && o.stateT >= enemyType(o.type).attacks[o.attack]!.startup - TOKENS.windupGuard)) return false;
  // the next blade turn is promised to a foe pressing in after his ranged attack (for a few seconds at most)
  // (only to one the hero is facing: a turn promised behind his back would be a blow he cannot see coming)
  const facing = (o: Foe) => Math.sign(o.x - w.player.x) === w.player.facing;
  if (!ranged && w.foes.some((o) => o !== f && o.state !== "dead" && o.brain.pressIn && facing(o) && w.tick - o.brain.lastRanged < TOKENS.pressInFor)) return false;
  const busy = w.foes.filter((o) => o !== f && o.state === "attack" && isRangedAttack(enemyType(o.type).attacks[o.attack]!) === ranged).length;
  if (busy >= (ranged ? TOKENS.ranged : TOKENS.melee)) return false;
  // blade turns go round: one on the hero's deck and near him who has had his turn longer ago goes first (else
  // the front man takes every turn and the rest stand in their rank all fight)
  // (only to one whose blade could strike now: in a lane the man behind the front one cannot reach past him, and a
  // musket or a witch is no blade; and if nobody has struck for a while, the rules stand aside for one pick)
  const p = w.player, quiet = w.tick - w.lastFoeAttack > TOKENS.watchdog;
  if (!quiet && !ranged && w.foes.some((o) => o !== f && readyBlade(w, o) && o.brain.lastMelee < f.brain.lastMelee)) return false;
  // a shot gives way to a ready blade at the hero's side that has waited longer (a caster at work would book every beat)
  if (!quiet && ranged && w.foes.some((o) => o !== f && readyBlade(w, o) && Math.max(o.brain.lastMelee, o.brain.lastRanged) < f.brain.lastRanged)) return false;
  // the scheduler: this attack must not reach the hero within impactGap frames of another foe's booked impact
  // every frame this attack can land (a whirl lands again each rehit) must keep clear of the others' booked impacts
  const at = impactTick(w, f, id), d = enemyType(f.type).attacks[id]!, ats = [at];
  if (d.rehit) for (let k = d.rehit; k < d.active; k += d.rehit) ats.push(at + k);
  const gap = (w.sea && TOKENS.impactGapBySea[w.sea]) || TOKENS.impactGap;
  return !w.impacts.some((i) => i.foe !== f.id && ats.some((t) => Math.abs(i.tick - t) < gap));
}

export function startFoeAttack(w: World, f: Foe, id: string, chained = false, vault = false): void {
  startFoeAttackImpl(w, f, id, chained, vault);
}
setStartFoeAttack((w, f, id) => startFoeAttack(w, f, id));
function startFoeAttackImpl(w: World, f: Foe, id: string, chained: boolean, vault: boolean): void {
  if (f.brain.script[0] === id) f.brain.script.shift();
  f.brain.vault = vault; // set before the impact is booked: a vault strike lands at its own beat
  const AI = enemyType(f.type).ai, d = enemyType(f.type).attacks[id]!;
  f.attack = id;
  setState(f, "attack", attackLength(d));
  if (d.ranged) aim(w, f);
  w.lastFoeAttack = w.tick;
  if (isRangedAttack(d)) { w.rangedCalm = TOKENS.rangedCalm; f.brain.lastRanged = w.tick; }
  else f.brain.lastMelee = w.tick;
  f.brain.sigHp = w.player.wounds; f.brain.sigNear = false;
  // a foe with a blade who has just thrown in from range comes in for the next blade turn (the bell-ringer swings too)
  f.brain.pressIn = isRangedAttack(d) && Object.values(enemyType(f.type).attacks).some((q) => !isRangedAttack(q)) && w.foes.length > 1;
  // book when this reaches the hero (a feint or a vanish continuing into its real blow was booked at its start)
  if (!chained) {
    const t0 = impactTick(w, f, id);
    w.impacts.push({ tick: t0, foe: f.id });
    // a whirl can land again every rehit frames while it is live: book each of those too
    if (d.rehit) for (let k = d.rehit; k < d.active; k += d.rehit) w.impacts.push({ tick: t0 + k, foe: f.id });
    w.impacts.sort((a, b) => a.tick - b.tick);
  }
  if (d.cutsRope) {
    // pick the sling now and mark it: its shadow and a glint on its knot are the tell, not the cutter's body
    // a yard over the hero beats a crate: it is the bigger blow
    const p = w.player, yd = yardTarget(w, f), sling = w.cargo.filter((c) => c.state === "hanging").sort((a, c) => Math.abs(a.x - p.x) - Math.abs(c.x - p.x))[0];
    f.brain.slingId = yd ? yd.id : sling ? sling.id : -1;
  }
  // («Чёрная метка»: the elites hunt him; a captain who has lost a mark comes on harder)
  // (the first sea's men wait longer between blows, the second sea's a little: the voyage's pace rises with it; D127)
  f.brain.cooldown = Math.round(range(w.rng, AI.cooldown[0], AI.cooldown[1]) * (f.elite && carries(w, "black-spot") ? CURSED.spotCooldown : 1) * (f.brain.marks < (enemyType(f.type).marks ?? 1) ? MARK.press : 1) * ((w.sea && TOKENS.paceBySea[w.sea]) || 1));
  w.events.push({ t: "telegraph", id: f.id, attack: id, x: f.x, y: f.y, unparryable: !d.parryable, facing: f.facing });
}

/** Pick what to shoot: a powder barrel beside the hero when there is one in front, otherwise his chest. */
function aim(w: World, f: Foe): void {
  const p = w.player, AI = enemyType(f.type).ai;
  f.facing = p.x >= f.x ? 1 : -1;
  f.brain.aimY = p.y - 26;
  const barrel = w.barrels.find((b) => b.alive && Math.abs(b.x - p.x) < 40 && Math.sign(b.x - f.x) === f.facing && Math.abs(b.x - f.x) > 24);
  if (barrel && next(w.rng) < (AI.barrelChance ?? 0)) f.brain.aimY = barrel.y - 9;
  // the line is laid now, at the start of the aim: what the barrel shows is where the ball will go
  const d = Object.values(enemyType(f.type).attacks).find((q) => q.ranged);
  if (d?.ranged) { const mx = f.x + f.facing * d.ranged.muzzle[0], my = f.y + d.ranged.muzzle[1], tx = barrel && f.brain.aimY === barrel.y - 9 ? barrel.x : p.x; f.brain.aimSlope = Math.max(-MUSKET.maxSlope, Math.min(MUSKET.maxSlope, (f.brain.aimY - my) / Math.max(24, Math.abs(tx - mx)))); }
}

/** The deck gun fires: laid for the deck the hero stands on, the ball leaves the muzzle and rises or dips to it. */
export function fireGun(w: World, c: NonNullable<AttackDef["cannon"]>, owner: number): void {
  const p = w.player, gun = w.gun!, mx = gun.x + gun.facing * 22, my = gun.y - 10, deck = p.onGround ? p.y : groundBelow(w.level, p.x, p.y), aimY = deck + c.y;
  w.bullets.push({ x: mx, y: my, vx: gun.facing * c.speed, life: c.kind === "roundshot" ? Math.round(GUN.shotReach / c.speed) : 90, owner, kind: c.kind, climbTo: aimY });
  w.events.push({ t: "cannon", x: mx, y: my, dir: gun.facing });
}

/** Can he vault the hero now: the hero on his feet on the same planks, and planks at the hero's back to land on. */
export function canLeap(w: World, f: Foe, d: { leap?: { past: number } }): boolean {
  const p = w.player, side = Math.sign(p.x - f.x) || f.facing;
  return !!d.leap && p.onGround && f.onGround && Math.abs(p.y - f.y) < 4 && standsAt(w.level, p.x + side * d.leap.past, p.y, f.w, f.h);
}

function choose(w: World, f: Foe, dist: number): string {
  // (a vault only with planks at the hero's back to land on; a ringer has both fists on the rope: no hand-bell tolled)
  // (a teacher, the voyage's first man, throws only blows that can be parried: one lesson at a time; D127)
  const T = enemyType(f.type), ok = (id: string) => (!T.attacks[id]?.leap || canLeap(w, f, T.attacks[id]!)) && !(f.brain.rope && T.attacks[id]?.waves) && !(f.brain.teacher && !T.attacks[id]?.parryable);
  // a captain's script first (taken off it when it is actually thrown): a blow that cannot be thrown yet (a vault with
  // no planks at the hero's back) is waited for, not swapped for a jab; after SCRIPT_WAIT frames it is given up
  if (f.brain.script.length) {
    if (ok(f.brain.script[0]!)) { f.brain.scriptWait = 0; return f.brain.script[0]!; }
    if (++f.brain.scriptWait < SCRIPT_WAIT) return "";
    f.brain.script.shift(); f.brain.scriptWait = 0;
  }
  const ws = Object.entries(T.ai.weights).filter(([id]) => ok(id)).map(([id, k]) => [id, dist > T.ai.farDist ? k.far : k.near] as const);
  let r = next(w.rng) * ws.reduce((s, [, k]) => s + k, 0);
  for (const [id, k] of ws) { if (r < k) return id; r -= k; }
  return ws[ws.length - 1]![0];
}

export function stepFoe(w: World, f: Foe): void {
  const T = enemyType(f.type), AI = T.ai;
  if (f.flash > 0) f.flash--; // the white flash counts real frames, so it never outlasts a short freeze by much
  stepBurn(w, f); // a fire on him burns on through a freeze
  // «Рыбацкая сеть»: held in the net: no step, no blow, until it is shaken off (a blow on him cuts him out sooner)
  if (f.brain.guardT > 0) f.brain.guardT--;
  if (f.brain.armourT > 0) f.brain.armourT--;
  if (f.brain.smokeT > 0) { f.brain.smokeT--; f.brain.cooldown = Math.max(f.brain.cooldown, 2); } // («Кадило»: coughing in the incense, he starts no blow)
  if (f.brain.netT > 0) { f.brain.netT--; f.vx = 0; if (f.state === "move" || f.state === "attack") setState(f, "parried", 2); f.brain.cooldown = Math.max(f.brain.cooldown, 2); }
  stepBleed(w, f);
  if (f.freeze > 0) return; // world.step counts hitstop down after every actor has stepped
  f.stateT++;
  const b = f.brain, p = w.player;
  if (b.cooldown > 0) b.cooldown--;
  // an elite's signature waves, followed to the end of their run: jumped as one reached him, he is read when they die out
  const wd = b.waveFrom >= 0 ? T.attacks[f.attack]?.waves : undefined;
  if (b.waveFrom >= 0 && !wd) b.waveFrom = -1; // he has moved on to another blow: that toll is past reading
  if (wd) {
    const age = w.tick - b.waveFrom;
    const front = wd.speed * (age + 2), at = Math.abs(p.x - f.x);
    if (at <= front + 8 && !p.onGround) b.sigNear = true;
    // read the moment the front has run past him whole (a wave does not come back), or when it dies out
    if ((b.sigNear && front > at + 12) || age >= wd.life) { b.waveFrom = -1; if (b.sigNear && p.wounds === b.sigHp && p.state !== "dead" && f.state !== "dead") readSignature(w, f); }
  }
  if (f.state !== "stagger" && f.state !== "dead") {
    const slow = POSTURE.enemyRegen * (0.35 + 0.65 * (f.hp / T.hp));
    // torn off the ratlines he stays winded while he is still after the hero up there; once the fight is on his own
    // deck (the hero came down to him), the tear no longer weighs on him
    if (b.torn && f.onGround && p.onGround && Math.abs(p.y - f.y) < 4) b.torn = false;
    if (!b.torn) regenPosture(f, POSTURE.regenDelay, f.state === "guard" ? slow * 1.6 : slow, POSTURE.enemyMax); // torn off the ratlines, he gets no breath back until he stands on the yard
  }
  const ends = f.stateLen > 0 && f.stateT >= f.stateLen;
  if (f.state === "move" || f.state === "attack") b.taken = 0;
  const dx = p.x - f.x, dist = Math.abs(dx), playerAlive = p.state !== "dead" && w.phase === "fight";
  const sameLevel = Math.abs(p.y - f.y) < 20;

  switch (f.state) {
    case "move": {
      if (playerAlive) f.facing = dx >= 0 ? 1 : -1;
      // (a captain with blows on his script answers with those, not his riposte)
      if (b.riposte) { b.riposte = false; if (AI.riposte && !b.script.length && tokenFree(w, f, AI.riposte)) { startFoeAttack(w, f, AI.riposte); break; } }
      // a yard coming down: once its shadow has had time to register, anyone gets out from under it by the nearer end
      const falling = w.yards.find((yd) => ((yd.state === "cut" && yd.t >= YARD.foeReact) || yd.state === "falling") && f.x > yd.x0 - 8 && f.x < yd.x1 + 8 && f.y > yd.y);
      if (falling) { f.vx = approach(f.vx, (f.x - falling.x0 < falling.x1 - f.x ? -1.25 : 1.25) * AI.walkSpeed, FEEL.groundAccel * 0.6); footsteps(w, f); break; }
      if (!playerAlive || b.passive) { f.vx = approach(f.vx, 0, 0.3); break; }
      // react to the player's commitments
      if (p.state === "shoot" && p.stateT === 1 && dist > AI.dodgeMinDist && next(w.rng) < AI.dodgeShotChance) {
        setState(f, "dodge", 12); f.vx = -f.facing * 2.6; f.vy = -2.6; f.onGround = false;
        w.events.push({ t: "dodge", x: f.x, y: f.y });
        break;
      }
      // the hero's heavy winding up at him in reach: a blade man sees it coming (after a moment) and raises his guard
      // rather than be caught flat (guard, then punish); a heavy started inside his own tell still trades. Not a
      // shield man: against his shield the heavy is the answer, and it must stay one
      const ph = p.state === "attack" ? attackDef(p) : null;
      if (ph && ph.heavy && !b.passive && !b.shield && f.onGround && p.stateT >= HEAVY_READ && p.stateT < ph.startup && Math.sign(f.x - p.x) === p.facing && dist <= ph.reach[1] + f.w / 2 + 6 && Object.values(T.attacks).some((q) => !isRangedAttack(q))) {
        f.facing = dx >= 0 ? 1 : -1; setState(f, "guard", AI.guardFrames); break;
      }
      if (p.state === "attack" && p.stateT <= 2 && dist < AI.guardReactDist && next(w.rng) < AI.guardChance) {
        setState(f, "guard", AI.guardFrames);
        break;
      }
      // attack tokens: one blade and one shot at a time; the rest hang back at the edge of reach and wait their turn
      const busy = w.foes.filter((o) => o !== f && o.state === "attack").map((o) => isRangedAttack(enemyType(o.type).attacks[o.attack]!));
      const meleeBusy = busy.filter((r) => !r).length >= TOKENS.melee, rangedBusy = busy.filter((r) => r).length >= TOKENS.ranged;
      if (b.pressIn && w.tick - b.lastRanged >= TOKENS.pressInFor) b.pressIn = false;
      const myRanged = !b.pressIn && Object.values(T.attacks).some(isRangedAttack) && dist > AI.farDist;
      const waiting = myRanged ? rangedBusy : meleeBusy;
      // a man with a post (the flagship's mortar crew) keeps to it while the hero is not on him: he serves it
      // (a bell's ringer keeps to the rope whatever the hero does, and fights only a hero within his reach there)
      if (b.holdX >= 0 && f.onGround && (b.rope ? !(dist <= AI.attackDist && Math.abs(p.y - f.y) < 20) : Math.abs(p.x - f.x) > HOLD_LEAVE || Math.abs(p.y - f.y) > 30)) {
        f.vx = approach(f.vx, Math.abs(b.holdX - f.x) > 3 ? Math.sign(b.holdX - f.x) * AI.walkSpeed : 0, FEEL.groundAccel * 0.6);
        if (Math.abs(b.holdX - f.x) <= 3) f.facing = (Math.sign(p.x - f.x) || f.facing) as 1 | -1;
        footsteps(w, f);
        break;
      }
      let want = 0, planned = false; // planned: the route itself walks him to a takeoff or over an edge
      b.goingTo = NaN; // the takeoff he is walking to this frame, for the others to see
      const gusts = Object.values(T.attacks).some((d) => d.gust);
      // gun crew: stand behind the gun while the hero is within its shot; it shoots only from there and is swung round
      // on a hero behind it. A hero beyond its reach is no target: the crew leave the gun and fight with the rammer
      // he keeps to the gun while the hero is in its reach, or was a moment ago, or is coming on; at the muzzle it cannot bear
      const g0 = AI.gunCrew ? w.gun : null, gd = g0 ? Math.abs(p.x - g0.x) : 0;
      const inReach = !!g0 && gd <= GUN.shotReach - 10 && gd >= GUN.muzzleClear && Math.abs(p.y - g0.y) <= 50;
      b.offGun = inReach ? 0 : b.offGun + 1;
      const coming = !!g0 && p.vx * Math.sign(g0.x - p.x) > 0.3;
      const manned = g0 && w.tick >= b.gunOffUntil && gd >= GUN.muzzleClear && (inReach ? Math.abs(f.x - g0.x) <= Math.abs(f.x - p.x) || Math.abs(f.x - (g0.x - g0.facing * 16)) < 8 : b.offGun < GUN.leaveAfter || coming) ? g0 : null;
      const gun = manned && manned.turn === 0 ? manned : null, gunX = manned ? manned.x - manned.facing * 16 : f.x, atGun = !!manned && Math.abs(f.x - gunX) < 6;
      if (manned) {
        want = atGun ? 0 : Math.sign(gunX - f.x);
        if (atGun) f.facing = manned.facing as 1 | -1;
        // (a battery's gunner held at his gun leaves its laying and firing to the battery's beat, sim/battery.ts)
        if (gun && atGun && !b.rope && b.cooldown === 0 && Math.sign(p.x - gun.x) !== gun.facing) { gun.turn = GUN.turnFrames; b.cooldown = GUN.turnFrames + 10; w.events.push({ t: "gunTurn", x: gun.x, y: gun.y }); }
      } else if (waiting) {
        // wait your turn on your own side, in a rank: nearest waiter closest, each next one a slot further out
        const side = f.x >= p.x ? 1 : -1;
        const rank = w.foes.filter((o) => o !== f && o.state === "move" && (o.x >= p.x ? 1 : -1) === side && Math.abs(o.x - p.x) < dist).length;
        const slot = p.x + side * (AI.idealDist[1] + TOKENS.waitDist + rank * TOKENS.slotGap);
        // but a waiter the hero walks up to stands his ground (and guards) instead of backing away forever
        want = Math.abs(slot - f.x) > 4 ? Math.sign(slot - f.x) * 0.8 : 0;
        // walked up on while waiting: give ground towards the rank with the guard up
        if (dist < AI.idealDist[1] + 6 && p.state === "attack" && f.state === "move") { setState(f, "guard", AI.guardFrames); break; }
      } else if (AI.pushToRail && sameLevel && (gusts || p.x - w.level.left < 100 || w.level.right - p.x < 100)) {
        // the hero is near a rail: work round to his inner side, so the next blow drives him over (the wind herds from anywhere)
        const inner = p.x < (w.level.left + w.level.right) / 2 ? 1 : -1, spot = p.x + inner * (AI.idealDist[0] + 6);
        want = Math.abs(spot - f.x) > 6 ? Math.sign(spot - f.x) : 0;
      } else if (!sameLevel) want = dist > 8 ? Math.sign(dx) * 0.6 : 0; // another deck: the route below takes over
      else if (dist > (b.pressIn ? AI.farDist - 6 : AI.idealDist[1])) want = Math.sign(dx); // pressing in: right up to blade range
      else if (dist < AI.idealDist[0]) want = -Math.sign(dx);
      // a musket keeps its distance and its footing; gun crew stay with the gun and turn it on a hero above
      const shooter = !!manned || Object.values(T.attacks).some((d) => d.ranged || d.bolt), lobber = Object.values(T.attacks).some((d) => d.thrown);
      // a gun or a lob at a hero up on another deck needs room: under him there is no shot, so step back until there is
      const gunD = Object.values(T.attacks).find((d) => d.ranged || d.bolt), muz = gunD?.ranged?.muzzle ?? gunD?.bolt?.muzzle;
      const steep = !!muz && Math.abs(p.y - 26 - (f.y + muz[1])) > (gunD!.bolt ? HEX_MAX_SLOPE : MUSKET.maxSlope) * Math.max(24, dist - muz[0]);
      const L = w.level, inSight = (shooter || lobber) && clearLine(L, f.x, f.y - 26, p.x, p.y - 26);
      if ((shooter || lobber) && inSight && !manned && !sameLevel && p.y < f.y - 16 && (steep || dist < AI.farDist + 20)) want = -Math.sign(dx) || 1;
      // a hero on a yard: a rope-cutter who goes to the pin himself brings it down under him
      const pin = AI.ropeCutter && (AI.ropeCutRange ?? 64) <= 64 && !enemyType(f.type).attacks[AI.ropeCutter]!.ranged && p.onGround ? w.yards.find((q) => q.state === "up" && Math.abs(p.y - q.y) < 0.5 && p.x >= q.x0 && p.x <= q.x1) : undefined;
      // (the pin is on the deck at the bulwark: from another surface he takes the route there first)
      const g = f.onGround ? navGraph(L) : null, here = g ? surfaceOf(L, g, f.x, f.y, true) : undefined;
      // gun crew whose gun stands on another deck (up on the quarterdeck, say) take the route to it first
      const gunDeck = manned && g ? surfaceOf(L, g, manned.x - manned.facing * 16, manned.y, true) : undefined;
      // the pin stands on the bulwark at deck height; over a hatch, the nearest stretch of that deck within his reach
      const pinDeck = pin && g ? g.S.filter((s) => Math.abs(s.y - (pin.pinY + 14)) < 1).map((s) => ({ s, d: Math.max(0, s.x0 - pin.pinX, pin.pinX - s.x1) })).filter((c) => c.d < (AI.ropeCutRange ?? 64) - 10).sort((a, b) => a.d - b.d)[0]?.s : undefined;
      // one planted on a takeoff another foe is walking to goes on along his own route, out of the way
      const onTakeoff = w.foes.some((o) => o !== f && o.state !== "dead" && Math.abs(o.y - f.y) < 1 && Math.abs(o.brain.goingTo - f.x) < QUEUE_GAP);
      // (a gunner holds his gun's place even so while the hero is in its reach, but not against men who have waited
      // their turn at it all the while: he gives it up until they are past)
      const queueStuck = onTakeoff && w.foes.some((o) => o !== f && o.state !== "dead" && Math.abs(o.y - f.y) < 1 && Math.abs(o.brain.goingTo - f.x) < QUEUE_GAP && w.tick - o.brain.stuckAt < 60);
      // (stuck for a second after a waiter's patience ran out: his first step resets his wait, and the gunner went back
      // to his place in front of him before he was past)
      // (but a gun's place on the takeoff the others queue for is given up: he heads the queue up the route himself)
      // (given up, it stays given up a while: back at the gun a moment later he stood in the same men's way again, and
      // hopped up the route and back down to it over and over)
      if (manned && onTakeoff && queueStuck) b.gunOffUntil = w.tick + 600;
      if (manned && (!onTakeoff || (inReach && !queueStuck)) && (!gunDeck || !here || gunDeck.id === here.id)) { /* at the gun's own deck: the gun's place is his */ }
      else if (pin && f.onGround && !manned && (!pinDeck || !here || pinDeck.id === here.id)) want = Math.abs(pin.pinX - f.x) > 36 ? Math.sign(pin.pinX - f.x) : 0;
      // getting about the ship: on another surface than the hero (and with no clear shot at him), the first move of
      // the shortest route: walk to where it starts, then hop up, drop down or take the ratlines
      // a shooter or a lobber with the hero in sight still takes the route when he cannot fire from where he stands
      // (out of range, or nothing thrown or fired for a while): standing at the first edge is no plan
      else if (g && (manned || !inSight || pin || onTakeoff || dist > AI.attackDist || w.tick - b.lastRanged > RANGED_STALE)) {
        const there = manned && (!onTakeoff || (inReach && !queueStuck)) ? gunDeck : pin ? pinDeck : surfaceOf(L, g, p.x, p.y, p.onGround);
        // ratlines are not taken while the hero waits at their head, while another is on them, or when shaken off
        const blocked = (e: NavEdge) => e.kind === "climb" && (waiting || w.tick < b.noClimbUntil || Math.abs((L.shrouds ?? [])[e.shroud!]!.x1 - p.x) <= CLIMB_HEAD_CLEAR || w.foes.some((o) => o !== f && o.state === "climb" && o.brain.shroud === e.shroud));
        // the hero at the head of the only ratlines is no refuge: with no other way up, he climbs to meet him there
        const busy = (q: NavEdge) => q.kind === "climb" && (waiting || w.tick < b.noClimbUntil || w.foes.some((o) => o !== f && o.state === "climb" && o.brain.shroud === q.shroud));
        const e = here && there && here.id !== there.id ? firstMove(g, here.id, there.id, f.x, blocked) ?? firstMove(g, here.id, there.id, f.x, busy) : null;
        if (e) {
          const at = takeoff(e, f.x), to = g.S[e.to]!;
          // another foe nearer the same takeoff, between him and it, goes first: he waits a stride back (two pushing
          // for one lip hold each other off)
          // (one planted there, firing from it, is not ahead in the queue: he is passed; one waiting for the same
          // takeoff is)
          const ahead = w.foes.some((o) => o !== f && o.state !== "dead" && o.onGround && (Math.abs(o.vx) > 0.1 || Math.abs(o.brain.goingTo - at) < 4) && Math.abs(o.y - f.y) < 1 && Math.abs(o.x - f.x) < QUEUE_GAP &&
            Math.sign(o.x - f.x) === Math.sign(at - f.x) && (Math.abs(o.x - at) < Math.abs(f.x - at) || (Math.abs(o.x - at) === Math.abs(f.x - at) && o.id < f.id)));
          // a walk-off is flown the way the graph proved it: walked over at a steady pace, so past the takeoff in its
          // direction counts as there
          const walking = e.kind === "drop" && !!e.walkOff && (f.x - at) * e.walkOff > -1.5;
          // nor up or down onto a foothold another man already stands on (a crate step holds one body, not two)
          const land = e.kind === "hop" ? hopAim(at, to) : Math.max(to.x0, Math.min(to.x1, at + (e.walkOff ?? 0) * 8));
          // (the hero counts too: onto his own planks only where there is a stride's room beside him)
          const heroOn = p.onGround && Math.abs(p.y - to.y) < 1 && p.x >= to.x0 - 8 && p.x <= to.x1 + 8;
          const roomBy = heroOn ? [p.x - QUEUE_GAP, p.x + QUEUE_GAP].filter((x) => x >= to.x0 + 4 && x <= to.x1 - 4) : [];
          const taken = e.kind !== "climb" && (w.foes.some((o) => o !== f && o.state !== "dead" && o.onGround && Math.abs(o.y - to.y) < 1 && Math.abs(o.x - land) < QUEUE_GAP) || (heroOn && Math.abs(p.x - land) < QUEUE_GAP && roomBy.length === 0));
          const atIt = Math.abs(f.x - at) <= 1.5 || walking;
          // waiting his turn at it; a turn that never comes (two each waiting for the other) is taken after a while
          // (at it within a nudge: the crowd's jostling a pixel off the takeoff does not start his wait over)
          b.queueT = (ahead && !atIt) || (taken && Math.abs(f.x - at) <= 6) ? b.queueT + 1 : 0;
          if (b.queueT >= QUEUE_PATIENCE) b.stuckAt = w.tick;
          if (b.queueT > 0 && b.queueT < QUEUE_PATIENCE) { want = 0; b.goingTo = at; }
          else if (walking) { want = e.walkOff!; planned = true; }
          else if (Math.abs(f.x - at) > 1.5) { want = Math.sign(at - f.x); planned = true; b.goingTo = at; }
          else if (e.kind === "hop") {
            // the same hop the route graph proved with a foe's body (nav.launchHop / steerHop), from the very point
            setState(f, "hop", HOP.frames); f.x = at; f.vx = 0;
            // onto the hero's own planks, up or down: come down a stride beside him, never on his head (landed inside
            // him, the two were parted by a shove that swapped their sides)
            // (no stride of room there, a small platform: the end of it farthest from him)
            const far = Math.abs(p.x - (to.x0 + 4)) > Math.abs(p.x - (to.x1 - 4)) ? to.x0 + 4 : to.x1 - 4;
            const beside = heroOn && Math.abs(land - p.x) < QUEUE_GAP ? (roomBy.length ? roomBy.reduce((a, x) => (Math.abs(x - land) < Math.abs(a - land) ? x : a)) : far) : undefined;
            const plan = launchHop(f, to, e.over, beside);
            b.hopX = plan.x; b.hopY = plan.lip; b.hopUp = plan.up;
            w.events.push({ t: "dodge", x: f.x, y: f.y });
            break;
          } else if (e.kind === "drop") {
            if (e.walkOff) { want = e.walkOff; planned = true; } // over the edge
            else { setState(f, "hop", HOP.frames); f.dropThrough = 10; f.onGround = false; break; } // through the boards
          } else if (e.kind === "climb") { setState(f, "climb"); b.shroud = e.shroud!; b.climbT = 0; b.gripWait = 0; b.climbLost = 0; f.vx = 0; break; }
        }
      }
      // backing off, waiting his turn or closing in stops short of the end of whatever he stands on (a yard, a castle,
      // a crate): only the route takes him over an edge
      if (!planned && f.onGround && want !== 0 && groundBelow(w.level, f.x + Math.sign(want) * 6, f.y - 1) > f.y + 0.5) want = 0;
      // a bomb-thrower too close for his own blast who cannot back out of it (an edge or a wall at his heels) closes
      // to the hanger instead: standing there he could do neither, and stood still for half a minute (G3 pass 7)
      const bomber = Object.values(T.attacks).some((d) => d.thrown?.kind === "grenade"), back = -Math.sign(dx) || 1;
      if (bomber && sameLevel && !planned && f.onGround && dist >= AI.farDist - 6 && dist < BARREL.radius + 8 && (want === 0 || want === back) &&
        (groundBelow(w.level, f.x + back * 8, f.y - 1) > f.y + 0.5 || w.level.solids.some((q) => q.x0 < f.x + back * (f.w / 2 + 4) && q.x1 > f.x + back * (f.w / 2 + 4) && q.y0 < f.y - 0.5 && q.y1 > f.y - f.h))) want = Math.sign(dx);
      f.vx = approach(f.vx, want * AI.walkSpeed * (wetDepth(w, f) > 6 ? FLOOD.wade : 1) + (f.onGround ? deckDrift(w) : 0), FEEL.groundAccel * 0.6);
      footsteps(w, f);
      // systems first: bring the cargo down on a hero standing under it
      const sling = AI.ropeCutter ? w.cargo.find((c) => c.state === "hanging" && Math.abs(c.x - p.x) < 12 && Math.abs(c.x - f.x) < (AI.ropeCutRange ?? 64)) : undefined;
      if ((sling || yardTarget(w, f)) && b.cooldown === 0 && p.onGround && tokenFree(w, f, AI.ropeCutter!)) { startFoeAttack(w, f, AI.ropeCutter!); break; }
      // a hero standing with his back to the rail is an invitation to the wind
      const gustId = Object.keys(T.attacks).find((k) => T.attacks[k]!.gust && k !== AI.breakOut); // (the squall is only her answer to being pressed)
      const rail = f.facing > 0 ? w.level.right : w.level.left;
      if (gustId && b.cooldown === 0 && Math.abs(rail - p.x) < 130 && dist <= T.attacks[gustId]!.gust!.reach && Math.sign(dx) === f.facing && tokenFree(w, f, gustId)) { startFoeAttack(w, f, gustId); break; }
      if (AI.gunCrew) {
        // no gun on this deck: he fights with the rammer
        if (b.cooldown === 0 && dist < AI.farDist && sameLevel && tokenFree(w, f, "rammer")) { f.facing = dx >= 0 ? 1 : -1; startFoeAttack(w, f, "rammer"); }
        else if (gun && inReach && !b.rope && b.cooldown === 0 && atGun && Math.sign(dx) === gun.facing) { const id = choose(w, f, 999); if (tokenFree(w, f, id)) startFoeAttack(w, f, id); }
      } else if ((sameLevel || ((shooter || lobber) && dist > AI.farDist)) && b.cooldown === 0 && dist <= AI.attackDist) { // a gun or a lob reaches a hero on another deck
        const id = choose(w, f, b.pressIn ? 0 : dist), d = T.attacks[id]; // pressing in, he swings
        if (!d) break; // (waiting on a scripted blow he cannot throw yet)
        // a lob is never thrown into a melee the hero is already fighting: two threats at once read as one blur
        // (between blows it may: the scheduler keeps its landing clear of the blade's impact)
        // (nor a grenade at a hero inside its own blast: it would take the thrower with it)
        const crowded = d.thrown && (w.foes.some((o) => o !== f && o.state === "attack" && !isRangedAttack(enemyType(o.type).attacks[o.attack]!) && Math.abs(o.x - p.x) < 34) || (d.thrown.kind === "grenade" && dist < BARREL.radius + 8));
        // waiting his turn at the blade, a foe may throw in from range now and then, not every time the shot token frees
        const pestering = meleeBusy && isRangedAttack(d) && w.tick - b.lastRanged < TOKENS.waiterRangedGap;
        const outOfBlade = b.pressIn && (dist > AI.farDist || Math.sign(f.x - p.x) !== p.facing); // pressing in: in range and in front
        // nor does he start an unarmoured blow into the hero's heavy already winding up at him: it would only be cut out
        // of his hands (not a shield man: the heavy is the answer to his shield and must stay one)
        const comingHeavy = !!ph && ph.heavy && !b.shield && p.stateT < ph.startup && Math.sign(f.x - p.x) === p.facing && dist <= ph.reach[1] + f.w / 2 + 6;
        if (comingHeavy && !isRangedAttack(d) && !(d.heavy && d.startup / 2 < ph.startup - p.stateT)) { f.facing = dx >= 0 ? 1 : -1; setState(f, "guard", AI.guardFrames); break; }
        if (!crowded && !pestering && !outOfBlade && tokenFree(w, f, id)) startFoeAttack(w, f, id);
      }
      break;
    }
    case "attack": {
      const d = attackDef(f);
      if (d.feint && f.stateT === d.feint.at) {
        // the real blow comes now; unless the hero's heavy is already on its way, when the feint becomes a guard
        const ph = p.state === "attack" ? attackDef(p) : null, into = T.attacks[d.feint.into]!;
        if (ph && ph.heavy && !b.shield && p.stateT < ph.startup && Math.sign(f.x - p.x) === p.facing && Math.abs(dx) <= ph.reach[1] + f.w / 2 + 6 && !(into.heavy && into.startup / 2 < ph.startup - p.stateT)) { setState(f, "guard", AI.guardFrames); break; }
        startFoeAttack(w, f, d.feint.into, true); break;
      }
      if (d.teleport && f.stateT === d.startup) {
        // out of the fog behind the hero, already facing him
        // on the hero's own footing: behind him if a body fits there (no wall, planks underfoot), else the nearest
        // spot behind that fits, else the same in front
        const L = w.level, feet = p.onGround ? p.y : groundBelow(L, p.x, p.y - 1);
        const fits = (x: number) => standsAt(L, x, feet, f.w, f.h);
        const tp = d.teleport, reach = enemyType(f.type).attacks[tp.into]!.reach[1];
        // (the nearest to his usual stride first, up to 40 px out, all of them behind before any in front)
        const offs = [...Array(14).keys()].map((k) => 14 + k * 2).filter((o) => o <= Math.min(40, reach + 8)).sort((a, b) => Math.abs(a - tp.behind) - Math.abs(b - tp.behind));
        // («Лоцманский фонарь»: his back is lit: the fog gives nobody up behind him, only in front, where he sees them come)
        const lantern = carries(w, "pilot-lantern");
        const tx = [...(lantern ? [] : offs.map((o) => p.x - p.facing * o)), ...offs.map((o) => p.x + p.facing * o)].find(fits);
        if (lantern) charmFired(w, "pilot-lantern");
        f.vx = 0; f.vy = 0;
        // no room anywhere near him: struck from where he stood if the blade reaches, else called off
        if (tx === undefined && (Math.abs(p.y - f.y) > 4 || Math.abs(p.x - f.x) > reach + 6)) { setState(f, "move"); b.cooldown = Math.max(b.cooldown, AI.afterHurtCooldown); break; }
        if (tx !== undefined) { f.x = tx; f.y = feet; }
        f.facing = p.x >= f.x ? 1 : -1;
        w.events.push({ t: "appear", x: f.x, y: f.y });
        startFoeAttack(w, f, d.teleport.into, true);
        break;
      }
      // the lightning rod: the strike comes down into the raised iron a few frames before he drives it into the planks
      if (d.counter && f.stateT === 1 && Math.abs(p.x - f.x) < 40) f.vx = -Math.sign(p.x - f.x || f.facing) * STANCE.back; // (a step back into it: the guard is shown, not pressed on the hero)
      if (d.rod && f.stateT === d.startup - ROD_LEAD) w.events.push({ t: "lightning", x: f.x + f.facing * 10, y: f.y - 52 });
      if (d.leap && f.stateT === d.leap.at) {
        // the vault: off the staff, up over the hero and down at his back; with no planks for him there (a hatch, a
        // wall, the rail) or the hero on another footing, he stays and strikes from where he stands
        const side = Math.sign(p.x - f.x) || f.facing, tx = p.x + side * d.leap.past, T = d.startup - d.leap.at - 6;
        if (canLeap(w, f, d)) {
          f.vx = (tx - f.x) / T; f.vy = -FEEL.gravityDown * T / 2; f.onGround = false; b.hopX = f.x + side * 14; b.hopY = f.y; // (where the staff is planted)
          w.events.push({ t: "vault", x: f.x, y: f.y, dir: side });
        } else if (T_JAB in enemyType(f.type).attacks) { startFoeAttack(w, f, T_JAB); break; } // (the hero moved since: its own blow, its own booking) // no leap to be had: the staff jabbed instead, from the ground
      }
      // down at his back: turned to him before the blow
      if (d.leap && f.onGround && f.stateT > d.leap.at + 2 && f.stateT < d.startup) f.facing = p.x >= f.x ? 1 : -1;
      if (d.rehit && f.swingHit && (f.stateT - d.startup) % d.rehit === 0) f.swingHit = false; // a whirl can catch you again
      if (d.leap && !f.onGround && f.stateT < d.startup) { /* in the air over him: his own arc */ }
      else if (f.stateT <= d.startup + d.active && f.stateT > d.startup - 4) f.vx = f.facing * d.step;
      else f.vx = approach(f.vx, 0, 0.35);
      if (f.stateT === d.startup && !d.counter) w.events.push({ t: "strike", id: f.id, attack: f.attack, x: f.x, y: f.y, facing: f.facing, heavy: d.heavy, kind: "foe" });
      if (d.counter && f.stateT === STANCE.up) w.events.push({ t: "guardUp", x: f.x + f.facing * 6, y: f.y - 30 }); // (no swing: a ring of steel as the guard comes up)
      if (d.ranged && f.stateT === d.startup) {
        // the ball leaves the muzzle and runs straight to the aim point: up or down to another deck, the line you see
        const mx = f.x + f.facing * d.ranged.muzzle[0], my = f.y + d.ranged.muzzle[1], slope = b.aimSlope;
        w.bullets.push({ x: mx, y: my, vx: f.facing * d.ranged.speed, life: 40, owner: f.id, slope });
        w.events.push({ t: "shot", x: mx, y: my, dir: f.facing, feet: f.y, by: "foe", slope });
        f.vx = -f.facing * 1.2;
      } else if (d.thrown && f.stateT === d.startup) {
        // a lob that lands where the hero stands now: flight time is fixed, so the arc is solved for that
        const T = d.thrown.flight, g = 0.32, sx = f.x + f.facing * d.thrown.hand[0], sy = f.y + d.thrown.hand[1];
        const tx = p.x, ty = p.y - 2; // lands at the hero's feet: the shadow on the deck is the hit point
        w.bullets.push({ x: sx, y: sy, vx: (tx - sx) / T, vy: (ty - sy - 0.5 * g * T * T) / T, g, life: T * 3, owner: f.id, kind: d.thrown.kind, fuse: d.thrown.kind === "grenade" ? 50 : undefined, dud: d.thrown.kind === "grenade" && next(w.rng) < (enemyType(f.type).ai.dudChance ?? 0) });
        w.events.push({ t: "throw", x: sx, y: sy, kind: d.thrown.kind });
      } else if (d.cannon && f.stateT === d.startup && w.gun) {
        fireGun(w, d.cannon, f.id);
      } else if (d.gust && f.stateT === d.startup) {
        w.events.push({ t: "gust", x: f.x, y: f.y - 24, dir: f.facing });
        if (Math.sign(p.x - f.x) === f.facing && Math.abs(p.x - f.x) <= d.gust.reach && p.state !== "dead" && p.invuln === 0) {
          const braced = (p.state === "parry" || p.state === "block" || p.state === "blockhit") && p.onGround;
          // braced behind the guard he only slides; otherwise thrown back, not wounded, helpless for a moment (at the rail: over it)
          if (braced) { p.vx = f.facing * 1.6; setState(p, "blockhit", 10); w.events.push({ t: "brace", x: p.x, y: p.y, dir: f.facing }); }
          // (the squall, point-blank, puts him on his back for a while: missing it costs a beat, not just ground)
          else { setState(p, "hurt", d.gust.down ?? 18); p.vx = f.facing * d.gust.push; p.vy = -1.5; p.onGround = false; }
        }
      } else if (d.bolt && f.stateT === d.startup) {
        const mx = f.x + f.facing * d.bolt.muzzle[0];
        // a hex seeks the chest it was cast at: it climbs to a hero on a deck above
        const by = f.y + d.bolt.muzzle[1], slope = Math.max(-HEX_MAX_SLOPE, Math.min(HEX_MAX_SLOPE, (p.y - 26 - by) / Math.max(24, Math.abs(p.x - mx))));
        w.bullets.push({ x: mx, y: by, vx: f.facing * d.bolt.speed, life: 140, owner: f.id, kind: "bolt", slope: Math.abs(slope) > 0.05 ? slope : undefined });
        w.events.push({ t: "shot", x: mx, y: f.y + d.bolt.muzzle[1], dir: f.facing, feet: f.y, by: "foe", bolt: true });
      } else if (d.waves && f.stateT === d.startup) {
        for (const dir of [-1, 1]) w.bullets.push({ x: f.x + dir * 8, y: f.y - 4, vx: dir * d.waves.speed, life: d.waves.life, owner: f.id, kind: "wave", arc: d.arc });
        w.events.push(d.arc ? { t: "arc", x: f.x, y: f.y } : { t: "toll", x: f.x, y: f.y });
      } else if (d.cutsRope && f.stateT === d.startup) {
        const sling = w.cargo.find((c) => c.id === b.slingId && c.state === "hanging"), yd = w.yards.find((q) => q.id === b.slingId);
        if (sling) cutRope(w, sling);
        if (yd) cutYard(w, yd, YARD.foeWarn);
      } else if (!d.ranged && !d.thrown && !d.cutsRope && !d.waves && !d.teleport && !d.gust && !d.bolt && !d.cannon) foeStrikesPlayer(w, f, d, p);
      // an unparryable signature is read by coming through it whole, having been where it would have hit and having
      // answered it as it asks (over a blade or a wave that is jumped, braced against a gust, out of a whirl)
      if (!d.parryable && f.elite) {
        const rel = (p.x - f.x) * f.facing, t = f.stateT;
        // (waves run on after his attack ends: followed below, outside this state, until they die out)
        if (d.waves) { if (t === d.startup) b.waveFrom = w.tick; }
        else if (d.gust) { if (t >= d.startup && t < d.startup + d.active + 2 && rel >= 0 && rel <= d.gust.reach && (p.state === "block" || p.state === "parry")) b.sigNear = true; }
        else if (t >= d.startup - SIG_LATE && t < d.startup + d.active && rel >= d.reach[0] - p.w / 2 && rel <= d.reach[1] + p.w / 2 && (d.answer !== "jump" || (!p.onGround && t >= d.startup))) b.sigNear = true;
        if (!d.waves && t === d.startup + d.active + 2 && b.sigNear && p.wounds === b.sigHp && p.state !== "hurt" && p.state !== "dead") readSignature(w, f);
      }
      // her breakout done, she follows it up at once, on her own beat (the witch: a hex at the man she has just put on
      // his back, while he gets up)
      if (ends && f.attack === AI.breakOut && AI.riposte) { f.facing = dx >= 0 ? 1 : -1; startFoeAttack(w, f, AI.riposte, true); break; }
      if (ends) setState(f, "move");
      break;
    }
    case "guard":
      f.vx = approach(f.vx, 0, 0.4);
      if (playerAlive) f.facing = dx >= 0 ? 1 : -1;
      if (ends) setState(f, "move");
      break;
    case "guardhit":
      f.vx = approach(f.vx, 0, 0.3);
      if (ends) {
        // a rebound from the hero's guard returns to footwork; so does a heavy rung off his own guard: the hero is slow
        // to recover from it, and that is the moment to answer
        if (f.blocked || b.riposte || b.answerHeavy) { b.answerHeavy = false; setState(f, "move"); }
        else setState(f, "guard", AI.guardFrames);
      }
      break;
    case "hurt":
      // the punish is over: the guard comes up early enough to be seen before the next blow lands
      // (not off his back: a swept man stays down for the count)
      // (one with a breakout, the witch, answers being pressed with it instead: a squall through the blows)
      if (!b.tripped && (b.taken >= AI.punishHits || (AI.breakOut && b.breakNow)) && f.stateT >= 4 && !b.passive) {
        b.breakNow = false;
        f.facing = dx >= 0 ? 1 : -1;
        if (AI.breakOut) { b.taken = 0; startFoeAttack(w, f, AI.breakOut, true); } else setState(f, "guard", AI.guardFrames);
        break;
      }
      f.vx = approach(f.vx, 0, 0.3);
      if (ends) { b.tripped = false; setState(f, "move"); if (b.cooldown < AI.afterHurtCooldown) b.cooldown = AI.afterHurtCooldown; }
      break;
    case "climb": {
      // up the ratlines at a little under the hero's pace, a creak every few hand-holds, over onto the yard at the top
      const s = w.level.shrouds?.[b.shroud];
      if (!s) { setState(f, "move"); break; }
      // the hero gone down from aloft for a while: back down the way he came (a hero on this yard or one above still
      // counts: the ratlines are the way towards him)
      const heroUp = p.y <= s.y1 + 1;
      b.climbLost = heroUp ? 0 : b.climbLost + 1;
      const dirC = b.climbLost > CLIMB_GIVE_UP ? -1 : 1;
      const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0), before = Math.floor((b.climbT * len) / FEEL.climbStepPx);
      b.climbT = Math.max(0, Math.min(1, b.climbT + (dirC * FEEL.climbSpeed * CLIMB_FOE) / len));
      if (b.climbT <= 0 && dirC < 0) { f.x = s.x0; f.y = s.y0; f.onGround = true; f.dropThrough = 0; b.noClimbUntil = w.tick + CLIMB_RETRY; setState(f, "move"); return; }
      if (Math.floor((b.climbT * len) / FEEL.climbStepPx) > before) w.events.push({ t: "climbStep", x: f.x, y: f.y });
      f.vx = 0; f.vy = 0; f.dropThrough = 4; f.facing = (Math.sign(s.x1 - s.x0) || 1) as 1 | -1;
      f.x = s.x0 + (s.x1 - s.x0) * b.climbT; f.y = s.y0 + (s.y1 - s.y0) * b.climbT;
      if (b.climbT >= 1) {
        const top = w.level.platforms.find((q) => Math.abs(q.y - s.y1) < 1 && s.x1 >= q.x0 - 2 && s.x1 <= q.x1 + 2);
        const landX = top ? Math.max(top.x0 + 3, Math.min(top.x1 - 3, s.x1 + f.facing * 4)) : f.x;
        // over the top with the blade already moving: a hero waiting at the head meets a vault strike, not a free kill
        const near = Math.abs(p.x - landX) < 44 && Math.abs(p.y - s.y1) < 4;
        // the vault strike: only a blow that can be parried, a plain one if he has it, swung with a hand still on the yard
        const blows = Object.keys(T.attacks).filter((k) => { const q = T.attacks[k]!; return q.parryable && !isRangedAttack(q) && !q.feint && !q.teleport; });
        const id = blows.find((k) => !T.attacks[k]!.heavy) ?? blows[0];
        // the vault takes its turn like any blow: while another foe's blow is booked near when his would land, he
        // hangs at the head of the ratlines (still on them: a light blow rings off, a heavy tears him loose)
        let strike = !!(top && near && id);
        if (strike) {
          b.vault = true; const free = tokenFree(w, f, id!); b.vault = false;
          if (!free && b.gripWait < VAULT.holdMax) { b.gripWait++; return; }
          strike = free; // still not his turn after the hold: he comes over without the strike and waits on the yard
        }
        if (top) { f.x = landX; f.y = s.y1; f.onGround = true; f.dropThrough = 0; b.torn = false; } // on the yard: he has his breath back
        setState(f, "move"); f.onGround = !!top;
        if (strike) { f.facing = p.x >= f.x ? 1 : -1; startFoeAttack(w, f, id!, false, true); }
      }
      return; // held on the ratlines: no gravity
    }
    case "hop":
      // a hop up beside a deck: no drift until the feet are over the lip, then across onto the planks
      steerHop(f, { x: b.hopX, lip: b.hopY, up: b.hopUp });
      if ((f.onGround && f.stateT > 4) || ends) { setState(f, "move"); f.vx = 0; b.hopUp = false; }
      break;
    case "rise":
      // up her side hand over hand and over onto the planks: nothing else until he stands on them
      f.vx = 0;
      if (ends) { setState(f, "move"); if (b.cooldown < 24) b.cooldown = 24; if (!Number.isNaN(b.riseTo)) { f.x = b.riseTo; b.riseTo = NaN; } } // (up a hatch's ladder: out onto the planks beside it)
      break;
    case "parried":
    case "pulled":
    case "dodge":
      f.vx = approach(f.vx, 0, f.state === "pulled" ? 0.22 : 0.3);
      if (ends) { setState(f, "move"); if (b.cooldown < AI.afterHurtCooldown) b.cooldown = AI.afterHurtCooldown; }
      break;
    case "stagger":
      f.vx = approach(f.vx, 0, 0.3);
      if (ends) {
        // no health left: stays open to be finished; left long enough, he goes down on his own (a man his own crew's
        // grenade broke, say): a fall and a thud, and the lane is clear
        if (f.hp <= 0) { b.brokenT += f.stateLen; if (b.brokenT >= BROKEN_FALLS) { setState(f, "dead"); w.events.push({ t: "death", x: f.x, y: f.y, kind: "foe" }, { t: "bodyFall", x: f.x, y: f.y }); } else f.stateT = 0; break; }
        f.posture = POSTURE.enemyMax * 0.55;
        setState(f, "move");
      }
      break;
    case "dead":
      f.vx = approach(f.vx, 0, 0.1);
      if (f.stateT === 20) w.events.push({ t: "bodyFall", x: f.x, y: f.y }); // the body hits the deck
      break;
  }
  if (swimming(w, f)) { f.vy = Math.min(FLOOD.sink, f.vy); integrate(w, f, FLOOD.swimGravity); } // a foe in deep water sinks slowly
  else if (f.state === "rise") f.vy = 0; // (on her side or a hatch's ladder: held there until he is over)
  else integrate(w, f, FEEL.gravityDown);
}
