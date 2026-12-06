// Enemy types as data: body, health, attacks (frame data in attacks.ts) and how the AI picks and spaces them.
import { DUELIST_ATTACKS, DECKHAND_ATTACKS, MUSKETEER_ATTACKS, GUARD_ATTACKS, COOK_ATTACKS, GRENADIER_ATTACKS, NOVICE_ATTACKS, OFFICER_ATTACKS, MONK_ATTACKS, SHADE_ATTACKS, WITCH_ATTACKS, MARINE_ATTACKS, GUNNER_ATTACKS, ADMIRAL_ATTACKS, ABBOT_ATTACKS, COMMODORE_ATTACKS, DUMMY_ATTACKS, type AttackDef } from "./attacks.ts";

export interface EnemyAI {
  openingDelay: number;
  cooldown: readonly [number, number]; // frames between attacks, rolled from the world PRNG
  afterHurtCooldown: number;
  idealDist: readonly [number, number];
  attackDist: number;
  farDist: number; // beyond this the "far" weights apply
  walkSpeed: number;
  weights: Record<string, { near: number; far: number }>;
  guardReactDist: number;
  guardChance: number;
  guardFrames: number;
  dodgeMinDist: number;
  dodgeShotChance: number;
  punishHits: number; // a parried foe eats this many hits, then the next one meets his guard
  readsMash: boolean; // after three blocked hits in a row he deflects the fourth and ripostes
  riposte: string | null;
  breakOut?: string; // hit punishHits times in a row, he answers with this instead of raising a guard
  barrelChance?: number; // a ranged foe aims at a powder barrel next to the hero this often
  dudChance?: number; // wet powder: this share of his grenades fizzle out
  ropeCutter?: string; // attack used to bring cargo down on a hero standing under it
  ropeCutRange?: number; // how far from the sling she can cut it (default: arm's and hook's length)
  gunCrew?: boolean; // stays at the deck gun; walks back to it when pulled away
  pushToRail?: boolean; // when the hero is near a rail, works round to his inner side so the blow drives him over
}

export interface EnemyType {
  id: string;
  name_ru: string;
  sea: "baltic" | "skerries" | "strait" | "home"; // home: the hero's own ship (the sparring dummy)
  hp: number;
  w: number;
  h: number;
  attacks: Record<string, AttackDef>;
  ai: EnemyAI;
  shield?: boolean;
  marks?: number; // deathblows it takes to fell him (a captain: 2; the first takes a mark and he fights on)
  shows?: string[]; // a captain's first blows on drawing: his blows worth taking, shown in turn
  again?: string[]; // and his blows after a mark taken, coming again
}

// Group combat: at most this many foes commit to an attack at once; the rest circle at a distance.
export const TOKENS = {
  melee: 1,
  ranged: 1,
  waitDist: 30,
  rangedCalm: 90, // after any ranged attack starts, no other may start for this long (group-wide)
  windupGuard: 20, // no ranged attack starts while a melee windup is this close to landing
  afterFinisher: 12, // foes hold their attacks this long after the hero's finisher ends
  impactGap: 40, // two foes' attacks never reach the hero closer together than this: each threat gets its own answer
  // (in the first sea and its flagship, wider: a newcomer's first fights give one threat at a time and room to answer
  // it; the second sea closes in, the third keeps the old pace: research/onboarding.md, D127)
  impactGapBySea: { baltic: 100, skerries: 70, strait: 40 } as Record<string, number>,
  // a foe's wait between blows, times this, by sea (the same reasoning)
  paceBySea: { baltic: 1.6, skerries: 1.25, strait: 1 } as Record<string, number>,
  // the most hearts one blade can take at once, by sea (none named: as the blow is written)
  maxHitBySea: { baltic: 1 } as Record<string, number>,
  // what a blow costs the hero, times this, by sea: in the first sea a heart's blow takes half a heart
  hurtBySea: { baltic: 0.5 } as Record<string, number>,
  // frames the hero cannot be hurt again after a hit, by sea (a hit in the first sea buys more than a second of breath)
  invulnBySea: { baltic: 70, skerries: 55 } as Record<string, number>,
  watchdog: 90, // frames with no foe attack start after which the turn rules stand aside for one pick
  slotGap: 28, // waiting foes hold places this far apart on their own side
  waiterRangedGap: 120,
  pressInFor: 150, // frames the next blade turn waits for a foe pressing in after his ranged attack // a foe waiting for the blade token starts a ranged attack at most this often
} as const;

/** Attacks that work at range (shots, lobs, waves, gusts, cannon) use the ranged token; blades use the melee one. */
export const isRangedAttack = (d: AttackDef) => !!(d.ranged || d.thrown || d.bolt || d.cannon || d.gust || d.waves || d.cutsRope);

