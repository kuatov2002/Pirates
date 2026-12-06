// Frame data for every attack, in 60 Hz frames. The sim reads it for hitboxes and timing; scripts/bake-actors.mjs reads it
// so animation keys land on the same frames. Reach/height are px from the attacker's feet, facing right (mirrored in sim).
export interface AttackDef {
  id: string;
  startup: number; // frames before the hitbox is live; the anticipation pose shows from frame 1
  active: number;
  recovery: number;
  reach: readonly [number, number]; // x from feet, in facing direction
  height: readonly [number, number]; // y above feet, negative is up: [top, bottom]
  damage: number;
  posture: number; // posture dealt on clean hit
  blockPosture: number; // posture dealt to a blocking target
  knockback: number; // px/frame given to target
  hitstop: number; // frames
  trauma: number; // screen shake added on hit
  parryable: boolean;
  step: number; // forward px per frame during startup + active
  heavy: boolean; // heavy class: longer hitstop on block, heavy hit reaction
  trail?: "light" | "rising" | "sweep" | "heavy" | "thrust" | "low" | "none"; // which blade trail the presenter draws (none: not the blade: a boot, a hilt)
  tell?: readonly [number, number]; // where an unparryable windup glows, px from the feet facing right (default: blade point)
  ranged?: { speed: number; muzzle: readonly [number, number] }; // fires a ball on the first active frame instead of a hitbox
  thrown?: { kind: "kettle" | "grenade"; flight: number; hand: readonly [number, number] }; // lobs a thing that lands where the hero stood
  cutsRope?: boolean; // instead of a hitbox, parts the sling of the cargo hanging over the hero
  rehit?: number; // a long active window that can hit again every this many frames (a whirl)
  feint?: { at: number; into: string }; // at this windup frame the attack turns into another one (a feint)
  waves?: { speed: number; life: number }; // sends a ground wave both ways along the deck (jump it)
  teleport?: { behind: number; into: string }; // fades out over the windup, then reappears behind the hero and attacks
  stove?: boolean; // brought down on the planks: over a hold it stoves the deck in and the sea comes in below
  armour?: boolean; // no blow interrupts its windup (a breakout: the answer to being pressed is a read, not a race)
  gust?: { push: number; reach: number; down?: number }; // a wind that throws the hero back without a wound (near the rail: over it); down: frames he lies flat after it
  bolt?: { speed: number; muzzle: readonly [number, number] }; // a slow hex bolt: blockable, and a perfect parry sends it back
  cannon?: { kind: "roundshot" | "chainshot"; y: number; speed: number }; // fires the deck gun he stands at: low ball or high chain
  // the readable answer to an unparryable (parryable attacks are answered with a parry): jump it, back off, get out
  // from under / away from the landing, brace against it (guard), or stay on the deck (do not jump)
  answer?: "jump" | "back" | "move" | "brace" | "stay";
  wind?: boolean; // tell in pale wind colours instead of danger red: braced behind the guard it does nothing
  trip?: boolean; // a clean hit takes the target's feet: a long heavy stun (the sweep)
  burn?: boolean; // the man struck catches fire, and a powder barrel in its reach is lit (chain modifier «Горящий клинок»)
  twin?: boolean; // the blow is swung again at once (chain modifier «Двойник»)
  bleed?: boolean; // the wound keeps bleeding (chain modifier «Ржавчина»)
  lift?: boolean; // a clean hit throws him up off his feet (chain modifier «Подъём»)
  stun?: boolean; // a clean hit sets him reeling a moment («Удар рукоятью»)
  plunge?: boolean; // thrown in the air, the hero drops onto it and it lands with him («Нисходящий рез»)
  dirk?: boolean; // instead of a blade, a dirk thrown from the off hand on the first live frame («Бросок кортика»)
  disarm?: boolean; // a clean hit takes his weapon a while: he cannot strike («Зацеп гардой»)
  through?: boolean; // the rush carries the hero through the man, bodies not parted («Толчок плечом»)
  steadfast?: boolean; // a blow taken while it is under way does not stop it (tattoo «Якорь»)
  flash?: boolean; // a flash off the blade as it strikes: the men in front reel (tattoo «Маяк»)
  splitShield?: boolean; // a shield it meets is split from the arm («Абордажный топор»)
  ghost?: boolean; // on the windup's end he is at the nearest man's back, facing him («Призрачный шаг»)
  harpoon?: boolean; // the line flies to the man in front and hauls him in («Гарпун»)
  chainshot?: boolean; // a chain shot down the deck: parts every rope on its line, wounds the man it meets («Книппель»)
  torch?: boolean; // lays a line of fire along the planks before him («Брандерный факел»)
  net?: boolean; // a net over the first man in front: held a while («Рыбацкая сеть»)
  pointBlank?: boolean; // a clean hit fires a pistol into the man as well («Пушечный выпад»)
  vortex?: boolean; // the men round him are dragged in to his blade («Штормовой вихрь»)
  volley?: boolean; // three balls fanned on the first live frame («Мушкетный залп»)
  splinter?: boolean; // along the planks: splinters fly, a barrel in reach is split and lit («Палубный срез»)
  pierce?: boolean; // goes on through the man struck to the next in line, once each («Штопор»)
  pull?: boolean; // a clean hit drags him in to the hero (chain modifier «Крюк в клинке»)
  leap?: { at: number; past: number }; // at this windup frame he springs off his staff over the man before him and comes down `past` px beyond, turned to strike his back (the abbot's vault, «Прыжок с посохом»)
  counter?: boolean; // a guard held up through its live frames: a blow struck into it is turned and answered at once («Стальная стойка»)
  rod?: boolean; // the iron blade raised to the storm: the lightning comes down into it before the blow («Громоотвод»)
  arc?: boolean; // its ground wave is the lightning running along the planks (drawn as such), not a ringing
  incense?: boolean; // a man it reaches is smoked: for a while he cannot start a blow («Кадило»)
  refund?: boolean; // a clean hit loads an empty pistol (chain modifier «Возврат»)
  chainHit?: boolean; // a clean hit leaps to the next man within reach of it (chain modifier «Цепной»)
  mirror?: boolean; // the blow strikes behind as well as before (chain modifier «Зеркало»)
  echo?: boolean; // a ringing wave runs on along the deck (chain modifier «Эхо»)
  ropes?: boolean; // the arc parts ropes high over the head (chain modifier «Режь канат»)
  charge?: boolean; // a clean hit bursts like a little powder (chain modifier «Пороховой заряд»)
  deflect?: boolean; // the blade turns a ball back while live (chain modifier «Отражатель»)
  drench?: boolean; // puts out a fire on the man struck, soaks powder in reach (chain modifier «Мокрый»)
  windward?: boolean; // thrown down the wind it carries farther (chain modifier «По ветру»)
  recoil?: boolean; // within a moment of a shot it knocks back three times as far (chain modifier «Отдача»)
}

