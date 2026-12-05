// Hand-made ship modules (the Dead Cells approach: a fixed skeleton per ship type, filled with hand-made chunks).
// Coordinates are module-local: x from the module's left edge, y relative to the main deck (negative is up).
// The generator stitches modules bow to stern and turns them into a Level.

export type ModuleKind = "bow" | "waist" | "mast" | "quarterdeck" | "stern" | "castle";
export type Below = "hold" | "magazine" | "galley" | null;
export type Tag = "powder" | "rigging" | "rail" | "cannon" | "hold";

export interface Piece {
  platforms?: { x0: number; x1: number; y: number }[]; // one-way decks, yards, crate tops
  solids?: { x0: number; x1: number; y0: number; y1: number }[]; // raised decks with a face, crate stacks
  anchors?: { x: number; y: number }[];
  barrels?: { x: number; y: number }[];
  cargo?: { x: number; y: number; yardY: number }[];
  cannon?: { x: number; y: number; facing: number };
  foes?: { x: number; y: number }[]; // where an enemy may stand
  entries?: { kind: "yard" | "bow" | "breach"; x: number; y: number }[];
  shrouds?: { x0: number; y0: number; x1: number; y1: number }[]; // climbable rigging (G3 climb)
}

export interface ModuleTemplate { kind: ModuleKind; w: number; tags: Tag[]; variants: Piece[] }
export interface BelowTemplate { kind: Exclude<Below, null>; tags: Tag[]; variants: ((w: number) => Piece)[] }

export const DECK_THICK = 8;
export const HOLD_FLOOR = 82; // hold floor below the main deck
export const CRATE = 14; // one cargo crate's height: every crate step in a hold, module or stair, is a whole number of these
export const WATERLINE = 50; // the sea stands this far below the main deck: a laden hull floats with her holds half under
export const RAISED = 22; // fo'c'sle and quarterdeck height above the main deck

export const MODULES: Record<ModuleKind, ModuleTemplate> = {
  bow: {
    kind: "bow", w: 120, tags: ["rail", "cannon"],
    variants: [
      { solids: [{ x0: 0, x1: 90, y0: -RAISED, y1: 0 }], foes: [{ x: 50, y: -RAISED }, { x: 105, y: 0 }], entries: [{ kind: "bow", x: 12, y: -RAISED }], barrels: [{ x: 75, y: -RAISED }] },
      { solids: [{ x0: 0, x1: 70, y0: -RAISED, y1: 0 }, { x0: 70, x1: 86, y0: -11, y1: 0 }], cannon: { x: 40, y: -RAISED, facing: 1 }, foes: [{ x: 100, y: 0 }], entries: [{ kind: "bow", x: 12, y: -RAISED }] },
      { solids: [{ x0: 0, x1: 96, y0: -RAISED, y1: 0 }], platforms: [{ x0: 10, x1: 50, y: -64 }], anchors: [{ x: 30, y: -66 }], foes: [{ x: 60, y: -RAISED }, { x: 108, y: 0 }], entries: [{ kind: "bow", x: 12, y: -RAISED }] },
    ],
  },
  waist: {
    kind: "waist", w: 150, tags: ["rail"],
    variants: [
      { foes: [{ x: 50, y: 0 }, { x: 110, y: 0 }], barrels: [{ x: 20, y: 0 }] },
      { solids: [{ x0: 60, x1: 84, y0: -16, y1: 0 }], foes: [{ x: 30, y: 0 }, { x: 120, y: 0 }], barrels: [{ x: 72, y: -16 }] },
      { cannon: { x: 120, y: 0, facing: -1 }, foes: [{ x: 40, y: 0 }, { x: 80, y: 0 }] },
    ],
  },
  mast: {
    kind: "mast", w: 130, tags: ["rigging"],
    variants: [
      { platforms: [{ x0: 25, x1: 105, y: -90 }], anchors: [{ x: 27, y: -92 }, { x: 103, y: -92 }], cargo: [{ x: 42, y: -54, yardY: -90 }, { x: 88, y: -54, yardY: -90 }], foes: [{ x: 65, y: 0 }], shrouds: [{ x0: 4, y0: 0, x1: 60, y1: -90 }], entries: [{ kind: "yard", x: 50, y: -90 }] },
      { platforms: [{ x0: 20, x1: 110, y: -90 }, { x0: 35, x1: 95, y: -150 }], anchors: [{ x: 22, y: -92 }, { x: 108, y: -92 }, { x: 37, y: -152 }, { x: 93, y: -152 }], cargo: [{ x: 90, y: -54, yardY: -90 }], foes: [{ x: 40, y: 0 }, { x: 70, y: -90 }], shrouds: [{ x0: 126, y0: 0, x1: 70, y1: -90 }], entries: [{ kind: "yard", x: 60, y: -150 }] },
      { platforms: [{ x0: 30, x1: 100, y: -84 }], anchors: [{ x: 32, y: -86 }, { x: 98, y: -86 }], cargo: [{ x: 65, y: -48, yardY: -84 }], foes: [{ x: 20, y: 0 }, { x: 110, y: 0 }], barrels: [{ x: 65, y: 0 }], shrouds: [{ x0: 4, y0: 0, x1: 60, y1: -84 }], entries: [{ kind: "yard", x: 45, y: -84 }] },
    ],
  },
  quarterdeck: {
    kind: "quarterdeck", w: 130, tags: ["cannon", "rail"],
    variants: [
      { solids: [{ x0: 30, x1: 130, y0: -RAISED, y1: 0 }], cannon: { x: 100, y: -RAISED, facing: -1 }, foes: [{ x: 70, y: -RAISED }, { x: 12, y: 0 }] },
      { solids: [{ x0: 20, x1: 130, y0: -RAISED, y1: 0 }, { x0: 6, x1: 20, y0: -11, y1: 0 }], foes: [{ x: 60, y: -RAISED }, { x: 110, y: -RAISED }], barrels: [{ x: 90, y: -RAISED }] },
      { solids: [{ x0: 40, x1: 130, y0: -RAISED, y1: 0 }], platforms: [{ x0: 70, x1: 120, y: -66 }], anchors: [{ x: 95, y: -68 }], foes: [{ x: 18, y: 0 }, { x: 80, y: -RAISED }] },
    ],
  },
  stern: {
    kind: "stern", w: 100, tags: ["rail"],
    variants: [
      { solids: [{ x0: 0, x1: 100, y0: -RAISED, y1: 0 }, { x0: 40, x1: 100, y0: -44, y1: -RAISED }], foes: [{ x: 70, y: -44 }] },
      { solids: [{ x0: 0, x1: 100, y0: -RAISED, y1: 0 }], platforms: [{ x0: 30, x1: 90, y: -60 }], anchors: [{ x: 60, y: -62 }], foes: [{ x: 50, y: -RAISED }] },
      { solids: [{ x0: 0, x1: 100, y0: -RAISED, y1: 0 }, { x0: 60, x1: 100, y0: -40, y1: -RAISED }], barrels: [{ x: 30, y: -RAISED }], foes: [{ x: 80, y: -40 }] },
    ],
  },
  castle: {
    kind: "castle", w: 110, tags: ["rail"],
    variants: [
      { solids: [{ x0: 0, x1: 110, y0: -RAISED, y1: 0 }, { x0: 20, x1: 90, y0: -48, y1: -RAISED }], foes: [{ x: 55, y: -48 }] },
      { solids: [{ x0: 0, x1: 110, y0: -RAISED, y1: 0 }, { x0: 0, x1: 70, y0: -44, y1: -RAISED }], foes: [{ x: 90, y: -RAISED }] },
      { solids: [{ x0: 0, x1: 110, y0: -RAISED, y1: 0 }], platforms: [{ x0: 20, x1: 90, y: -64 }], anchors: [{ x: 55, y: -66 }], foes: [{ x: 50, y: -RAISED }] },
    ],
  },
};