export const DUELIST_AI: EnemyAI = {
  openingDelay: 60, cooldown: [34, 80], afterHurtCooldown: 26, idealDist: [24, 34], attackDist: 44, farDist: 34, walkSpeed: 1.1,
  weights: { slash: { near: 0.5, far: 0.25 }, overhead: { near: 0.35, far: 0.2 }, thrust: { near: 0.15, far: 0.55 } },
  guardReactDist: 46, guardChance: 0.45, guardFrames: 34, dodgeMinDist: 50, dodgeShotChance: 0.4, punishHits: 2, readsMash: true, riposte: "slash",
};

// the admiral: a duellist's footwork with weight behind it; reads a mash, answers with a cut
export const ADMIRAL_AI: EnemyAI = {
  openingDelay: 50, cooldown: [24, 52], afterHurtCooldown: 20, idealDist: [28, 44], attackDist: 58, farDist: 36, walkSpeed: 1.1,
  weights: { cut: { near: 0.5, far: 0.15 }, bosun: { near: 0.3, far: 0.35 }, anchor: { near: 0.2, far: 0.5 } },
  guardReactDist: 46, guardChance: 0.55, guardFrames: 30, dodgeMinDist: 50, dodgeShotChance: 0.5, punishHits: 2, readsMash: true, riposte: "cut",
};

// the abbot: keeps a staff's length, vaults from further off, reads a mash and answers with the jab
export const ABBOT_AI: EnemyAI = {
  openingDelay: 50, cooldown: [26, 56], afterHurtCooldown: 22, idealDist: [32, 48], attackDist: 64, farDist: 40, walkSpeed: 1.0,
  weights: { jab: { near: 0.5, far: 0.15 }, censer: { near: 0.35, far: 0.25 }, vault: { near: 0.15, far: 0.6 } },
  guardReactDist: 46, guardChance: 0.5, guardFrames: 30, dodgeMinDist: 50, dodgeShotChance: 0.5, punishHits: 2, readsMash: true, riposte: "jab",
};

// the commodore: a sabre's reach, holds his stance when pressed, calls the storm down from further off
export const COMMODORE_AI: EnemyAI = {
  openingDelay: 50, cooldown: [24, 52], afterHurtCooldown: 22, idealDist: [28, 44], attackDist: 70, farDist: 44, walkSpeed: 1.05,
  weights: { cut: { near: 0.5, far: 0.1 }, stance: { near: 0.3, far: 0.05 }, rod: { near: 0.15, far: 0.6 }, riposte: { near: 0, far: 0 } },
  guardReactDist: 46, guardChance: 0.5, guardFrames: 30, dodgeMinDist: 50, dodgeShotChance: 0.5, punishHits: 2, readsMash: true, riposte: "cut",
};

// the sparring dummy: stands on his post, swings at a hero in front of him now and then, never moves
export const DUMMY_AI: EnemyAI = {
  openingDelay: 60, cooldown: [70, 110], afterHurtCooldown: 40, idealDist: [0, 999], attackDist: 40, farDist: 40, walkSpeed: 0,
  weights: { pell: { near: 1, far: 0 } },
  guardReactDist: 0, guardChance: 0, guardFrames: 20, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 99, readsMash: false, riposte: null,
};

export const DECKHAND_AI: EnemyAI = {
  openingDelay: 40, cooldown: [40, 90], afterHurtCooldown: 30, idealDist: [36, 46], attackDist: 52, farDist: 30, walkSpeed: 0.9,
  weights: { poke: { near: 0.7, far: 0.8 }, sweep: { near: 0.3, far: 0.2 } }, ropeCutter: "hookcut", // (close in, the parryable poke mostly: the read the game is about comes up often, sakurai #006)
  guardReactDist: 40, guardChance: 0.15, guardFrames: 24, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 2, readsMash: false, riposte: null,
};

export const MUSKETEER_AI: EnemyAI = {
  openingDelay: 50, cooldown: [50, 100], afterHurtCooldown: 34, idealDist: [100, 150], attackDist: 190, farDist: 30, walkSpeed: 0.8,
  weights: { shot: { near: 0, far: 1 }, butt: { near: 1, far: 0 } },
  guardReactDist: 30, guardChance: 0.1, guardFrames: 20, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 2, readsMash: false, riposte: null,
  barrelChance: 0.85,
};

