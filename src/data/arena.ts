// Level geometry as data. A level is the space a fight happens in: the hull ends (past them is the sea), the main
// deck line, one-way decks above it, solid blocks (hull, bulkheads, the hold floor), hook anchors, and the things
// on deck. The G1 duel deck is one hand-made level; ships (G3) are generated into the same shape.
export interface Platform { x0: number; x1: number; y: number }
export interface Anchor { x: number; y: number }
export interface Solid { x0: number; x1: number; y0: number; y1: number } // blocks from all sides, standable on top
/** A yard that can be dropped: it is also one of the level's platforms; its halyard runs from a block at the masthead
 * down to a belaying pin on the bulwark, and cutting that line brings the yard down on whoever is under it. */
export interface YardDef { x0: number; x1: number; y: number; mastX: number; mastTop: number; pinX: number; pinY: number }

export interface Level {
  w: number; // world size in px
  h: number;
  left: number; // hull ends: a fighter thrown past these goes over the side
  right: number;
  floorY: number; // the main deck line (the lowest walkable surface where no solid says otherwise)
  platforms: readonly Platform[];
  solids: readonly Solid[];
  anchors: readonly Anchor[];
  barrels: readonly { x: number; y: number }[];
  cargo: readonly { x: number; y: number; yardY: number }[]; // a crate slung under a yard at yardY, hanging at y
  chests?: readonly { x: number; y: number }[]; // a sea chest standing on a hold's floor against the hull
  cannon: { x: number; y?: number; facing: number } | null;
  yards?: readonly YardDef[];
  seaY?: number; // the sea's surface along the hull (default: OVERBOARD.seaY, the duel deck's)
  holds?: readonly { x0: number; x1: number; top: number; floor: number }[]; // compartments below deck that can flood
  shrouds?: readonly { x0: number; y0: number; x1: number; y1: number }[]; // climbable ratlines: (x0, y0) on the deck, (x1, y1) at the yard
  playerStart: number;
  foeStart: number;
  rigging?: "rope" | "chain" | "iron"; // how her yards hang (D090): rope parts to a blade; chain only to a gun's shot (or lightning); iron masts never let a yard down
  rails?: { left: "low" | "high"; right: "low" | "high" }; // a low rail lets a thrown fighter go over the side; a high one stops him (default low)
  startProbeY?: number; // the hero starts on the first surface below this height at playerStart (default: top of the level)
  spawns?: readonly { x: number; y: number }[]; // where the enemies of this level stand (generated ships)
  ship?: import("../sim/shipgen.ts").ShipLayout; // present when the level is a generated ship
}

export const DECK_ARENA: Level = {
  w: 480,
  h: 270,
  left: 24,
  right: 456,
  floorY: 222,
  platforms: [
    { x0: 24, x1: 100, y: 200 },
    { x0: 380, x1: 456, y: 200 },
    { x0: 198, x1: 282, y: 132 },
  ],
  solids: [],
  anchors: [
    { x: 200, y: 130 },
    { x: 280, y: 130 },
  ],
  // powder barrels: one on the main deck, one up on the quarterdeck behind the gun (out of its line of fire)
  barrels: [{ x: 110, y: 222 }, { x: 446, y: 200 }],
  // cargo slung under the yard
  cargo: [{ x: 216, y: 168, yardY: 132 }, { x: 266, y: 168, yardY: 132 }],
  cannon: { x: 420, facing: -1 }, // a deck gun on the main deck, run out to port
  // the yard hangs on a halyard belayed at the waist bulwark, well clear of what the yard falls on
  yards: [{ x0: 198, x1: 282, y: 132, mastX: 240, mastTop: 60, pinX: 128, pinY: 204 }],
  // the ratlines either side of the mast, followed by the feet from the deck to where they cross the yard
  shrouds: [{ x0: 154, y0: 222, x1: 201, y1: 132 }, { x0: 326, y0: 222, x1: 279, y1: 132 }],
  playerStart: 150,
  foeStart: 330,
};

/** The duel deck, for code that draws or tests that specific level. */
export const ARENA = DECK_ARENA;
