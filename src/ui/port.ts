// The port between a sea's last boarding and its flagship: three stalls on the quay. The cutler sells techniques,
// chain modifiers and a longer chain; the talisman seller her charms; the chandler stores and the surgeon's care.
// Prices are in coins taken from boarded ships. A bell restocks the stalls for a coin; the gangplank leaves. Pure:
// what is for sale, what it costs, and what buying it does to the run.
import { A } from "../sim/actions.ts";
import { int, type Rng } from "../sim/rng.ts";
import { CHAIN, TATTOO_IDS, type Slot, type TechId, type ChainModId, type TattooId } from "../data/chain.ts";
import { TALISMANS, MODS } from "../data/modifiers.ts";
import type { RunFlow } from "./runflow.ts";
import type { TrophyId } from "../data/trophies.ts";
import { HEIRLOOM, HEIRLOOMS, type HeirloomId } from "../data/journal.ts";

export type Ware =
  | { kind: "tech"; id: TechId } | { kind: "chainMod"; id: ChainModId } | { kind: "slot" }
  | { kind: "talisman"; id: string } | { kind: "stores" } | { kind: "surgeon" } | { kind: "tattoo"; ink?: TattooId }
  | { kind: "coins" } | { kind: "trophy"; id: TrophyId }; // (heirlooms only: a purse, a captain's blow kept from before)
// null: sold; inking: the tattooist's needle is out, the hero choosing which slot of his chain takes the ink
export interface Port { wares: (Ware | null)[]; cursor: number; restocks: number; inking: number | null; ink?: TattooId } // ink: the kind of the tattoo being put on
export const PORT = {
  price: { tech: 3, chainMod: 2, slot: 5, talisman: 4, stores: 1, surgeon: 2, tattoo: 4, coins: 0, trophy: 0 } as Record<Ware["kind"], number>,
  restock: 1, // a coin for the bell
  stores: 3, // barrels a coin buys
};
export const TECHS: TechId[] = ["lunge", "sweep", "pommel", "chop", "risecut", "dthrust", "spincut", "bootkick", "hiltstrike", "corkscrew", "fallcut", "dirk", "disarm", "ram", "whirlspin", "deckslash"], CMODS: ChainModId[] = ["keen", "lead", "long", "heavy-hand", "salt-edge", "burning-blade", "twin", "recoil", "rust", "long-reach", "quickdraw", "breach", "overboard-push", "uplift", "hooked-blade", "bosun-pause", "refund", "chain-hit", "mirror", "echo", "rope-cutter", "powder-charge", "deflector", "drench", "windward"];

function stock(r: Rng, fl: RunFlow): (Ware | null)[] {
  const owned = new Set(fl.mods.map((m) => m.id)), charms = TALISMANS.filter((k) => !owned.has(k) && !fl.locked.has(`talisman:${k}`));
  const pick = <T,>(xs: T[]) => xs[int(r, 0, xs.length - 1)]!, techs = TECHS.filter((t) => !fl.locked.has(`tech:${t}`)), cmods = CMODS.filter((m) => !fl.locked.has(`chainMod:${m}`));
  return [
    { kind: "tech", id: pick(techs) }, { kind: "chainMod", id: pick(cmods) }, fl.build.chain.length < CHAIN.maxSlots ? { kind: "slot" } : { kind: "chainMod", id: pick(cmods) },
    charms.length ? { kind: "talisman", id: pick(charms) } : null, charms.length > 1 ? { kind: "talisman", id: pick(charms) } : null,
    { kind: "stores" }, { kind: "surgeon" }, { kind: "tattoo", ink: pick(TATTOO_IDS) },
  ];
}

export function openPort(fl: RunFlow): Port { return { wares: stock(fl.run.rng, fl), cursor: 0, restocks: 0, inking: null }; }

/** The quay's stops in order: the wares, then the bell, then the gangplank. */
export const stops = (p: Port) => p.wares.length + 2;
export const BELL = (p: Port) => p.wares.length, PLANK = (p: Port) => p.wares.length + 1;

/** What it costs him: «Медаль ганзы» takes a coin off anything that costs more than one. */
export function price(w: Ware, fl?: RunFlow): number { const c = PORT.price[w.kind]; return fl?.mods.some((m) => m.id === "hansa-medal") && c > 1 ? c - 1 : c; }