export const GUARD_AI: EnemyAI = {
  openingDelay: 50, cooldown: [44, 96], afterHurtCooldown: 30, idealDist: [34, 48], attackDist: 56, farDist: 40, walkSpeed: 0.75,
  weights: { cleave: { near: 0.7, far: 0.3 }, spike: { near: 0.3, far: 0.7 } }, pushToRail: true,
  guardReactDist: 44, guardChance: 0.55, guardFrames: 40, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 2, readsMash: true, riposte: "cleave",
};

export const COOK_AI: EnemyAI = {
  openingDelay: 40, cooldown: [40, 90], afterHurtCooldown: 28, idealDist: [30, 80], attackDist: 140, farDist: 40, walkSpeed: 0.95,
  weights: { chop: { near: 0.8, far: 0 }, kettle: { near: 0.2, far: 1 } },
  guardReactDist: 30, guardChance: 0.1, guardFrames: 20, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 2, readsMash: false, riposte: null,
};

export const GRENADIER_AI: EnemyAI = {
  openingDelay: 40, cooldown: [50, 100], afterHurtCooldown: 28, idealDist: [58, 110], attackDist: 150, farDist: 40, walkSpeed: 0.9,
  weights: { hanger: { near: 0.85, far: 0 }, grenade: { near: 0.15, far: 1 } },
  guardReactDist: 34, guardChance: 0.25, guardFrames: 24, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 2, readsMash: false, riposte: null,
  dudChance: 0.3,
};

export const NOVICE_AI: EnemyAI = {
  openingDelay: 40, cooldown: [44, 90], afterHurtCooldown: 26, idealDist: [30, 46], attackDist: 70, farDist: 36, walkSpeed: 0.9,
  weights: { whirl: { near: 0.4, far: 0.8 }, slam: { near: 0.6, far: 0.2 } },
  guardReactDist: 30, guardChance: 0.1, guardFrames: 20, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 2, readsMash: false, riposte: null,
};

export const OFFICER_AI: EnemyAI = {
  openingDelay: 40, cooldown: [26, 60], afterHurtCooldown: 22, idealDist: [28, 40], attackDist: 46, farDist: 34, walkSpeed: 1.2,
  weights: { lunge: { near: 0.25, far: 0.55 }, cut: { near: 0.35, far: 0.15 }, feint: { near: 0.4, far: 0.3 } },
  guardReactDist: 46, guardChance: 0.55, guardFrames: 30, dodgeMinDist: 50, dodgeShotChance: 0.5, punishHits: 2, readsMash: true, riposte: "lunge",
};

export const MONK_AI: EnemyAI = {
  openingDelay: 50, cooldown: [50, 100], afterHurtCooldown: 30, idealDist: [32, 60], attackDist: 110, farDist: 40, walkSpeed: 0.8,
  weights: { swing: { near: 0.7, far: 0 }, toll: { near: 0.3, far: 1 } },
  guardReactDist: 34, guardChance: 0.3, guardFrames: 26, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 2, readsMash: false, riposte: null,
};

export const SHADE_AI: EnemyAI = {
  openingDelay: 40, cooldown: [36, 80], afterHurtCooldown: 26, idealDist: [26, 70], attackDist: 110, farDist: 36, walkSpeed: 1.0,
  weights: { claw: { near: 0.7, far: 0 }, vanish: { near: 0.3, far: 1 }, backstab: { near: 0, far: 0 } },
  guardReactDist: 30, guardChance: 0.1, guardFrames: 20, dodgeMinDist: 40, dodgeShotChance: 0.6, punishHits: 2, readsMash: false, riposte: null,
};

export const WITCH_AI: EnemyAI = {
  openingDelay: 50, cooldown: [50, 100], afterHurtCooldown: 30, idealDist: [70, 130], attackDist: 160, farDist: 50, walkSpeed: 0.85,
  weights: { gust: { near: 0.6, far: 0.1 }, hex: { near: 0.4, far: 0.9 }, squall: { near: 0, far: 0 } }, ropeCutter: "hexcut", ropeCutRange: 220, pushToRail: true,
  guardReactDist: 30, guardChance: 0.1, guardFrames: 20, dodgeMinDist: 40, dodgeShotChance: 0.5, punishHits: 2, readsMash: false, riposte: "hex", breakOut: "squall",
};

export const MARINE_AI: EnemyAI = {
  openingDelay: 50, cooldown: [44, 90], afterHurtCooldown: 28, idealDist: [24, 34], attackDist: 40, farDist: 30, walkSpeed: 0.7,
  weights: { bash: { near: 0.55, far: 0.6 }, axe: { near: 0.45, far: 0.4 } },
  guardReactDist: 40, guardChance: 0.2, guardFrames: 30, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 2, readsMash: true, riposte: "bash",
};