const a = (d: AttackDef) => d;

export const PLAYER_ATTACKS = {
  light1: a({ id: "light1", startup: 6, active: 3, recovery: 12, reach: [4, 30], height: [-38, -8], damage: 10, posture: 8, blockPosture: 10, knockback: 1.4, hitstop: 4, trauma: 0.22, parryable: true, step: 0.7, heavy: false }),
  light2: a({ trail: "rising", id: "light2", startup: 5, active: 3, recovery: 12, reach: [4, 30], height: [-40, -6], damage: 10, posture: 8, blockPosture: 10, knockback: 1.4, hitstop: 4, trauma: 0.22, parryable: true, step: 0.7, heavy: false }),
  light3: a({ trail: "sweep", id: "light3", startup: 7, active: 3, recovery: 14, reach: [4, 34], height: [-44, -4], damage: 14, posture: 12, blockPosture: 16, knockback: 3.2, hitstop: 4, trauma: 0.34, parryable: true, step: 1.1, heavy: false }),
  heavy: a({ trail: "heavy", id: "heavy", startup: 16, active: 4, recovery: 20, reach: [2, 36], height: [-52, 0], damage: 24, posture: 26, blockPosture: 34, knockback: 4.5, hitstop: 8, trauma: 0.5, parryable: true, step: 0.5, heavy: true }),
  // blade-chain techniques (src/data/chain.ts): a long lunge, a sweep at the shins that trips, a pommel to break a guard
  lunge: a({ trail: "thrust", id: "lunge", startup: 8, active: 3, recovery: 14, reach: [6, 46], height: [-34, -16], damage: 12, posture: 10, blockPosture: 12, knockback: 2.0, hitstop: 5, trauma: 0.3, parryable: true, step: 2.4, heavy: false }),
  sweep: a({ trail: "low", id: "sweep", startup: 9, active: 3, recovery: 16, reach: [4, 34], height: [-16, 0], damage: 6, posture: 28, blockPosture: 20, knockback: 1.0, hitstop: 5, trauma: 0.3, parryable: true, step: 0.8, heavy: false, trip: true }),
  // «Рубящий»: the blade raised high and brought down in a wide arc: slower than a cut, heavy on the balance
  chop: a({ trail: "heavy", id: "chop", startup: 9, active: 3, recovery: 15, reach: [2, 38], height: [-52, -6], damage: 12, posture: 24, blockPosture: 22, knockback: 1.6, hitstop: 6, trauma: 0.32, parryable: true, step: 0.9, heavy: false }),
  // G6 chain techniques (D081)
  risecut: a({ trail: "rising", id: "risecut", startup: 7, active: 3, recovery: 14, reach: [2, 30], height: [-50, -10], damage: 9, posture: 10, blockPosture: 10, knockback: 1.0, hitstop: 5, trauma: 0.26, parryable: true, step: 0.6, heavy: false, lift: true }), // «Восходящий рез»: from low up, he goes up with it
  dthrust: a({ trail: "thrust", id: "dthrust", startup: 5, active: 2, recovery: 10, reach: [6, 40], height: [-34, -16], damage: 6, posture: 6, blockPosture: 8, knockback: 1.0, hitstop: 3, trauma: 0.2, parryable: true, step: 1.4, heavy: false, twin: true }), // «Двойной укол»: two quick points, one press
  spincut: a({ trail: "sweep", id: "spincut", startup: 8, active: 6, recovery: 14, reach: [2, 30], height: [-38, -8], damage: 9, posture: 10, blockPosture: 10, knockback: 1.6, hitstop: 4, trauma: 0.26, parryable: true, step: 0.3, heavy: false, mirror: true }), // «Разворотный рез»: all the way round
  bootkick: a({ trail: "none", id: "bootkick", startup: 7, active: 3, recovery: 14, reach: [4, 26], height: [-26, -4], damage: 3, posture: 16, blockPosture: 24, knockback: 3.6, hitstop: 5, trauma: 0.3, parryable: true, step: 0.6, heavy: false }), // «Пинок сапогом»: a shove with the boot, hard enough to send a man over a low rail
  hiltstrike: a({ trail: "none", id: "hiltstrike", startup: 4, active: 2, recovery: 12, reach: [2, 20], height: [-40, -24], damage: 4, posture: 14, blockPosture: 18, knockback: 0.8, hitstop: 6, trauma: 0.26, parryable: true, step: 0.4, heavy: false, stun: true }), // «Удар рукоятью»: to the face: he reels a moment
  fallcut: a({ trail: "heavy", id: "fallcut", startup: 8, active: 4, recovery: 16, reach: [0, 28], height: [-30, 6], damage: 14, posture: 18, blockPosture: 18, knockback: 1.4, hitstop: 7, trauma: 0.4, parryable: true, step: 0, heavy: true, stove: true, plunge: true }), // «Нисходящий рез»: from a jump, straight down; it stoves in the planks over a hold
  dirk: a({ trail: "none", id: "dirk", startup: 6, active: 1, recovery: 14, reach: [0, 0], height: [0, 0], damage: 8, posture: 6, blockPosture: 4, knockback: 1.2, hitstop: 3, trauma: 0.18, parryable: true, step: 0, heavy: false, dirk: true }), // «Бросок кортика»: thrown from the off hand; it parts a halyard on its way
  disarm: a({ trail: "light", id: "disarm", startup: 6, active: 3, recovery: 14, reach: [4, 28], height: [-36, -16], damage: 2, posture: 10, blockPosture: 30, knockback: 0.6, hitstop: 6, trauma: 0.28, parryable: true, step: 0.5, heavy: false, disarm: true }), // «Зацеп гардой»: the guard hooks his blade out of his hand
  ram: a({ trail: "none", id: "ram", startup: 6, active: 6, recovery: 14, reach: [0, 22], height: [-36, -10], damage: 4, posture: 26, blockPosture: 30, knockback: 2.8, hitstop: 5, trauma: 0.34, parryable: true, step: 3.0, heavy: false, through: true }), // «Толчок плечом»: a rush with the shoulder, through him
  whirlspin: a({ trail: "sweep", id: "whirlspin", startup: 8, active: 30, recovery: 16, reach: [2, 30], height: [-40, -10], damage: 5, posture: 6, blockPosture: 8, knockback: 1.4, hitstop: 3, trauma: 0.2, parryable: true, step: 1.3, heavy: false, rehit: 10, mirror: true }), // «Вертушка»: turn after turn, walking on
  deckslash: a({ trail: "low", id: "deckslash", startup: 9, active: 3, recovery: 16, reach: [4, 40], height: [-14, 0], damage: 7, posture: 14, blockPosture: 12, knockback: 1.2, hitstop: 5, trauma: 0.32, parryable: true, step: 0.8, heavy: false, splinter: true }), // «Палубный срез»: along the planks: splinters fly, barrels split
  corkscrew: a({ trail: "thrust", id: "corkscrew", startup: 10, active: 4, recovery: 16, reach: [6, 52], height: [-34, -16], damage: 11, posture: 10, blockPosture: 12, knockback: 1.4, hitstop: 4, trauma: 0.3, parryable: true, step: 2.0, heavy: false, pierce: true }), // «Штопор»: a twisting point through every man in its line
  pommel: a({ trail: "none", id: "pommel", startup: 4, active: 2, recovery: 12, reach: [2, 22], height: [-40, -20], damage: 2, posture: 34, blockPosture: 40, knockback: 2.4, hitstop: 5, trauma: 0.28, parryable: true, step: 0.5, heavy: false }),
  // trophy techniques (src/data/trophies.ts): a foe's signature, read with a perfect parry and taken with a finisher
  t_thrust: a({ trail: "thrust", id: "t_thrust", startup: 14, active: 5, recovery: 18, reach: [6, 58], height: [-32, -14], damage: 26, posture: 24, blockPosture: 0, knockback: 3.4, hitstop: 7, trauma: 0.5, parryable: false, step: 2.8, heavy: true }),
  t_whirl: a({ trail: "sweep", id: "t_whirl", startup: 10, active: 30, recovery: 16, reach: [-14, 34], height: [-40, -10], damage: 8, posture: 10, blockPosture: 14, knockback: 2.2, hitstop: 4, trauma: 0.3, parryable: true, step: 0.7, heavy: true, rehit: 10 }),
  t_toll: a({ trail: "heavy", id: "t_toll", startup: 18, active: 2, recovery: 22, reach: [0, 0], height: [0, 0], damage: 10, posture: 30, blockPosture: 30, knockback: 1.5, hitstop: 5, trauma: 0.45, parryable: false, step: 0, heavy: true, waves: { speed: 3.6, life: 46 } }),
  t_gust: a({ id: "t_gust", startup: 16, active: 2, recovery: 20, reach: [0, 0], height: [0, 0], damage: 0, posture: 20, blockPosture: 20, knockback: 0, hitstop: 0, trauma: 0.3, parryable: false, step: 0, heavy: true, gust: { push: 6.5, reach: 120 } }),
  // the admiral's two, taken: the boatswain's squall (five quick cuts no guard turns aside) and the anchor brought down
  // on the planks (it knocks a man flat, and over a hold it stoves the deck in)
  t_bosun: a({ trail: "light", id: "t_bosun", startup: 8, active: 40, recovery: 18, reach: [4, 34], height: [-42, -8], damage: 6, posture: 8, blockPosture: 10, knockback: 1.2, hitstop: 3, trauma: 0.22, parryable: false, step: 0.9, heavy: true, rehit: 8 }),
  t_anchor: a({ trail: "heavy", id: "t_anchor", startup: 22, active: 4, recovery: 26, reach: [6, 44], height: [-30, 0], damage: 28, posture: 40, blockPosture: 44, knockback: 3.6, hitstop: 9, trauma: 0.6, parryable: false, step: 0.4, heavy: true, trip: true, stove: true }),
  // G6 trophies (D083): blows taken from the crews' elites
  t_axe: a({ trail: "heavy", id: "t_axe", startup: 18, active: 4, recovery: 22, reach: [4, 46], height: [-48, -6], damage: 26, posture: 36, blockPosture: 50, knockback: 3.0, hitstop: 9, trauma: 0.55, parryable: true, step: 0.5, heavy: true, splitShield: true }), // «Абордажный топор» (the iron marine's): splits a shield
  t_halberd: a({ trail: "sweep", id: "t_halberd", startup: 14, active: 5, recovery: 20, reach: [2, 48], height: [-20, 0], damage: 10, posture: 26, blockPosture: 18, knockback: 1.4, hitstop: 6, trauma: 0.4, parryable: true, step: 0.4, heavy: true, trip: true, mirror: true }), // «Алебардный мах» (the deckhand's sweep, long-hafted): low and wide both ways, takes feet
  t_ghost: a({ trail: "thrust", id: "t_ghost", startup: 16, active: 3, recovery: 16, reach: [4, 34], height: [-40, -10], damage: 18, posture: 20, blockPosture: 20, knockback: 2.0, hitstop: 7, trauma: 0.4, parryable: false, step: 0, heavy: true, ghost: true }), // «Призрачный шаг» (the fog-shade's): gone, and at his back
  t_censer: a({ trail: "sweep", id: "t_censer", startup: 14, active: 20, recovery: 20, reach: [2, 44], height: [-40, -6], damage: 7, posture: 14, blockPosture: 12, knockback: 1.4, hitstop: 5, trauma: 0.32, parryable: true, step: 0.2, heavy: true, rehit: 10, mirror: true, incense: true }), // «Кадило» (the abbot's censer): swung round both ways twice, the smoke stops the men it reaches from striking
  t_vault: a({ trail: "heavy", id: "t_vault", startup: 36, active: 4, recovery: 18, reach: [4, 40], height: [-44, -8], damage: 22, posture: 34, blockPosture: 30, knockback: 3.0, hitstop: 8, trauma: 0.5, parryable: false, step: 0, heavy: true, leap: { at: 4, past: 24 } }), // «Прыжок с посохом» (the abbot's vault): over the man before him, and his back struck on landing
  t_stance: a({ trail: "none", id: "t_stance", startup: 4, active: 36, recovery: 14, reach: [0, 30], height: [-44, 0], damage: 20, posture: 34, blockPosture: 0, knockback: 2.4, hitstop: 8, trauma: 0.45, parryable: true, step: 0, heavy: true, counter: true }), // «Стальная стойка» (the commodore's): held up, the next blow struck into it is turned and answered
  t_rod: a({ trail: "none", id: "t_rod", startup: 22, active: 2, recovery: 18, reach: [0, 0], height: [0, 0], damage: 24, posture: 40, blockPosture: 0, knockback: 2.0, hitstop: 8, trauma: 0.55, parryable: false, step: 0, heavy: true, rod: true }), // «Громоотвод» (the commodore's): the storm called down on the nearest man before him
  t_harpoon: a({ trail: "none", id: "t_harpoon", startup: 12, active: 2, recovery: 18, reach: [0, 0], height: [0, 0], damage: 6, posture: 14, blockPosture: 0, knockback: 0, hitstop: 5, trauma: 0.3, parryable: false, step: 0, heavy: true, harpoon: true }), // «Гарпун» (the deckhand's hook, on a line): hauls a man across the deck
  t_chain: a({ trail: "none", id: "t_chain", startup: 16, active: 1, recovery: 24, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0.5, parryable: false, step: 0, heavy: true, chainshot: true }), // «Книппель» (the gunner's): two balls on a chain, whirling down the deck: every rope on its line parts
  t_torch: a({ trail: "none", id: "t_torch", startup: 14, active: 2, recovery: 20, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0.3, parryable: false, step: 0, heavy: true, torch: true }), // «Брандерный факел» (the grenadier's fire): a line of fire laid along the planks
  t_net: a({ trail: "none", id: "t_net", startup: 12, active: 2, recovery: 20, reach: [0, 0], height: [0, 0], damage: 0, posture: 10, blockPosture: 0, knockback: 0, hitstop: 4, trauma: 0.25, parryable: false, step: 0, heavy: true, net: true }), // «Рыбацкая сеть» (the cook's throw): a net over the man in front: he cannot move or strike a while
  t_cannon: a({ trail: "thrust", id: "t_cannon", startup: 12, active: 3, recovery: 22, reach: [6, 44], height: [-34, -16], damage: 30, posture: 40, blockPosture: 40, knockback: 4.2, hitstop: 10, trauma: 0.6, parryable: false, step: 2.6, heavy: true, pointBlank: true }), // «Пушечный выпад» (the officer's lunge): the point in, and a pistol fired into him
  t_vortex: a({ trail: "none", id: "t_vortex", startup: 16, active: 2, recovery: 22, reach: [0, 0], height: [0, 0], damage: 0, posture: 16, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0.4, parryable: false, step: 0, heavy: true, vortex: true }), // «Штормовой вихрь» (the witch's squall): the wind drawn in: men round him are dragged to the point of his blade
  t_volley: a({ trail: "none", id: "t_volley", startup: 14, active: 1, recovery: 24, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0.45, parryable: false, step: 0, heavy: true, volley: true }), // «Мушкетный залп» (the musketeer's): three balls fanned
  t_cleave: a({ trail: "heavy", id: "t_cleave", startup: 20, active: 5, recovery: 22, reach: [4, 50], height: [-50, -8], damage: 30, posture: 40, blockPosture: 50, knockback: 4.2, hitstop: 8, trauma: 0.55, parryable: true, step: 0.6, heavy: true }),
  finisher: a({ id: "finisher", startup: 8, active: 3, recovery: 26, reach: [0, 30], height: [-48, 0], damage: 999, posture: 0, blockPosture: 0, knockback: 2, hitstop: 14, trauma: 0.75, parryable: false, step: 0.4, heavy: true }),
} as const;

