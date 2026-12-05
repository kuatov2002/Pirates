// The G1 duel deck: main deck, a raised fo'c'sle and quarterdeck (one-way, jumpable), a yard up the mast (hook only).
export interface Platform { x0: number; x1: number; y: number }
export interface Anchor { x: number; y: number }

export const ARENA = {
  left: 24,
  right: 456,
  floorY: 222,
  platforms: [
    { x0: 24, x1: 100, y: 200 },
    { x0: 380, x1: 456, y: 200 },
    { x0: 198, x1: 282, y: 132 },
  ] as readonly Platform[],
  anchors: [
    { x: 200, y: 130 },
    { x: 280, y: 130 },
  ] as readonly Anchor[],
  barrels: [110, 372] as readonly number[], // x of powder barrels on the main deck
  // cargo slung under the yard: x of the sling and the height the crate hangs at
  cargo: [{ x: 216, y: 168 }, { x: 266, y: 168 }] as readonly { x: number; y: number }[],
  cannon: { x: 420, facing: -1 }, // a deck gun on the main deck, run out to port
  playerStart: 150,
  foeStart: 330,
} as const;
