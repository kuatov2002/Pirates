// A voyage kept between sessions: the run (its seas, wind, stores, purse and PRNG state), the build and the talismans,
// written whenever the voyage moves on and read back on the next start. The schema carries a version: data of
// another version, or that does not read as a voyage, is reported and set aside, never half-loaded.
import type { Run } from "../sim/run.ts";
import { HEALTH } from "../data/combat.ts";
import type { World } from "../sim/types.ts";
import { startRun, boardingWorld, type RunFlow } from "./runflow.ts";
import { openPort } from "./port.ts";

export const SAVE_KEY = "salt-steel.voyage";
export const SAVE_VERSION = 2; // (2: health in half hearts, D127; a voyage kept in whole hearts is set aside)

interface SaveV1 { v: number; run: Run; build: World["build"]; mods: World["mods"]; reward?: RunFlow["reward"] }
type KeyValue = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** What changes when the voyage moves on (a leg, a node, a purchase, a wound); unchanged, nothing is written. */
export const voyageKey = (fl: RunFlow) => JSON.stringify([fl.run.sea, fl.run.at, fl.run.state, fl.run.gold, fl.run.provisions, fl.run.hp, fl.run.wind, fl.build, fl.mods, fl.reward, !!fl.world, !!fl.port]);

/** Keep the voyage, or forget it once it has ended (a death or the last flagship taken). */
export function saveVoyage(store: KeyValue, fl: RunFlow): void {
  if (fl.run.state === "dead" || fl.run.state === "won") { store.removeItem(SAVE_KEY); return; }
  const data: SaveV1 = { v: SAVE_VERSION, run: fl.run, build: fl.build, mods: fl.mods, reward: fl.reward };
  store.setItem(SAVE_KEY, JSON.stringify(data));
}

/** The kept voyage, picked up where it stood: on the chart, on the quay, or at the start of the boarding under way. */
export function loadVoyage(store: KeyValue, locked: ReadonlySet<string> = new Set()): RunFlow | null {
  const text = store.getItem(SAVE_KEY);
  if (!text) return null;
  let data: Partial<SaveV1>;
  try { data = JSON.parse(text) as Partial<SaveV1>; }
  catch (err) { console.warn("saved voyage is not readable and is set aside:", err); store.removeItem(SAVE_KEY); return null; }
  if (data.v !== SAVE_VERSION || !data.run?.seas?.length || !data.run.rng || !Array.isArray(data.build?.chain) || !Array.isArray(data.mods)) {
    console.warn(`saved voyage (schema ${String(data.v)}, this build reads ${SAVE_VERSION}) does not read as a voyage and is set aside`);
    store.removeItem(SAVE_KEY);
    return null;
  }
  const fl = startRun(data.run.seed, locked);
  // (a charm kept under its id from before D073 is read under its own)
  fl.run = { ...data.run, maxHp: data.run.maxHp ?? HEALTH.player }; fl.build = data.build!; fl.mods = data.mods.map((m) => (m.id === "fuse-in-teeth" ? { ...m, id: "fuse-teeth" } : m)); fl.reward = data.reward ?? null; // a strongroom left unchosen is still open
  if (fl.run.state === "node") {
    const node = fl.run.seas[fl.run.sea]!.nodes[fl.run.at]!;
    if (node.kind === "port") fl.port = openPort(fl);
    else fl.world = boardingWorld(fl, node); // a boarding left half-fought starts again from the boats
  }
  return fl;
}
