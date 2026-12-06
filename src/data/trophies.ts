// Trophy techniques (GDD: build layer 2). An elite or a captain fights with a signature blow; a perfect parry of that
// blow "reads" it (he glows gold), and finishing him takes it. The hero holds two; a new one pushes out the older.
// Heavy with up uses the first, heavy with down the second.
import type { PlayerAttackId } from "./attacks.ts";

export type TrophyId = "thrust" | "whirl" | "toll" | "gust" | "cleave" | "bosun" | "anchor" | "axe" | "halberd" | "ghost" | "harpoon" | "volley" | "chain" | "torch" | "net" | "cannon" | "vortex" | "censer" | "vault" | "stance" | "rod";

export const TROPHIES: Record<TrophyId, { name_ru: string; from: { type: string; attack: string }; attack: PlayerAttackId }> = {
  thrust: { name_ru: "Дуэльный выпад", from: { type: "duelist", attack: "thrust" }, attack: "t_thrust" }, // unblockable, long
  whirl: { name_ru: "Мельница", from: { type: "novice-flail", attack: "whirl" }, attack: "t_whirl" }, // a spinning guard of steel
  toll: { name_ru: "Набат", from: { type: "monk-bell", attack: "toll" }, attack: "t_toll" }, // waves along the deck: feet only
  gust: { name_ru: "Ведьмин вздох", from: { type: "storm-witch", attack: "gust" }, attack: "t_gust" }, // throws foes back, over a low rail
  cleave: { name_ru: "Ганзейская рубка", from: { type: "merchant-guard", attack: "cleave" }, attack: "t_cleave" }, // breaks a guard
  // the Baltic flagship's admiral has two
  bosun: { name_ru: "Шквал боцмана", from: { type: "admiral", attack: "bosun" }, attack: "t_bosun" }, // five cuts no guard turns aside
  anchor: { name_ru: "Якорный бросок", from: { type: "admiral", attack: "anchor" }, attack: "t_anchor" }, // knocks flat, stoves in a deck over a hold
  // G6 (D083): each crew's elite has his; the deckhand two (his sweep, his hook)
  axe: { name_ru: "Абордажный топор", from: { type: "iron-marine", attack: "axe" }, attack: "t_axe" }, // splits a shield
  halberd: { name_ru: "Алебардный мах", from: { type: "deckhand", attack: "sweep" }, attack: "t_halberd" }, // low and wide both ways, takes feet
  ghost: { name_ru: "Призрачный шаг", from: { type: "fog-shade", attack: "vanish" }, attack: "t_ghost" }, // gone, and at his back
  harpoon: { name_ru: "Гарпун", from: { type: "deckhand", attack: "hookcut" }, attack: "t_harpoon" }, // hauls a man across the deck
  volley: { name_ru: "Мушкетный залп", from: { type: "musketeer", attack: "shot" }, attack: "t_volley" }, // three balls fanned
  chain: { name_ru: "Книппель", from: { type: "chainshot-gunner", attack: "chainshot" }, attack: "t_chain" }, // parts every rope on its line
  torch: { name_ru: "Брандерный факел", from: { type: "grenadier", attack: "grenade" }, attack: "t_torch" }, // a line of fire on the planks
  net: { name_ru: "Рыбацкая сеть", from: { type: "cook", attack: "kettle" }, attack: "t_net" }, // a net that holds a man
  cannon: { name_ru: "Пушечный выпад", from: { type: "marine-officer", attack: "lunge" }, attack: "t_cannon" }, // a lunge and a shot at point blank
  vortex: { name_ru: "Штормовой вихрь", from: { type: "storm-witch", attack: "squall" }, attack: "t_vortex" }, // drags men in to the blade
  // the Skerries flagship's abbot has two
  censer: { name_ru: "Кадило", from: { type: "abbot", attack: "censer" }, attack: "t_censer" }, // round both ways; the smoke stops a blow
  vault: { name_ru: "Прыжок с посохом", from: { type: "abbot", attack: "vault" }, attack: "t_vault" }, // over the man and into his back
  // the Strait flagship's commodore has two (the stance is read through the riposte it answers with)
  stance: { name_ru: "Стальная стойка", from: { type: "commodore", attack: "riposte" }, attack: "t_stance" }, // a guard that turns a blow and answers it
  rod: { name_ru: "Громоотвод", from: { type: "commodore", attack: "rod" }, attack: "t_rod" }, // the storm called down on a man
};

export const TROPHY_SLOTS = 2;
export const TROPHY_TOLL_IMMUNE = 90; // frames a foe the hero's toll has knocked stands firm against the next one

/** The trophy taught by this enemy type's attack (a captain may have more than one). */
/** Blows that teach another's: at home the sparring dummy's slow practice stroke reads as the merchant guard's cleave,
 * so the read and the taking (perfect parry, then the finisher) are learned on his own deck before the first voyage
 * (sakurai #233: the hook in the first minutes). What is taken at home stays at home: a voyage sets out with its own. */
export const TAUGHT: Readonly<Record<string, TrophyId>> = { "dummy:pell": "cleave" };
export const trophyFor = (type: string, attack: string): TrophyId | undefined => TAUGHT[`${type}:${attack}`] ?? (Object.keys(TROPHIES) as TrophyId[]).find((k) => TROPHIES[k].from.type === type && TROPHIES[k].from.attack === attack);

/** The (first) trophy an enemy type can teach, and the attack of his that must be perfect-parried to read it. */
export const trophyOf = (type: string): TrophyId | undefined => (Object.keys(TROPHIES) as TrophyId[]).find((k) => TROPHIES[k].from.type === type);

/** The three flagship captains' blows, by whose emblem (0 admiral, 1 abbot, 2 commodore) they glint from at the voyage's end. */
export const CAPTAIN_OF: Partial<Record<TrophyId, 0 | 1 | 2>> = { anchor: 0, bosun: 0, censer: 1, vault: 1, rod: 2, stance: 2 };