export const DUELIST_ATTACKS = {
  slash: a({ id: "slash", startup: 20, active: 3, recovery: 18, reach: [4, 32], height: [-40, -8], damage: 1, posture: 0, blockPosture: 20, knockback: 2.2, hitstop: 5, trauma: 0.4, parryable: true, step: 0.9, heavy: false }),
  overhead: a({ trail: "heavy", id: "overhead", startup: 32, active: 4, recovery: 24, reach: [2, 34], height: [-56, 0], damage: 2, posture: 0, blockPosture: 42, knockback: 3.5, hitstop: 7, trauma: 0.55, parryable: true, step: 0.6, heavy: true }),
  thrust: a({ answer: "jump", trail: "thrust", tell: [20, -23], id: "thrust", startup: 32, active: 6, recovery: 30, reach: [6, 46], height: [-30, -12], damage: 2, posture: 0, blockPosture: 0, knockback: 3, hitstop: 7, trauma: 0.55, parryable: false, step: 2.6, heavy: true }),
} as const;

// Deckhand with a boathook: a long poke kept at the hook's length, and a low sweep for the ankles that must be jumped.
export const DECKHAND_ATTACKS = {
  poke: a({ trail: "thrust", id: "poke", startup: 22, active: 4, recovery: 22, reach: [10, 50], height: [-34, -18], damage: 1, posture: 0, blockPosture: 18, knockback: 2.6, hitstop: 5, trauma: 0.35, parryable: true, step: 0.4, heavy: false }),
  hookcut: a({ answer: "move", cutsRope: true, id: "hookcut", startup: 30, active: 2, recovery: 26, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0, parryable: false, step: 0, heavy: false }),
  sweep: a({ answer: "jump", trail: "low", tell: [-26, -8], id: "sweep", startup: 30, active: 5, recovery: 28, reach: [4, 44], height: [-11, 0], damage: 1, posture: 0, blockPosture: 0, knockback: 1.5, hitstop: 6, trauma: 0.4, parryable: false, step: 0.3, heavy: true }),
} as const;

