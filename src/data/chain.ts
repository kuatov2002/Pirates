// The blade chain (GDD: build layer 1). An ordered row of 4-6 slots; each hit of the light combo takes the next filled
// slot and wraps round. A slot holds a technique (the blow) or a chain modifier, which changes the next technique
// along the row. The order is the build: two chains of the same pieces fight differently.
import { PLAYER_ATTACKS, type AttackDef } from "./attacks.ts";
import { OVERBOARD } from "./combat.ts";

export type TechId = "light1" | "light2" | "light3" | "lunge" | "sweep" | "pommel" | "chop" | "risecut" | "dthrust" | "spincut" | "bootkick" | "hiltstrike" | "corkscrew" | "fallcut" | "dirk" | "disarm" | "ram" | "whirlspin" | "deckslash";
export type ChainModId = "keen" | "lead" | "long" | "heavy-hand" | "salt-edge" | "burning-blade" | "twin" | "recoil" | "rust" | "long-reach" | "quickdraw" | "breach" | "overboard-push" | "uplift" | "hooked-blade" | "bosun-pause" | "refund" | "chain-hit" | "mirror" | "echo" | "rope-cutter" | "powder-charge" | "deflector" | "drench" | "windward";
export type Slot = TechId | ChainModId | null;

export const TECHNIQUES: Record<TechId, { name_ru: string; attack: AttackDef }> = {
  light1: { name_ru: "Косой", attack: PLAYER_ATTACKS.light1 },
  light2: { name_ru: "Восходящий", attack: PLAYER_ATTACKS.light2 },
  light3: { name_ru: "Размашистый", attack: PLAYER_ATTACKS.light3 },
  lunge: { name_ru: "Выпад", attack: PLAYER_ATTACKS.lunge },
  sweep: { name_ru: "Подсечка", attack: PLAYER_ATTACKS.sweep },
  pommel: { name_ru: "Удар гардой", attack: PLAYER_ATTACKS.pommel },
  chop: { name_ru: "Рубящий", attack: PLAYER_ATTACKS.chop },
  risecut: { name_ru: "Восходящий рез", attack: PLAYER_ATTACKS.risecut },
  dthrust: { name_ru: "Двойной укол", attack: PLAYER_ATTACKS.dthrust },
  spincut: { name_ru: "Разворотный рез", attack: PLAYER_ATTACKS.spincut },
  bootkick: { name_ru: "Пинок сапогом", attack: PLAYER_ATTACKS.bootkick },
  hiltstrike: { name_ru: "Удар рукоятью", attack: PLAYER_ATTACKS.hiltstrike },
  corkscrew: { name_ru: "Штопор", attack: PLAYER_ATTACKS.corkscrew },
  fallcut: { name_ru: "Нисходящий рез", attack: PLAYER_ATTACKS.fallcut },
  dirk: { name_ru: "Бросок кортика", attack: PLAYER_ATTACKS.dirk },
  disarm: { name_ru: "Зацеп гардой", attack: PLAYER_ATTACKS.disarm },
  ram: { name_ru: "Толчок плечом", attack: PLAYER_ATTACKS.ram },
  whirlspin: { name_ru: "Вертушка", attack: PLAYER_ATTACKS.whirlspin },
  deckslash: { name_ru: "Палубный срез", attack: PLAYER_ATTACKS.deckslash },
};

