// The three seas of a run (GDD: Ран). Each sea is a branching chart of 4-6 boardings, a storm, a port and the
// flagship; the ship types met there, and the enemies their crews are drawn from, follow the sea's character.
import type { ShipType } from "./modules.ts";

export type SeaId = "baltic" | "skerries" | "strait";

export const SEAS: { id: SeaId; name_ru: string; ships: ShipType["id"][]; boardings: [number, number] }[] = [
  { id: "baltic", name_ru: "Балтика", ships: ["merchant", "merchant", "cog"], boardings: [4, 5] }, // merchants, little powder
  { id: "skerries", name_ru: "Туманные шхеры", ships: ["cog", "ghost", "cog"], boardings: [4, 5] }, // monasteries, sorcery (no merchants: their crews are the Baltic's, D095)
  { id: "strait", name_ru: "Штормовой пролив", ships: ["warship", "fireship", "warship"], boardings: [5, 6] }, // iron, wet powder
];

// the Storm Strait's sea rule: the share of the powder on a warship's open decks the spray has soaked (D096)
export const STRAIT = { soaked: 0.5 };

export const RUN = {
  provisions: 10, // the hold's stores at the start of a run
  legCost: 1, // provisions a leg of sailing costs
  upwindCost: 1, // and this much more when it is against the wind
  hunger: 1, // with the stores empty, each leg costs the hero this much health instead
  lootProvisions: [1, 3] as const, // a boarded ship's stores
  gold: 2, // coins in the purse at the start of a run
  lootGold: [2, 4] as const, // a boarded ship's strongbox (the flagship's holds twice as much)
  windShift: [-2, 2] as const, // the wind veers this many compass points (of 8) after each node
  // a ship's crew grows along the voyage: men aboard = crewBase[sea] + one for every crewEvery columns sailed in that
  // sea, never more than her posts (a full crew of four on the very first ship ended 29 voyages of 30 there)
  crewBase: [2, 3, 4] as const,
  // voyage charms (D087)
  debtGold: 8, // «Долг ганзе»: coins at once
  flaskLoot: 1.5, // «Пробитая фляга»: a ship's coins ×this
  rumSway: 60, // «Бутылка рома»: frames he sways as he comes aboard the next ship
  crewEvery: [3, 2, 2] as const, // (by sea: the first sea's crews grow slower, every third column: D127)
  // hearts back when a flagship's strongroom is taken (the next sea is not begun on his last heart: sakurai #211)
  flagshipHeal: 2,
  // hearts back when an ordinary ship is taken, by sea: in the first sea the prize's surgeon binds a wound (a naive
  // first voyage lost two hearts a ship and died on the second or third, inside half a minute: D127)
  takenHeal: [1, 0, 0] as const,
  // a derelict adrift (D140): into her flooded hold for her strongbox, at the price of a heart; or her stores, safely
  hulkGold: [5, 7, 9] as const, // coins in her strongbox, by sea
  hulkStores: 3, // barrels of her stores
  // the very first ship of a voyage always carries one of these (men whose blows can be parried)
  parryable: ["deckhand", "merchant-guard"] as readonly string[],
};