// Musketeer: a long aim with a smouldering match (unparryable: get out of the line or knock him off his aim)
// and a quick butt-stroke for anyone who closes in.
export const MUSKETEER_ATTACKS = {
  shot: a({ answer: "jump", ranged: { speed: 14, muzzle: [30, -27] }, tell: [6, -27], id: "shot", startup: 44, active: 1, recovery: 34, reach: [0, 0], height: [0, 0], damage: 1, posture: 0, blockPosture: 0, knockback: 2.6, hitstop: 5, trauma: 0.4, parryable: false, step: 0, heavy: true }),
  butt: a({ trail: "heavy", id: "butt", startup: 18, active: 3, recovery: 20, reach: [4, 28], height: [-38, -10], damage: 1, posture: 0, blockPosture: 22, knockback: 3.2, hitstop: 5, trauma: 0.38, parryable: true, step: 0.8, heavy: false }),
} as const;

// Hanseatic guard with a halberd: a wide two-handed sweep at chest height (parry), and a spiked lunge he leans
// his whole weight into (unparryable: step back out of its long reach or jump it).
export const GUARD_ATTACKS = {
  cleave: a({ trail: "heavy", id: "cleave", startup: 30, active: 5, recovery: 26, reach: [4, 46], height: [-46, -10], damage: 2, posture: 0, blockPosture: 38, knockback: 3.6, hitstop: 7, trauma: 0.5, parryable: true, step: 0.6, heavy: true }),
  spike: a({ answer: "back", trail: "thrust", tell: [30, -26], id: "spike", startup: 34, active: 5, recovery: 30, reach: [8, 56], height: [-32, -14], damage: 2, posture: 0, blockPosture: 0, knockback: 3.2, hitstop: 7, trauma: 0.5, parryable: false, step: 1.8, heavy: true }),
} as const;