/** Can the hero use it now (room in the chain for a blow, a charm not already carried)? */
export function usable(fl: RunFlow, w: Ware): boolean {
  if (w.kind === "tech" || w.kind === "chainMod") return fl.build.chain.some((s) => s === null);
  if (w.kind === "talisman") return !fl.mods.some((m) => m.id === w.id);
  if (w.kind === "surgeon") return fl.run.hp < fl.run.maxHp && !fl.mods.some((m) => m.id === "leaky-flask"); // («Пробитая фляга»: no surgeon will see him)
  if (w.kind === "tattoo") return fl.build.tattoos.length < fl.build.chain.length;
  return true;
}

export function apply(fl: RunFlow, w: Ware): void {
  const chain = fl.build.chain;
  if (w.kind === "tech" || w.kind === "chainMod") chain[chain.indexOf(null)] = w.id as Slot;
  if (w.kind === "slot") chain.push(null);
  if (w.kind === "talisman") fl.mods.push({ id: w.id, stacks: 1 });
  if (w.kind === "stores") fl.run.provisions += PORT.stores;
  if (w.kind === "surgeon") fl.run.hp = fl.run.maxHp;
  if (w.kind === "coins") fl.run.gold += HEIRLOOM.purse;
  if (w.kind === "trophy" && !fl.build.trophies.includes(w.id)) { fl.build.trophies.push(w.id); fl.build.charged[fl.build.trophies.length - 1] = true; }
}

export type PortSound = "uiMove" | "buy" | "refuse" | "bell" | "ink" | null;

/** One step on the quay. Returns the sound, and "leave" when the hero walks down the gangplank. */
export function stepPort(fl: RunFlow, p: Port, pressed: number): PortSound | "leave" {
  const dir = (pressed & A.right ? 1 : 0) - (pressed & A.left ? 1 : 0);
  if (p.inking !== null) {
    // the needle is out: left and right choose the slot, light puts the ink on it (a slot is inked once)
    const n = fl.build.chain.length;
    if (dir) { p.inking = (p.inking + dir + n) % n; return "uiMove"; }
    if (!(pressed & (A.light | A.jump))) return null;
    if (fl.build.tattoos.includes(p.inking)) return "refuse";
    fl.build.inks = [...(fl.build.inks ?? []), ...Array(Math.max(0, fl.build.tattoos.length - (fl.build.inks?.length ?? 0))).fill("whale")]; // (slots inked before D085)
    fl.build.tattoos.push(p.inking); fl.build.inks.push(p.ink ?? "whale"); p.inking = null;
    return "ink";
  }
  if (dir) { p.cursor = (p.cursor + dir + stops(p)) % stops(p); return "uiMove"; }
  if (!(pressed & (A.light | A.jump))) return null;
  if (p.cursor === PLANK(p)) return "leave";
  if (p.cursor === BELL(p)) {
    if (fl.run.gold < PORT.restock) return "refuse";
    fl.run.gold -= PORT.restock; p.restocks++; p.wares = stock(fl.run.rng, fl); return "bell";
  }
  const w = p.wares[p.cursor];
  if (!w || fl.run.gold < price(w, fl) || !usable(fl, w)) return "refuse";
  fl.run.gold -= price(w, fl); apply(fl, w); p.wares[p.cursor] = null;
  if (w.kind === "tattoo") p.ink = w.ink ?? "whale";
  if (w.kind === "tattoo") p.inking = fl.build.tattoos.length === 0 ? 0 : [...Array(fl.build.chain.length).keys()].find((i) => !fl.build.tattoos.includes(i)) ?? 0;
  return "buy";
}

/** The old chest in the hold of the hero's own ship: the heirlooms the ship's log has opened, up to three, for the next
 * voyage to start with (the keepsake only once a captain's blow has been taken). */
export function heirloomWares(locked: ReadonlySet<string>, keepsake: TrophyId | null): Ware[] {
  const as: Record<HeirloomId, Ware | null> = { stores: { kind: "stores" }, keen: { kind: "chainMod", id: "keen" }, keepsake: keepsake ? { kind: "trophy", id: keepsake } : null, purse: { kind: "coins" }, hanger: { kind: "slot" } };
  // the newest heirlooms first: what the log has opened is what the chest shows
  return [...HEIRLOOMS].reverse().filter((h) => !locked.has(`heirloom:${h}`)).map((h) => as[h]).filter((x): x is Ware => !!x).slice(0, 3);
}

/** The modifier a ware is, if it is one (a blow, a chain modifier, a charm, a captain's blow): what its preview fits. */
export function modOfWare(w: Ware): string | null {
  if (w.kind === "talisman") return MODS[w.id] ? w.id : null;
  if (w.kind === "tech" || w.kind === "chainMod") return Object.values(MODS).find((m) => m.slot === w.id)?.id ?? null;
  if (w.kind === "trophy") return Object.values(MODS).find((m) => m.trophy === w.id)?.id ?? null;
  return null;
}
