// The modifier hook bus. The sim already says what happened each step as events; here each event is read as a hook
// (a perfect parry, a finisher, a shot, ...) and handed to every modifier the hero carries, in carry order. A hook may
// change the world and push events of its own; those are dispatched in the same step, with a cap, so chains resolve
// at once and a loop cannot run away. Everything goes through the world's PRNG: replays stay exact.
import type { World, SimEvent } from "./types.ts";
import { next } from "./rng.ts";

export type HookName =
  | "onParryPerfect" | "onFinisher" | "onShot" | "onHookPull" | "onOverboard" | "onExplosion" | "onRopeCut"
  | "onHit" | "onBlock" | "onLand" | "onKill" | "onHurt";

export interface HookCtx {
  w: World;
  e: SimEvent;
  stacks: number; // copies of this modifier carried
  /** A chance that stacks hyperbolically with the copies carried: p = 1 - 1/(1 + a*stacks), rolled on the world PRNG. */
  roll: (a: number) => boolean;
}
export type Hook = (c: HookCtx) => void;
export interface ModHooks { id: string; hooks: Partial<Record<HookName, Hook>> }

/** Chance effects stack hyperbolically (CLAUDE.md): never certain, each copy worth less than the one before. */
export const hyperbolic = (a: number, x: number) => 1 - 1 / (1 + a * x);

/** Which hook an event is, from the hero's side. */
export function hookOf(e: SimEvent): HookName | null {
  switch (e.t) {
    case "parry": return e.target === "player" ? "onParryPerfect" : null;
    case "finisher": return "onFinisher";
    case "shot": return e.by === "player" ? "onShot" : null;
    case "hookAttach": return e.on === "foe" ? "onHookPull" : null;
    case "overboard": return e.kind === "foe" ? "onOverboard" : null;
    case "explosion": return "onExplosion";
    case "ropeCut": case "yardCut": return "onRopeCut";
    case "hit": return e.target === "foe" ? "onHit" : "onHurt";
    case "block": return e.target === "player" ? "onBlock" : null;
    case "land": return e.kind === "player" ? "onLand" : null;
    case "death": return e.kind === "foe" ? "onKill" : null;
    default: return null;
  }
}

/** Does the hero carry this charm? (for the few that act inside a sim step, where no hook can reach: D075, D077) */
export const carries = (w: World, id: string): boolean => w.mods.some((m) => m.id === id);
/** A charm acting inside a step says so in the world, as a hook's does: a chime and a glint at the hero. */
export const charmFired = (w: World, id: string): void => { w.events.push({ t: "talisman", id, x: w.player.x, y: w.player.y - 44 }); };

export const MAX_HOOK_EVENTS = 64; // per step: a chain of hooks deeper than this is cut off

/** Hand this step's events to the carried modifiers, in order; events the hooks raise are handed on too. */
export function dispatchHooks(w: World, registry: Readonly<Record<string, ModHooks>>): void {
  if (!w.mods.length) return;
  for (let i = 0; i < w.events.length && i < MAX_HOOK_EVENTS; i++) {
    const e = w.events[i]!, name = hookOf(e);
    if (!name) continue;
    for (const m of w.mods) {
      const hook = registry[m.id]?.hooks[name];
      if (hook) hook({ w, e, stacks: m.stacks, roll: (a) => next(w.rng) < hyperbolic(a, m.stacks) });
    }
  }
}