// Ship's cook: a cleaver chop up close (parry) and a kettle of boiling water lobbed at range (no parry: move).
export const COOK_ATTACKS = {
  chop: a({ trail: "light", id: "chop", startup: 20, active: 3, recovery: 18, reach: [4, 26], height: [-40, -10], damage: 1, posture: 0, blockPosture: 20, knockback: 2.4, hitstop: 5, trauma: 0.36, parryable: true, step: 0.9, heavy: false }),
  kettle: a({ answer: "move", thrown: { kind: "kettle", flight: 34, hand: [6, -36] }, tell: [-8, -36], id: "kettle", startup: 30, active: 1, recovery: 26, reach: [0, 0], height: [0, 0], damage: 1, posture: 0, blockPosture: 0, knockback: 2, hitstop: 5, trauma: 0.3, parryable: false, step: 0, heavy: true }),
} as const;

// Grenadier: lobs a fused grenade to the hero's feet (no parry: get clear, or bat it back with the blade before it
// blows) and fights with a short hanger up close. Wet powder sometimes kills the fuse.
export const GRENADIER_ATTACKS = {
  hanger: a({ trail: "light", id: "hanger", startup: 19, active: 3, recovery: 18, reach: [4, 28], height: [-40, -10], damage: 1, posture: 0, blockPosture: 20, knockback: 2.4, hitstop: 5, trauma: 0.36, parryable: true, step: 0.9, heavy: false }),
  grenade: a({ answer: "move", thrown: { kind: "grenade", flight: 36, hand: [-4, -38] }, tell: [-10, -40], id: "grenade", startup: 32, active: 1, recovery: 28, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0, parryable: false, step: 0, heavy: true }),
} as const;