// Spaces below the main deck. They get a hatch in the deck above and steps (crate stacks) to climb back to it.
export const BELOW: Record<Exclude<Below, null>, BelowTemplate> = {
  hold: {
    kind: "hold", tags: ["hold"],
    variants: [
      (w) => ({ solids: [{ x0: w - 46, x1: w - 22, y0: HOLD_FLOOR - 2 * CRATE, y1: HOLD_FLOOR }, { x0: w - 70, x1: w - 46, y0: HOLD_FLOOR - CRATE, y1: HOLD_FLOOR }], foes: [{ x: w / 3, y: HOLD_FLOOR }], entries: [{ kind: "breach", x: 14, y: HOLD_FLOOR }] }),
      (w) => ({ solids: [{ x0: 20, x1: 44, y0: HOLD_FLOOR - 2 * CRATE, y1: HOLD_FLOOR }, { x0: 44, x1: 68, y0: HOLD_FLOOR - CRATE, y1: HOLD_FLOOR }], barrels: [{ x: w - 30, y: HOLD_FLOOR }], foes: [{ x: w / 2 + 10, y: HOLD_FLOOR }] }),
      (w) => ({ platforms: [{ x0: w / 2 - 20, x1: w / 2 + 20, y: HOLD_FLOOR - 2 * CRATE }], solids: [{ x0: w / 2 - 44, x1: w / 2 - 20, y0: HOLD_FLOOR - CRATE, y1: HOLD_FLOOR }], foes: [{ x: w - 30, y: HOLD_FLOOR }], entries: [{ kind: "breach", x: w - 14, y: HOLD_FLOOR }] }),
    ],
  },
  magazine: {
    kind: "magazine", tags: ["powder", "hold"],
    variants: [
      (w) => ({ barrels: [{ x: w / 2 - 14, y: HOLD_FLOOR }, { x: w / 2, y: HOLD_FLOOR }, { x: w / 2 + 14, y: HOLD_FLOOR }], solids: [{ x0: 14, x1: 38, y0: HOLD_FLOOR - 2 * CRATE, y1: HOLD_FLOOR }, { x0: 38, x1: 62, y0: HOLD_FLOOR - CRATE, y1: HOLD_FLOOR }], foes: [{ x: w - 24, y: HOLD_FLOOR }], entries: [{ kind: "breach", x: 44, y: HOLD_FLOOR }] }),
      (w) => ({ barrels: [{ x: 20, y: HOLD_FLOOR }, { x: 34, y: HOLD_FLOOR }, { x: w - 20, y: HOLD_FLOOR }], solids: [{ x0: w / 2 - 12, x1: w / 2 + 12, y0: HOLD_FLOOR - 2 * CRATE, y1: HOLD_FLOOR }, { x0: w / 2 + 12, x1: w / 2 + 36, y0: HOLD_FLOOR - CRATE, y1: HOLD_FLOOR }], foes: [{ x: w / 2 - 30, y: HOLD_FLOOR }] }),
      (w) => ({ barrels: [{ x: w - 40, y: HOLD_FLOOR }, { x: w - 26, y: HOLD_FLOOR }], platforms: [{ x0: 20, x1: 60, y: HOLD_FLOOR - 2 * CRATE }], solids: [{ x0: 60, x1: 84, y0: HOLD_FLOOR - CRATE, y1: HOLD_FLOOR }], foes: [{ x: 40, y: HOLD_FLOOR - 2 * CRATE }], entries: [{ kind: "breach", x: w - 12, y: HOLD_FLOOR }] }),
    ],
  },
  galley: {
    kind: "galley", tags: ["hold"],
    variants: [
      (w) => ({ solids: [{ x0: 16, x1: 40, y0: HOLD_FLOOR - 2 * CRATE, y1: HOLD_FLOOR }, { x0: 40, x1: 64, y0: HOLD_FLOOR - CRATE, y1: HOLD_FLOOR }], foes: [{ x: w - 30, y: HOLD_FLOOR }] }),
      (w) => ({ solids: [{ x0: w - 40, x1: w - 16, y0: HOLD_FLOOR - 2 * CRATE, y1: HOLD_FLOOR }, { x0: w - 64, x1: w - 40, y0: HOLD_FLOOR - CRATE, y1: HOLD_FLOOR }], foes: [{ x: 30, y: HOLD_FLOOR }], barrels: [{ x: w / 2, y: HOLD_FLOOR }] }),
      (w) => ({ platforms: [{ x0: 20, x1: 60, y: HOLD_FLOOR - 2 * CRATE }], solids: [{ x0: 60, x1: 84, y0: HOLD_FLOOR - CRATE, y1: HOLD_FLOOR }], foes: [{ x: w - 26, y: HOLD_FLOOR }] }),
    ],
  },
};

