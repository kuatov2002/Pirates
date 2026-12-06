// The ship's log (GDD: meta, horizontal only). Each entry is a deed done on a voyage; done once, it opens something
// into the pools for every voyage after: a charm the talisman seller may stock, a blow the cutler may sell, a kind of
// ship met at sea, or an heirloom to take from the old chest in the hold before setting out. Never more damage or
// health: only more kinds of things. What an entry opens is locked until then.
export type Unlock = { kind: "talisman" | "tech" | "chainMod" | "ship" | "heirloom"; id: string };
export interface Entry { id: string; deed: string; unlock: Unlock }

export const ENTRIES: readonly Entry[] = [
  { id: "first-ship", deed: "a ship taken", unlock: { kind: "chainMod", id: "recoil" } }, // «Отдача», a chain modifier since D074
  { id: "first-trophy", deed: "a captain's blow taken", unlock: { kind: "heirloom", id: "keepsake" } },
  { id: "chest", deed: "a chest in a hold broken open", unlock: { kind: "heirloom", id: "purse" } },
  { id: "storm", deed: "a ship taken in a storm", unlock: { kind: "talisman", id: "witch-knot" } },
  { id: "port", deed: "something bought on the quay", unlock: { kind: "tech", id: "pommel" } },
  { id: "yard", deed: "a yard brought down", unlock: { kind: "talisman", id: "scorched-palms" } },
  { id: "flagship", deed: "the Baltic flagship taken", unlock: { kind: "heirloom", id: "hanger" } },
  { id: "deep", deed: "the second sea reached", unlock: { kind: "ship", id: "ghost" } },
  { id: "skerries", deed: "the Skerries flagship taken", unlock: { kind: "talisman", id: "pilot-lantern" } },
  { id: "voyage", deed: "the three seas sailed: the Strait flagship taken", unlock: { kind: "tech", id: "corkscrew" } }, // (shown at the quay as he comes home, D109)
];

/** Everything an entry opens: locked until its deed is done. */
export const lockKey = (u: Unlock) => `${u.kind}:${u.id}`;
export const LOCKABLE = new Set(ENTRIES.map((e) => lockKey(e.unlock)));

/** The heirlooms the chest in the hold may hold: the first two from the start, the rest opened by the log. */
export const HEIRLOOMS = ["stores", "keen", "keepsake", "purse", "hanger"] as const;
export type HeirloomId = (typeof HEIRLOOMS)[number];
export const HEIRLOOM = {
  stores: 4, // extra barrels of stores
  purse: 4, // coins
};
