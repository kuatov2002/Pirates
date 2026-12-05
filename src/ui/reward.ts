// The flagship's strongroom: when a sea's flagship is taken, three things from her hold are laid out and the hero
// takes one, free. Only what he can use now is offered: a blow or a chain modifier while his chain has an empty slot,
// a longer chain while it can grow, charms he does not carry; stores and the surgeon fill in if nothing else is left.
import { A } from "../sim/actions.ts";
import { int } from "../sim/rng.ts";
import { CHAIN } from "../data/chain.ts";
import { TALISMANS } from "../data/modifiers.ts";
import { apply, usable, TECHS, CMODS, type Ware } from "./port.ts";
import type { RunFlow } from "./runflow.ts";

export interface Reward { wares: Ware[]; cursor: number }
export const REWARD_CHOICES = 3;

export function openReward(fl: RunFlow): Reward {
  const r = fl.run.rng, pick = <T,>(xs: readonly T[]) => xs[int(r, 0, xs.length - 1)]!;
  const owned = new Set(fl.mods.map((m) => m.id)), charms = TALISMANS.filter((k) => !owned.has(k) && !fl.locked.has(`talisman:${k}`));
  const pool: Ware[] = [];
  if (fl.build.chain.some((s) => s === null)) pool.push({ kind: "tech", id: pick(TECHS.filter((t) => !fl.locked.has(`tech:${t}`))) }, { kind: "chainMod", id: pick(CMODS.filter((m) => !fl.locked.has(`chainMod:${m}`))) });
  if (fl.build.chain.length < CHAIN.maxSlots) pool.push({ kind: "slot" });
  for (let i = charms.length - 1; i > 0; i--) { const j = int(r, 0, i); [charms[i], charms[j]] = [charms[j]!, charms[i]!]; }
  pool.push(...charms.slice(0, REWARD_CHOICES).map((id): Ware => ({ kind: "talisman", id })));
  const wares: Ware[] = [];
  while (wares.length < REWARD_CHOICES && pool.length) wares.push(pool.splice(int(r, 0, pool.length - 1), 1)[0]!);
  for (const fill of [{ kind: "surgeon" }, { kind: "stores" }] as Ware[]) if (wares.length < REWARD_CHOICES && usable(fl, fill)) wares.push(fill);
  while (wares.length < REWARD_CHOICES) wares.push({ kind: "stores" });
  return { wares, cursor: 1 };
}

/** Left and right look over the three; light or jump takes the one under the cursor. */
export function stepReward(fl: RunFlow, rw: Reward, pressed: number): "uiMove" | "loot" | null {
  const dir = (pressed & A.right ? 1 : 0) - (pressed & A.left ? 1 : 0);
  if (dir) { rw.cursor = (rw.cursor + dir + rw.wares.length) % rw.wares.length; return "uiMove"; }
  if (!(pressed & (A.light | A.jump))) return null;
  apply(fl, rw.wares[rw.cursor]!);
  fl.reward = null;
  return "loot";
}