// Novice with a flail: walks in behind a whirling ball (no parry: back off, jump or shoot him out of it) and
// brings it down overhead (parry).
export const NOVICE_ATTACKS = {
  whirl: a({ answer: "back", trail: "sweep", tell: [0, -44], rehit: 14, id: "whirl", startup: 30, active: 42, recovery: 22, reach: [-10, 30], height: [-40, -14], damage: 1, posture: 0, blockPosture: 0, knockback: 2.6, hitstop: 4, trauma: 0.3, parryable: false, step: 1.1, heavy: true }),
  slam: a({ trail: "heavy", id: "slam", startup: 30, active: 4, recovery: 26, reach: [4, 34], height: [-48, 0], damage: 2, posture: 0, blockPosture: 40, knockback: 3, hitstop: 7, trauma: 0.5, parryable: true, step: 0.5, heavy: true }),
} as const;

// Marine officer: a fencer. A quick lunge, a clean cut, and a feint that starts like the lunge and turns into a
// delayed cut: the early parry press spends its window and the shrink catches spammers.
export const OFFICER_ATTACKS = {
  lunge: a({ trail: "thrust", id: "lunge", startup: 18, active: 3, recovery: 16, reach: [6, 40], height: [-34, -16], damage: 1, posture: 0, blockPosture: 18, knockback: 2.2, hitstop: 5, trauma: 0.36, parryable: true, step: 2.2, heavy: false }),
  cut: a({ trail: "light", id: "cut", startup: 20, active: 3, recovery: 18, reach: [4, 32], height: [-42, -8], damage: 1, posture: 0, blockPosture: 20, knockback: 2.4, hitstop: 5, trauma: 0.38, parryable: true, step: 0.8, heavy: false }),
  feint: a({ feint: { at: 12, into: "cut" }, id: "feint", startup: 18, active: 3, recovery: 16, reach: [6, 40], height: [-34, -16], damage: 1, posture: 0, blockPosture: 18, knockback: 2.2, hitstop: 5, trauma: 0.36, parryable: true, step: 0, heavy: false }),
} as const;

// Bell monk: swings a hand bell on a chain (parry), and tolls it against the deck so a ringing wave runs both ways
// along the planks (no parry: jump it). The wave stuns.
export const MONK_ATTACKS = {
  swing: a({ trail: "heavy", id: "swing", startup: 22, active: 4, recovery: 22, reach: [4, 34], height: [-42, -8], damage: 1, posture: 0, blockPosture: 26, knockback: 2.8, hitstop: 6, trauma: 0.42, parryable: true, step: 0.6, heavy: false }),
  toll: a({ answer: "jump", waves: { speed: 3.2, life: 46 }, tell: [10, -10], id: "toll", startup: 34, active: 2, recovery: 30, reach: [0, 0], height: [0, 0], damage: 1, posture: 0, blockPosture: 0, knockback: 1.5, hitstop: 5, trauma: 0.45, parryable: false, step: 0, heavy: true }),
} as const;

