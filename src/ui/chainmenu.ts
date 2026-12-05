// The chain at rest: a pause that lays the blade chain out as a row of slots. Left and right move along it; light
// takes the slot up, left and right carry it along the row (it swaps with each neighbour it passes), light sets it
// down. The order of the row is the build, so this is where it is made. Pure: no drawing, no sound.
import { A } from "../sim/actions.ts";
import type { Slot } from "../data/chain.ts";

export interface ChainMenu { cursor: number; carrying: boolean }
export type MenuSound = "uiMove" | "uiPick" | "uiDrop";

export const openMenu = (): ChainMenu => ({ cursor: 0, carrying: false });

/** One step of the menu with this step's newly pressed actions; returns the sound it makes, if any. */
export function stepMenu(m: ChainMenu, chain: Slot[], pressed: number): MenuSound | null {
  const dir = (pressed & A.right ? 1 : 0) - (pressed & A.left ? 1 : 0), n = chain.length;
  if (dir) {
    const to = (m.cursor + dir + n) % n;
    if (m.carrying) [chain[m.cursor], chain[to]] = [chain[to]!, chain[m.cursor]!];
    m.cursor = to;
    return "uiMove";
  }
  if (pressed & A.light) {
    if (!m.carrying && chain[m.cursor] === null) return null; // nothing to take up from an empty slot
    m.carrying = !m.carrying;
    return m.carrying ? "uiPick" : "uiDrop";
  }
  return null;
}