// Ship types: the fixed skeleton (bow to stern) and what may sit below each deck section, plus the enemy pool.
export interface ShipType {
  id: "merchant" | "warship" | "fireship" | "cog" | "ghost";
  name_ru: string;
  skeleton: (ModuleKind | ModuleKind[])[]; // [bow, repeated middle, ...stern parts]; an array is a choice per slot
  repeat: [number, number]; // how many times the middle part (index 1 .. n-2) repeats
  below: Partial<Record<ModuleKind, Below[]>>; // possible spaces under each kind of section
  barrelsExtra: number; // fireships pack powder on deck
  brokenDeck: boolean; // ghost ships have holes in the deck
  foes: string[]; // enemy pool
}

export const SHIP_TYPES: Record<ShipType["id"], ShipType> = {
  merchant: { id: "merchant", name_ru: "Торговец", skeleton: ["bow", ["waist", "mast"], "quarterdeck"], repeat: [2, 3], below: { waist: ["hold", "hold", null], mast: ["hold", null] }, barrelsExtra: 0, brokenDeck: false, foes: ["deckhand", "musketeer", "cook", "merchant-guard"] },
  warship: { id: "warship", name_ru: "Военный корабль", skeleton: ["bow", ["mast", "waist"], "quarterdeck", "stern"], repeat: [3, 4], below: { waist: ["magazine", "hold"], mast: ["hold", "galley"] }, barrelsExtra: 0, brokenDeck: false, foes: ["marine-officer", "grenadier", "iron-marine", "chainshot-gunner"] },
  fireship: { id: "fireship", name_ru: "Брандер", skeleton: ["bow", ["waist", "mast"], "stern"], repeat: [1, 2], below: { waist: ["magazine", null], mast: ["magazine", null] }, barrelsExtra: 4, brokenDeck: false, foes: ["deckhand", "grenadier", "musketeer"] },
  cog: { id: "cog", name_ru: "Монастырский ког", skeleton: ["castle", ["waist", "mast"], "castle"], repeat: [1, 2], below: { waist: ["hold", "galley"], mast: ["hold"] }, barrelsExtra: 0, brokenDeck: false, foes: ["monk-bell", "novice-flail", "storm-witch"] },
  ghost: { id: "ghost", name_ru: "Корабль-призрак", skeleton: ["bow", ["mast", "waist"], "stern"], repeat: [2, 3], below: { waist: ["hold"], mast: ["hold", null] }, barrelsExtra: 0, brokenDeck: true, foes: ["fog-shade", "storm-witch", "deckhand"] },
};