// Fog shade: a drowned sailor. A quick claw (parry), and a vanish into the fog that reappears behind the hero with
// a knife already drawn back (parry, after you turn round: the reappearance is the tell).
export const SHADE_ATTACKS = {
  claw: a({ trail: "light", id: "claw", startup: 18, active: 3, recovery: 18, reach: [4, 26], height: [-38, -12], damage: 1, posture: 0, blockPosture: 16, knockback: 2, hitstop: 5, trauma: 0.34, parryable: true, step: 1.0, heavy: false }),
  vanish: a({ teleport: { behind: 24, into: "backstab" }, id: "vanish", startup: 24, active: 1, recovery: 1, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0, parryable: true, step: 0, heavy: false }),
  backstab: a({ trail: "thrust", id: "backstab", startup: 22, active: 3, recovery: 22, reach: [4, 30], height: [-36, -14], damage: 1, posture: 0, blockPosture: 18, knockback: 2.6, hitstop: 6, trauma: 0.42, parryable: true, step: 1.2, heavy: false }),
} as const;

// Storm witch: a gust that throws the hero back (no parry, no wound: but at the rail it means the sea), a slow hex
// bolt (block it, or perfect-parry it back at her), and a hex that parts a sling over the hero from afar.
export const WITCH_ATTACKS = {
  // the squall: the same wind thrown point-blank when she is pressed, quick and through blows (armour: the whole windup)
  squall: a({ wind: true, armour: true, answer: "brace", gust: { push: 6.5, reach: 60, down: 34 }, tell: [12, -30], id: "squall", startup: 30, active: 2, recovery: 26, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0.3, parryable: false, step: 0, heavy: true }),
  gust: a({ wind: true, answer: "brace", gust: { push: 6.5, reach: 120 }, tell: [12, -30], id: "gust", startup: 32, active: 2, recovery: 30, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0.3, parryable: false, step: 0, heavy: true }),
  hex: a({ bolt: { speed: 3.4, muzzle: [16, -28] }, id: "hex", startup: 24, active: 1, recovery: 26, reach: [0, 0], height: [0, 0], damage: 1, posture: 0, blockPosture: 24, knockback: 2.2, hitstop: 6, trauma: 0.35, parryable: true, step: 0, heavy: false }),
  hexcut: a({ answer: "move", cutsRope: true, id: "hexcut", startup: 30, active: 2, recovery: 24, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0, parryable: false, step: 0, heavy: false }),
} as const;

// Iron marine: shield and boarding axe. A shield bash that crushes posture (parry) and a two-handed axe overhead
// (parry). The shield stops light blows and pistol balls from the front: go heavy, go round, or hook it away.
export const MARINE_ATTACKS = {
  bash: a({ trail: "light", id: "bash", startup: 22, active: 4, recovery: 22, reach: [4, 26], height: [-40, -6], damage: 1, posture: 0, blockPosture: 34, knockback: 3.4, hitstop: 6, trauma: 0.45, parryable: true, step: 1.2, heavy: false }),
  axe: a({ trail: "heavy", id: "axe", startup: 32, active: 4, recovery: 26, reach: [2, 34], height: [-54, 0], damage: 2, posture: 0, blockPosture: 44, knockback: 3.6, hitstop: 7, trauma: 0.55, parryable: true, step: 0.6, heavy: true }),
} as const;

// Chainshot gunner: works the deck gun. A low roundshot along the planks (jump it) and a high chainshot that hits a
// jumping hero and parts every sling in its path (stay down, and watch the crates). A rammer for anyone at the gun.
// The admiral of the Hansa (the Baltic flagship's captain): a broad hanger for his cuts, and two blows worth taking.
// The boatswain's squall: five quick cuts in a rhythm; each one can be parried, and a perfect parry turns it aside
// without stopping him (he presses on to the fifth); the fifth, perfectly parried, reads it. The anchor: a small
// boarding anchor on its chain, swung up and brought down on the planks (no parry: step back out of it).
export const ADMIRAL_ATTACKS = {
  cut: a({ trail: "light", id: "cut", startup: 18, active: 3, recovery: 18, reach: [4, 34], height: [-42, -8], damage: 1, posture: 0, blockPosture: 20, knockback: 2.4, hitstop: 5, trauma: 0.38, parryable: true, step: 0.8, heavy: false }),
  bosun: a({ trail: "light", tell: [16, -34], id: "bosun", startup: 22, active: 41, recovery: 22, reach: [4, 34], height: [-42, -8], damage: 1, posture: 0, blockPosture: 12, knockback: 1.6, hitstop: 4, trauma: 0.3, parryable: true, step: 0.5, heavy: false, rehit: 10 }),
  anchor: a({ answer: "back", trail: "heavy", tell: [6, -48], id: "anchor", startup: 34, active: 4, recovery: 30, reach: [6, 52], height: [-50, 0], damage: 2, posture: 0, blockPosture: 0, knockback: 4.0, hitstop: 8, trauma: 0.6, parryable: false, step: 1.2, heavy: true }),
} as const;