export const GUNNER_AI: EnemyAI = {
  openingDelay: 60, cooldown: [60, 110], afterHurtCooldown: 30, idealDist: [0, 0], attackDist: 999, farDist: 34, walkSpeed: 0.9,
  weights: { roundshot: { near: 0, far: 0.5 }, chainshot: { near: 0, far: 0.5 }, rammer: { near: 1, far: 0 } }, gunCrew: true,
  guardReactDist: 34, guardChance: 0.2, guardFrames: 24, dodgeMinDist: 999, dodgeShotChance: 0, punishHits: 2, readsMash: false, riposte: null,
};

export const ENEMIES: Record<string, EnemyType> = {
  duelist: { id: "duelist", name_ru: "Дуэлянт ганзы", sea: "baltic", hp: 70, w: 14, h: 40, attacks: DUELIST_ATTACKS, ai: DUELIST_AI },
  musketeer: { id: "musketeer", name_ru: "Мушкетёр", sea: "baltic", hp: 40, w: 14, h: 40, attacks: MUSKETEER_ATTACKS, ai: MUSKETEER_AI },
  "merchant-guard": { id: "merchant-guard", name_ru: "Стражник ганзы", sea: "baltic", hp: 80, w: 16, h: 42, attacks: GUARD_ATTACKS, ai: GUARD_AI },
  cook: { id: "cook", name_ru: "Кок", sea: "baltic", hp: 50, w: 16, h: 39, attacks: COOK_ATTACKS, ai: COOK_AI },
  grenadier: { id: "grenadier", name_ru: "Гренадёр", sea: "strait", hp: 50, w: 14, h: 44, attacks: GRENADIER_ATTACKS, ai: GRENADIER_AI },
  "novice-flail": { id: "novice-flail", name_ru: "Послушник с кистенём", sea: "skerries", hp: 55, w: 14, h: 39, attacks: NOVICE_ATTACKS, ai: NOVICE_AI },
  "marine-officer": { id: "marine-officer", name_ru: "Морской офицер", sea: "strait", hp: 70, w: 14, h: 41, attacks: OFFICER_ATTACKS, ai: OFFICER_AI },
  "monk-bell": { id: "monk-bell", name_ru: "Монах-звонарь", sea: "skerries", hp: 60, w: 15, h: 40, attacks: MONK_ATTACKS, ai: MONK_AI },
  "fog-shade": { id: "fog-shade", name_ru: "Туманный утопленник", sea: "skerries", hp: 40, w: 13, h: 40, attacks: SHADE_ATTACKS, ai: SHADE_AI },
  "storm-witch": { id: "storm-witch", name_ru: "Шторм-ведьма", sea: "skerries", hp: 45, w: 13, h: 40, attacks: WITCH_ATTACKS, ai: WITCH_AI },
  "iron-marine": { id: "iron-marine", name_ru: "Железный морпех", sea: "strait", hp: 80, w: 17, h: 42, attacks: MARINE_ATTACKS, ai: MARINE_AI, shield: true },
  "chainshot-gunner": { id: "chainshot-gunner", name_ru: "Канонир с книппелем", sea: "strait", hp: 55, w: 15, h: 40, attacks: GUNNER_ATTACKS, ai: GUNNER_AI },
  deckhand: { id: "deckhand", name_ru: "Матрос с багром", sea: "baltic", hp: 45, w: 14, h: 39, attacks: DECKHAND_ATTACKS, ai: DECKHAND_AI },
  dummy: { id: "dummy", name_ru: "Соломенный болван", sea: "home", hp: 60, w: 14, h: 40, attacks: DUMMY_ATTACKS, ai: DUMMY_AI },
  admiral: { id: "admiral", name_ru: "Адмирал Ганзы", sea: "baltic", hp: 140, w: 15, h: 43, attacks: ADMIRAL_ATTACKS, ai: ADMIRAL_AI, marks: 2, shows: ["anchor", "bosun"], again: ["bosun", "anchor"] },
  abbot: { id: "abbot", name_ru: "Настоятель туманной обители", sea: "skerries", hp: 150, w: 17, h: 44, attacks: ABBOT_ATTACKS, ai: ABBOT_AI, marks: 2, shows: ["vault", "censer"], again: ["censer", "vault", "censer"] },
  commodore: { id: "commodore", name_ru: "Коммодор пролива", sea: "strait", hp: 160, w: 16, h: 44, attacks: COMMODORE_ATTACKS, ai: COMMODORE_AI, marks: 2, shows: ["rod", "stance"], again: ["stance", "rod"] },
};

export function enemyType(id: string): EnemyType {
  const t = ENEMIES[id];
  if (!t) throw new Error(`unknown enemy type ${id}`);
  return t;
}
