// Scripted players for balance sims and captures. A bot reads only what a human can see on screen (foe pose and
// how long it has been winding up), reacts after a human-like delay drawn from its own PRNG, and returns a held mask.
import { A } from "./actions.ts";
import { enemyType } from "../data/enemies.ts";
import { makeRng, next, int, type Rng } from "./rng.ts";
import type { World } from "./types.ts";

export type Policy = "newbie" | "skilled" | "expert";

interface Profile { reaction: [number, number]; parryLead: [number, number]; aggression: number; usePistol: number; jumpThrust: number }
const PROFILES: Record<Policy, Profile> = {
  newbie: { reaction: [14, 26], parryLead: [-4, 20], aggression: 0.5, usePistol: 0.1, jumpThrust: 0.15 },
  skilled: { reaction: [9, 16], parryLead: [-3, 17], aggression: 0.35, usePistol: 0.4, jumpThrust: 0.65 },
  expert: { reaction: [6, 10], parryLead: [1, 12], aggression: 0.45, usePistol: 0.6, jumpThrust: 0.9 },
};

export interface Bot { policy: Policy; rng: Rng; plan: number[]; seenAttack: number; mashIn: number }

export function createBot(policy: Policy, seed: number): Bot {
  return { policy, rng: makeRng(seed ^ 0x5bd1e995), plan: [], seenAttack: -1, mashIn: 0 };
}

const hold = (b: Bot, at: number, mask: number, frames: number) => {
  for (let i = 0; i < frames; i++) b.plan[at + i] = (b.plan[at + i] ?? 0) | mask;
};

export function botInput(b: Bot, w: World): number {
  const pr = PROFILES[b.policy], p = w.player;
  // in a group: answer the nearest foe that is swinging, otherwise fence the nearest one
  const alive = w.foes.filter((o) => o.state !== "dead");
  const by = (list: typeof alive) => list.sort((a, c) => Math.abs(a.x - p.x) - Math.abs(c.x - p.x))[0];
  const f = by(alive.filter((o) => o.state === "attack")) ?? by(alive);
  if (w.phase === "dead") return w.phaseT > 40 && w.phaseT % 2 ? A.jump : 0;
  let out = b.plan.shift() ?? 0;
  if (!f || f.state === "dead" || p.state === "dead") return out;
  const dx = f.x - p.x, dist = Math.abs(dx), toward = dx > 0 ? A.right : A.left, away = dx > 0 ? A.left : A.right;

  // a new windup: plan the answer once, after the reaction delay
  if (f.state === "attack" && f.stateT <= 1 && b.seenAttack !== w.tick - f.stateT) {
    b.seenAttack = w.tick - f.stateT;
    const d = enemyType(f.type).attacks[f.attack];
    const react = int(b.rng, pr.reaction[0], pr.reaction[1]);
    if (d && !d.parryable) {
      const right = next(b.rng) < pr.jumpThrust; // how often this player reads the answer correctly
      const ans = right ? (d.answer ?? "jump") : "jump";
      if (ans === "jump") hold(b, Math.max(react, d.startup - 12), A.jump | (Math.abs(f.x - p.x) < 40 ? toward : 0), 16);
      else if (ans === "back") hold(b, react, away, 30);
      else if (ans === "move") hold(b, react, away, 22);
      else if (ans === "brace") hold(b, Math.max(react, d.startup - 10), A.parry, 16);
      else if (ans === "stay" && p.loaded && next(b.rng) < pr.usePistol) hold(b, react, A.shoot, 1);
    } else if (d) {
      const lead = int(b.rng, pr.parryLead[0], pr.parryLead[1]);
      const at = Math.max(react, d.startup - lead);
      // face the attacker before the parry (a foe that reappeared behind you)
      if (Math.sign(f.x - p.x) !== p.facing) hold(b, Math.max(0, at - 3), toward, 2);
      hold(b, at, A.parry, b.policy === "newbie" ? 2 : 3);
    }
  }
  if (b.plan.length) return out;

  if (b.policy === "newbie" && dist < 60 && --b.mashIn <= 0) {
    b.mashIn = int(b.rng, 4, 9);
    out |= next(b.rng) < 0.6 ? A.parry : A.light;
  }
  // open windows: finish a broken guard, punish recovery, otherwise keep a fencing distance and press
  if (f.state === "stagger") return dist > 26 ? toward : w.tick % 2 ? A.light : 0;
  const recovering = f.state === "parried" || f.state === "hurt" || f.state === "pulled" ||
    (f.state === "attack" && f.stateT > (enemyType(f.type).attacks[f.attack]?.startup ?? 99) + 4);
  if (recovering && dist < 34) return out | (w.tick % 6 === 0 ? A.light : 0);
  if (dist > 34) out |= toward;
  else if (dist < 20) out |= away;
  else if (f.state === "move" && w.tick % 30 === 0 && next(b.rng) < pr.aggression) hold(b, 0, next(b.rng) < 0.25 ? A.heavy : A.light, 1);
  if (dist > 90 && p.loaded && next(b.rng) < pr.usePistol * 0.02) hold(b, 0, A.shoot, 1);
  return out;
}