// The abbot of the fog monastery (the Skerries flagship's captain): a long staff and a censer on a chain. The jab is
// his plain blow. The censer is swung round three times (each pass can be parried; the third, perfectly parried,
// reads it), smoking as it goes. Neither of his two signature blows is cut out of his hands by a blow in its windup. The vault: he plants the staff, springs right over the hero and comes down
// at his back, turned, and strikes: turn round and parry it (perfectly, it is read).
export const ABBOT_ATTACKS = {
  jab: a({ trail: "thrust", id: "jab", startup: 18, active: 3, recovery: 18, reach: [4, 44], height: [-36, -14], damage: 1, posture: 0, blockPosture: 18, knockback: 2.4, hitstop: 5, trauma: 0.35, parryable: true, step: 0.9, heavy: false }),
  censer: a({ armour: true, trail: "sweep", tell: [14, -30], id: "censer", startup: 26, active: 33, recovery: 24, reach: [4, 46], height: [-40, -6], damage: 1, posture: 0, blockPosture: 14, knockback: 2.0, hitstop: 5, trauma: 0.32, parryable: true, step: 0.3, heavy: false, rehit: 11 }),
  vault: a({ armour: true, trail: "heavy", tell: [16, -6], id: "vault", startup: 44, active: 4, recovery: 26, reach: [4, 40], height: [-44, -8], damage: 2, posture: 0, blockPosture: 30, knockback: 3.4, hitstop: 7, trauma: 0.5, parryable: true, step: 0.4, heavy: true, leap: { at: 8, past: 26 } }),
} as const;

// The commodore of the Strait (her flagship's captain): a heavy sabre of iron. The cut is his plain blow. The steel
// stance: he holds his guard up (the read: the blade level before him, gleaming); a blow struck into it is turned and
// he answers it at once with a riposte (parry that: perfectly, it reads the stance). The lightning rod: he raises the
// iron to the storm, the lightning comes down into it, and he drives it into the planks: the arc runs both ways along
// them (jump it).
export const COMMODORE_ATTACKS = {
  cut: a({ trail: "light", id: "cut", startup: 18, active: 3, recovery: 18, reach: [4, 36], height: [-42, -8], damage: 1, posture: 0, blockPosture: 22, knockback: 2.6, hitstop: 5, trauma: 0.38, parryable: true, step: 0.8, heavy: false }),
  stance: a({ armour: true, trail: "none", tell: [14, -28], id: "stance", startup: 18, active: 44, recovery: 14, reach: [0, 0], height: [0, 0], damage: 0, posture: 0, blockPosture: 0, knockback: 0, hitstop: 0, trauma: 0, parryable: true, step: 0, heavy: false, counter: true }),
  riposte: a({ trail: "heavy", id: "riposte", startup: 30, active: 4, recovery: 22, reach: [4, 40], height: [-44, -8], damage: 2, posture: 0, blockPosture: 34, knockback: 3.4, hitstop: 7, trauma: 0.5, parryable: true, step: 1.0, heavy: true }),
  rod: a({ armour: true, answer: "jump", rod: true, arc: true, waves: { speed: 4.2, life: 50 }, tell: [10, -54], id: "rod", startup: 46, active: 2, recovery: 30, reach: [0, 0], height: [0, 0], damage: 1, posture: 0, blockPosture: 0, knockback: 2.4, hitstop: 6, trauma: 0.55, parryable: false, step: 0, heavy: true }),
} as const;

// The sparring dummy on the hero's own deck: a straw man on a post whose stick arm swings round on a cord, slow and
// plain, so the guard and the parry can be learned on him (it knocks the hero back; it does not wound).
export const DUMMY_ATTACKS = {
  pell: a({ trail: "light", id: "pell", startup: 30, active: 4, recovery: 26, reach: [4, 36], height: [-40, -10], damage: 0, posture: 0, blockPosture: 10, knockback: 2.0, hitstop: 5, trauma: 0.25, parryable: true, step: 0, heavy: false }),
} as const;

export const GUNNER_ATTACKS = {
  roundshot: a({ answer: "jump", cannon: { kind: "roundshot", y: -9, speed: 6.5 }, tell: [-8, -24], id: "roundshot", startup: 40, active: 1, recovery: 40, reach: [0, 0], height: [0, 0], damage: 2, posture: 0, blockPosture: 0, knockback: 4.4, hitstop: 7, trauma: 0.6, parryable: false, step: 0, heavy: true }),
  chainshot: a({ answer: "stay", cannon: { kind: "chainshot", y: -66, speed: 6.5 }, tell: [-8, -30], id: "chainshot", startup: 40, active: 1, recovery: 40, reach: [0, 0], height: [0, 0], damage: 2, posture: 0, blockPosture: 0, knockback: 4.4, hitstop: 7, trauma: 0.6, parryable: false, step: 0, heavy: true }),
  rammer: a({ trail: "heavy", id: "rammer", startup: 22, active: 4, recovery: 22, reach: [4, 34], height: [-40, -6], damage: 1, posture: 0, blockPosture: 26, knockback: 4.2, hitstop: 6, trauma: 0.4, parryable: true, step: 0.6, heavy: false }),
} as const;

export type PlayerAttackId = keyof typeof PLAYER_ATTACKS;
export type DuelistAttackId = keyof typeof DUELIST_ATTACKS;

export const attackLength = (d: AttackDef) => d.startup + d.active + d.recovery;
