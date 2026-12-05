import { FEEL } from "../data/feel.ts";
import { attackLength } from "../data/attacks.ts";
import { POSTURE } from "../data/combat.ts";
import { enemyType } from "../data/enemies.ts";
import { approach, integrate, footsteps, regenPosture, setState } from "./body.ts";
import { attackDef, foeStrikesPlayer } from "./combat.ts";
import { next, range } from "./rng.ts";
import type { Foe, World } from "./types.ts";

export function createFoe(type: string, id: number, x: number, y: number): Foe {
  const T = enemyType(type), AI = T.ai;
  return {
    id, kind: "foe", type, x, y, vx: 0, vy: 0, w: T.w, h: T.h, onGround: true, dropThrough: 0, facing: -1,
    hp: T.hp, posture: 0, postureIdle: 0, state: "move", stateT: 0, stateLen: 0, attack: "", swingHit: false, blocked: false,
    freeze: 0, invuln: 0, flash: 0, walkPhase: 0,
    brain: { cooldown: AI.openingDelay, blocksInRow: 0, guardLeft: 0, riposte: false, thinkIn: 0, passive: false, taken: 0 },
  };
}

export function startFoeAttack(w: World, f: Foe, id: string): void {
  const AI = enemyType(f.type).ai, d = enemyType(f.type).attacks[id]!;
  f.attack = id;
  setState(f, "attack", attackLength(d));
  f.brain.cooldown = Math.round(range(w.rng, AI.cooldown[0], AI.cooldown[1]));
  w.events.push({ t: "telegraph", id: f.id, attack: id, x: f.x, y: f.y, unparryable: !d.parryable, facing: f.facing });
}

function choose(w: World, f: Foe, dist: number): string {
  const ws = Object.entries(enemyType(f.type).ai.weights).map(([id, k]) => [id, dist > enemyType(f.type).ai.farDist ? k.far : k.near] as const);
  let r = next(w.rng) * ws.reduce((s, [, k]) => s + k, 0);
  for (const [id, k] of ws) { if (r < k) return id; r -= k; }
  return ws[ws.length - 1]![0];
}

export function stepFoe(w: World, f: Foe): void {
  const T = enemyType(f.type), AI = T.ai;
  if (f.flash > 0) f.flash--; // the white flash counts real frames, so it never outlasts a short freeze by much
  if (f.freeze > 0) return; // world.step counts hitstop down after every actor has stepped
  f.stateT++;
  const b = f.brain, p = w.player;
  if (b.cooldown > 0) b.cooldown--;
  if (f.state !== "stagger" && f.state !== "dead") {
    const slow = POSTURE.enemyRegen * (0.35 + 0.65 * (f.hp / T.hp));
    regenPosture(f, POSTURE.regenDelay, f.state === "guard" ? slow * 1.6 : slow, POSTURE.enemyMax);
  }
  const ends = f.stateLen > 0 && f.stateT >= f.stateLen;
  if (f.state === "move" || f.state === "attack") b.taken = 0;
  const dx = p.x - f.x, dist = Math.abs(dx), playerAlive = p.state !== "dead" && w.phase === "fight";
  const sameLevel = Math.abs(p.y - f.y) < 20;

  switch (f.state) {
    case "move": {
      if (playerAlive) f.facing = dx >= 0 ? 1 : -1;
      if (b.riposte) { b.riposte = false; if (AI.riposte) { startFoeAttack(w, f, AI.riposte); break; } }
      if (!playerAlive || b.passive) { f.vx = approach(f.vx, 0, 0.3); break; }
      // react to the player's commitments
      if (p.state === "shoot" && p.stateT === 1 && dist > AI.dodgeMinDist && next(w.rng) < AI.dodgeShotChance) {
        setState(f, "dodge", 12); f.vx = -f.facing * 2.6; f.vy = -2.6; f.onGround = false;
        w.events.push({ t: "dodge", x: f.x, y: f.y });
        break;
      }
      if (p.state === "attack" && p.stateT <= 2 && dist < AI.guardReactDist && next(w.rng) < AI.guardChance) {
        setState(f, "guard", AI.guardFrames);
        break;
      }
      let want = 0;
      if (!sameLevel) want = dist > 8 ? Math.sign(dx) * 0.6 : 0; // wait under the player rather than chase upward
      else if (dist > AI.idealDist[1]) want = Math.sign(dx);
      else if (dist < AI.idealDist[0]) want = -Math.sign(dx);
      f.vx = approach(f.vx, want * AI.walkSpeed, FEEL.groundAccel * 0.6);
      footsteps(w, f);
      if (sameLevel && b.cooldown === 0 && dist <= AI.attackDist) startFoeAttack(w, f, choose(w, f, dist));
      break;
    }
    case "attack": {
      const d = attackDef(f);
      if (f.stateT <= d.startup + d.active && f.stateT > d.startup - 4) f.vx = f.facing * d.step;
      else f.vx = approach(f.vx, 0, 0.35);
      if (f.stateT === d.startup) w.events.push({ t: "strike", id: f.id, attack: f.attack, x: f.x, y: f.y, facing: f.facing, heavy: d.heavy, kind: "foe" });
      foeStrikesPlayer(w, f, d, p);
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
        if (f.blocked || b.riposte) setState(f, "move"); // a rebound from the hero's guard returns to footwork
        else setState(f, "guard", AI.guardFrames);
      }
      break;
    case "hurt":
      // the punish is over: the guard comes up early enough to be seen before the next blow lands
      if (b.taken >= AI.punishHits && f.stateT >= 4 && !b.passive) { setState(f, "guard", AI.guardFrames); f.facing = dx >= 0 ? 1 : -1; break; }
      f.vx = approach(f.vx, 0, 0.3);
      if (ends) { setState(f, "move"); if (b.cooldown < AI.afterHurtCooldown) b.cooldown = AI.afterHurtCooldown; }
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
        if (f.hp <= 0) { f.stateT = 0; break; } // no health left: stays open until finished
        f.posture = POSTURE.enemyMax * 0.55;
        setState(f, "move");
      }
      break;
    case "dead":
      f.vx = approach(f.vx, 0, 0.1);
      if (f.stateT === 20) w.events.push({ t: "bodyFall", x: f.x, y: f.y }); // the body hits the deck
      break;
  }
  integrate(w, f, FEEL.gravityDown);
}