/** Chain modifiers: each one reshapes the technique that comes after it in the row. */
export const CHAIN_MODS: Record<ChainModId, { name_ru: string; apply: (d: AttackDef) => AttackDef }> = {
  keen: { name_ru: "Заточка", apply: (d) => ({ ...d, damage: d.damage + 6 }) }, // a keener edge: a deeper cut
  lead: { name_ru: "Свинец в эфесе", apply: (d) => ({ ...d, posture: d.posture + 14, blockPosture: d.blockPosture + 14, knockback: d.knockback + 1.2, startup: d.startup + 3, hitstop: d.hitstop + 1 }) }, // heavier and slower
  long: { name_ru: "Длинный клинок", apply: (d) => ({ ...d, reach: [d.reach[0], d.reach[1] + 10] as const }) }, // reaches further
  "heavy-hand": { name_ru: "Тяжёлая рука", apply: (d) => ({ ...d, knockback: d.knockback * 2 + 0.6, hitstop: d.hitstop + 1, trauma: d.trauma + 0.08 }) }, // throws him back twice as far, no slower
  "salt-edge": { name_ru: "Солёное лезвие", apply: (d) => ({ ...d, posture: d.posture * 2, blockPosture: d.blockPosture * 2 }) }, // twice the weight on his balance, guarded or not
  "burning-blade": { name_ru: "Горящий клинок", apply: (d) => ({ ...d, burn: true }) }, // sets the man struck alight, and powder in its reach
  twin: { name_ru: "Двойник", apply: (d) => ({ ...d, twin: true }) }, // the blow comes twice
  recoil: { name_ru: "Отдача", apply: (d) => ({ ...d, recoil: true }) },
  rust: { name_ru: "Ржавчина", apply: (d) => ({ ...d, bleed: true }) }, // a rusty notch in the edge: the wound bleeds
  "long-reach": { name_ru: "Длинная рука", apply: (d) => ({ ...d, reach: [d.reach[0], d.reach[1] + 16] as const, step: d.step + 0.4 }) }, // a long arm and a lean into it
  quickdraw: { name_ru: "Быстрый замах", apply: (d) => ({ ...d, startup: Math.max(3, d.startup - 3) }) }, // out of the scabbard before the eye follows
  breach: { name_ru: "Пробой", apply: (d) => ({ ...d, parryable: false }) }, // through the raised guard (D073: an unparryable blow of his passes a guard)
  "overboard-push": { name_ru: "За борт", apply: (d) => ({ ...d, knockback: Math.max(d.knockback * 1.6 + 1, OVERBOARD.speed + 0.4) }) }, // thrown hard enough to carry a reeling man over a low rail
  uplift: { name_ru: "Подъём", apply: (d) => ({ ...d, lift: true }) }, // takes him off his feet into the air
  "hooked-blade": { name_ru: "Крюк в клинке", apply: (d) => ({ ...d, pull: true }) }, // the barb drags him in
  "bosun-pause": { name_ru: "Пауза боцмана", apply: (d) => ({ ...d, hitstop: d.hitstop + 6, posture: d.posture + 20, blockPosture: d.blockPosture + 20, trauma: d.trauma + 0.1 }) }, // a held beat on the blade: the weight goes through
  refund: { name_ru: "Возврат", apply: (d) => ({ ...d, refund: true }) }, // a clean hit loads an empty pistol
  "chain-hit": { name_ru: "Цепной", apply: (d) => ({ ...d, chainHit: true }) }, // the blow leaps on to a second man
  mirror: { name_ru: "Зеркало", apply: (d) => ({ ...d, mirror: true }) }, // cuts behind as well as before
  echo: { name_ru: "Эхо", apply: (d) => ({ ...d, echo: true }) }, // a ringing wave runs on along the deck
  "rope-cutter": { name_ru: "Режь канат", apply: (d) => ({ ...d, ropes: true }) }, // the arc parts ropes high over the head
  "powder-charge": { name_ru: "Пороховой заряд", apply: (d) => ({ ...d, charge: true }) }, // a pinch of powder on the blade: it bursts on the man struck
  deflector: { name_ru: "Отражатель", apply: (d) => ({ ...d, deflect: true }) }, // the flat of the blade turns a ball back
  drench: { name_ru: "Мокрый", apply: (d) => ({ ...d, drench: true }) }, // a wet blade: puts out a fire, soaks powder
  windward: { name_ru: "По ветру", apply: (d) => ({ ...d, windward: true }) }, // with the wind at his back the blow throws farther // thrown while the smoke of a shot hangs: three times the knockback
};

export const CHAIN = {
  tattoo: 1.4, // a blow taken from a tattooed slot: this much more damage and posture (the ink is on the slot, not the blow)
  minSlots: 4,
  maxSlots: 6,
  start: ["light1", "light2", "light3", null] as Slot[], // the boarder's own three-cut combo, one slot free
};

export const isTech = (s: Slot): s is TechId => !!s && s in TECHNIQUES;
export const isChainMod = (s: Slot): s is ChainModId => !!s && s in CHAIN_MODS;

/** From slot `from`: the modifiers met along the row and the technique they land on, and where the next press starts. */
export function nextInChain(chain: readonly Slot[], from: number): { tech: TechId; mods: ChainModId[]; next: number; wrapped: boolean } {
  const n = chain.length, mods: ChainModId[] = [];
  for (let k = 0; k < n; k++) {
    const i = (from + k) % n, s = chain[i] ?? null;
    if (isChainMod(s)) mods.push(s);
    else if (isTech(s)) return { tech: s, mods, next: (i + 1) % n, wrapped: (i + 1) % n === 0 || !chain.slice(i + 1).some(isTech) };
  }
  return { tech: "light1", mods, next: 0, wrapped: true }; // a row of nothing but modifiers still swings
}

export function techniqueDef(tech: TechId, mods: readonly ChainModId[]): AttackDef {
  return mods.reduce((d, m) => CHAIN_MODS[m].apply(d), TECHNIQUES[tech].attack);
}
