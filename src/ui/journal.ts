// The ship's log kept between sessions (a versioned record of its own, beside the voyage): which deeds have been
// done, and the last captain's blow taken (the keepsake heirloom). Read once at start, written when a deed is new.
import { ENTRIES, LOCKABLE, lockKey } from "../data/journal.ts";
import type { TrophyId } from "../data/trophies.ts";

export const JOURNAL_KEY = "salt-steel.journal";
export const JOURNAL_VERSION = 1;
export interface Journal { v: 1; deeds: string[]; keepsake: TrophyId | null; rival?: { type: string; sea: number } | null } // rival: the last voyage's killer, waiting on the next
type KeyValue = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const freshJournal = (): Journal => ({ v: JOURNAL_VERSION, deeds: [], keepsake: null });

export function loadJournal(store: KeyValue): Journal {
  const text = store.getItem(JOURNAL_KEY);
  if (!text) return freshJournal();
  let data: Partial<Journal>;
  try { data = JSON.parse(text) as Partial<Journal>; }
  catch (err) { console.warn("ship's log is not readable and starts afresh:", err); return freshJournal(); }
  if (data.v !== JOURNAL_VERSION || !Array.isArray(data.deeds)) { console.warn(`ship's log (schema ${String(data.v)}) does not read as a log and starts afresh`); return freshJournal(); }
  const r = data.rival, rival = r && typeof r.type === "string" && typeof r.sea === "number" ? { type: r.type, sea: r.sea } : null;
  return { v: JOURNAL_VERSION, deeds: data.deeds.filter((d) => ENTRIES.some((e) => e.id === d)), keepsake: data.keepsake ?? null, rival };
}

export function saveJournal(store: KeyValue, j: Journal): void { store.setItem(JOURNAL_KEY, JSON.stringify(j)); }

/** What is still locked: everything an entry opens whose deed is not in the log. */
export function lockedBy(j: Journal | null): Set<string> {
  if (!j) return new Set();
  const open = new Set(ENTRIES.filter((e) => j.deeds.includes(e.id)).map((e) => lockKey(e.unlock)));
  return new Set([...LOCKABLE].filter((k) => !open.has(k)));
}

/** Write deeds done on a voyage into the log; true when something is new. */
export function recordDeeds(j: Journal, deeds: readonly string[], keepsake: TrophyId | null): boolean {
  const fresh = deeds.filter((d) => !j.deeds.includes(d));
  j.deeds.push(...fresh);
  const kept = keepsake && keepsake !== j.keepsake ? (j.keepsake = keepsake, true) : false;
  return fresh.length > 0 || kept;
}
