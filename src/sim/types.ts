import type { Rng } from "./rng.ts";

export type Kind = "player" | "foe";

export type PlayerState =
  | "move" | "attack" | "parry" | "block" | "blockhit" | "deflect" | "recoil" | "guardbreak"
  | "hurt" | "dead" | "shoot" | "reload" | "hook" | "zip" | "finisher" | "climb";

export type FoeState =
  | "move" | "attack" | "guard" | "guardhit" | "parried" | "hurt" | "stagger" | "dead" | "dodge" | "pulled" | "hop" | "climb" | "rise"; // rise: a drowned man climbing up her side onto the planks

export interface Fighter {
  id: number;
  kind: Kind;
  x: number; // feet centre
  y: number; // feet
  vx: number;
  vy: number;
  w: number;
  h: number;
  onGround: boolean;
  dropThrough: number; // frames during which one-way platforms are ignored
  facing: 1 | -1;
  hp: number;
  maxHp?: number; // his hearts at most (the hero's: the voyage's, which the player sets in the ship's articles)
  posture: number;
  postureIdle: number; // frames since posture last rose
  state: PlayerState | FoeState;
  stateT: number; // frames spent in the current state
  stateLen: number; // planned length of the state (0 = open ended)
  attack: string; // current attack id when state is attack/finisher
  swingHit: boolean; // the current swing already connected
  backHit?: boolean; // «Зеркало»: the swing's mirror behind him already connected
  struck?: number[]; // «Штопор»: the men this swing has gone through
  swings: number; // swings started: names the current one (hitstop stops stateT, not the tick)
  blocked: boolean; // the current rebound comes from a swing stopped on a guard (drawn as locked blades in the freeze)
  freeze: number; // hitstop frames left: this actor does not advance
  invuln: number;
  flash: number;
  walkPhase: number; // distance accumulator for footsteps
  over: boolean; // thrown over the side and falling to the sea
  breath: number; // frames of air left with the head under water
  burnT: number; // frames left burning (0: not alight)
  bleedT: number; // frames left bleeding (0: not bleeding)
}

export interface PlayerExtra {
  comboGrace: number; // frames the combo index survives in neutral
  lastParryPress: number; // tick of the last parry press, -9999 if none
  parryWindow: number;
  bufferAction: number; // action bit waiting to fire, 0 if none
  bufferLeft: number;
  bufferDir: number;
  lastDir: number; lastDirT: number; // the last up/down held, and frames since it was let go // up/down held when the buffered action was pressed
  coyote: number;
  jumpBuffer: number;
  jumpHeld: boolean;
  hatchJump?: boolean; // a jump taken from under a hatch: it rises its full height, held or not (D134)
  airJumped: boolean; // «Перо альбатроса»: the one jump in the air is spent until he lands
  loaded: boolean;
  hook: Hook | null;
  recoilUntil: number; // "Отдача": until this tick (the smoke of his last shot) a blow carrying it knocks back three times as hard
  twinLeft: number; // "Двойник": the blow under way is swung once more
  misfireUntil: number; // «Мокрый порох»: until this tick the next blow is doubled
  wounds: number; // blows that have landed on him this fight (a count: health can be given back, a wound taken cannot)
  vaultAt: number; // «Прыжок с посохом»: the id of the man he has sprung over (he lands turned to him)
  upFor: number; // frames up has been held
  downFor: number; // frames down has been held
  chainIx: number; // the slot of the blade chain the next light press starts from
  chainDef: import("../data/attacks.ts").AttackDef | null; // the technique swinging now, as its chain modifiers shaped it
  chainMods: string[]; // the modifiers that shaped it (for the glint and the ring that show them)
  chainEnd: boolean; // this technique closes the row: no light cancel out of it, the next press starts the row again
  shroud: number; // the ratlines being climbed (index into level.shrouds), -1 when not climbing
  climbT: number; // 0 at the deck, 1 at the yard
  climbDist: number; // px climbed in this go, for the creak and the hand-over-hand frames
}

export interface Hook {
  x: number;
  y: number;
  vx: number;
  vy: number;
  travelled: number;
  attached: "none" | "anchor" | "foe" | "barrel"; // a barrel: only with «Кошачья лапа»
  anchorIx: number;
  foeId: number;
  retract: boolean;
}

export interface FoeBrain {
  cooldown: number; // frames before it may start another attack
  blocksInRow: number;
  heavyBlocked: boolean; // the last blow he blocked was a heavy
  answerHeavy: boolean; // he has just rung a heavy off his guard: out of it at once, to answer in the hero's recovery
  tripped: boolean; // swept off his feet: down on the planks until the count ends
  brokenT: number; // frames he has stood broken at no health
  crushedT: number; // tick he last stumbled out of a crush
  holdX: number; // a post he keeps to while the hero is not on him (-1: none)
  breakNow: boolean; // pressed hard (a heavy, or two blows close together): his breakout comes next
  lastHitT: number; // tick of the last blow that landed on him
  waveFrom: number; // tick his signature waves left him (-1: none running)
  guardLeft: number;
  riposte: boolean;
  thinkIn: number;
  passive: boolean; // a practice dummy: never attacks or guards on its own
  aimY: number; // height a ranged foe fires at (chest, or a barrel)
  slingId: number; // the sling a rope-cutter is reaching for (its shadow shows from the first windup frame)
  shield: boolean; // carries an iron shield that stops blows from the front until the hook rips it away
  taken: number; // hits taken in the current stagger-free punish; the guard comes back after AI.punishHits
  lastRanged: number; // tick this foe last started a ranged attack
  offGun: number; // frames the hero has been out of the gun's reach (gun crew)
  aimSlope: number; // the line a musket is laid along at the start of its aim: the ball flies exactly that line
  pressIn: boolean; // after a ranged attack is answered, this foe takes the next blade turn
  shroud: number; // the ratlines this foe is climbing, -1 when not
  climbT: number;
  climbLost: number; // frames the hero has been off the yard this climber is going up to
  read: boolean; // an elite whose signature the hero has read: finish him and it is the hero's
  lastMelee: number; // tick of his last blade attack: turns go round
  queueT: number; // frames he has waited his turn at a takeoff
  netT: number; // frames he is still held in «Рыбацкая сеть»
  marks: number; // deathblows still to take before he falls (a captain has two)
  script: string[];
  scriptWait: number;
  riseTo: number; // where he steps out onto the planks at the top of a hatch's ladder (NaN: where he rose) // frames he has waited on the script's next blow // blows he will throw next, in this order, before he chooses again (a captain showing his hand)
  smokeT: number;
  guardT: number; // frames he is untouchable (a captain getting up after a mark taken): blows ring off
  armourT: number; // frames no blow stops his windup (a captain coming again after a mark)
  rope: boolean; // a great bell's ringer: held to his post at the rope, he fights only a hero within his reach // frames the incense of «Кадило» still keeps him from starting a blow
  stuckAt: number; // tick his wait last ran out of patience (the queue counts as stuck for a second after)
  gunOffUntil: number; // a gunner who gave his place up to a stuck queue fights with the rammer till this tick
  goingTo: number; // x of the takeoff his route walks him to this frame (NaN when none)
  readT: string | null; // the trophy read on him last (a captain may have two): his finisher gives it
  sigNear: boolean; // this signature found the hero in its reach and he answered it as it asks
  sigHp: number; // the hero's count of wounds when this foe's signature started (an unparryable is read by coming through it untouched)
  vault: boolean; // this attack is a vault strike over the top of the ratlines: fast, and light blows do not stop it
  noClimbUntil: number; // torn off the ratlines: he will not climb again before this tick
  hopX: number; hopY: number; hopUp: boolean; // where a hop is going, and whether it must rise past a lip first
  gripWait: number; // frames hanging at the head of the ratlines, waiting for his vault strike's turn
  torn: boolean; // torn off the ratlines: no posture back until he stands on the yard
  tollImmune: number; // tick before which the hero's toll does not knock him again
  teacher: boolean; // the voyage's first man: he throws only blows that can be parried
}

export interface Player extends Fighter, PlayerExtra {}
export interface Foe extends Fighter { type: string; brain: FoeBrain; elite: boolean } // an elite or captain carries a trophy technique

export interface Bullet {
  x: number; y: number; vx: number; life: number; owner: number;
  vy?: number; g?: number; // thrown things fall in an arc
  x0?: number; // where the hero's ball left the muzzle («Подзорная труба»: a long shot finds the head)
  slope?: number; // a ball fired up or down at another deck: px of rise per px travelled, from the muzzle to the aim
  kind?: "ball" | "kettle" | "grenade" | "wave" | "bolt" | "roundshot" | "chainshot" | "dirk";
  fuse?: number; // grenades lie on the deck this long, then blow
  dud?: boolean; // wet powder: the fuse fizzles out
  arc?: boolean; // the lightning rod's arc along the planks (drawn as lightning, not a ringing)
  great?: boolean; // a great bell's wave: the planks themselves heave (drawn as such, never as a monk's)
  climbTo?: number; // an elevated shot rises out of the muzzle to this height, then flies level
  hitIds?: number[]; // a wave that rolls on through: whom it has already struck
}
export interface Yard { id: number; x0: number; x1: number; y: number; y0: number; mastX: number; mastTop: number; pinX: number; pinY: number; vy: number; state: "up" | "cut" | "falling" | "down"; t: number; warn: number; crushed: number[]; clangAt?: number } // clangAt: tick a blow last rang off chain or iron
export interface Flood { x0: number; x1: number; top: number; floor: number; level: number; rate: number; breachX: number; t: number; capTo?: number } // capTo: the sea over her deck at her settling end rises to this, not to the sea outside
export interface Barrel { id: number; x: number; y: number; alive: boolean; fuse: number; vx: number; vy: number; roll: number; wet?: boolean } // wet: «Мокрый» soaked its powder: lit, it fizzles // roll: px rolled (turns its staves)
/** A chest in the hold: `blows` left on its lock; once sprung it lies open. `shake` frames of a struck lid. */
export interface Chest { x: number; y: number; blows: number; open: boolean; shake: number; lastSwing: number }
/** A coin spilled from a chest: it arcs, lands, sinks slowly under water, and is the hero's when he walks over it. */
export interface Coin { x: number; y: number; vx: number; vy: number; taken: boolean; t: number; spin: number } // t: frames since it spilled; spin: where its turning starts
export interface Cargo { id: number; x: number; y: number; vy: number; state: "hanging" | "cut" | "falling" | "gone"; t: number; yardY: number }

/** The Baltic flagship: her mortar and its powder, the shells in the air, her phase, the men at the mortar, her admiral. */
/** The Strait flagship's three phases (sim/battery.ts). */
export interface Battery {
  phase: 1 | 2 | 3;
  gunners: number[]; marines: number[]; // the gun's crew; the iron marines up from below when it breaks loose
  commodore: number;
  hit: Record<number, number>; // the tick the loose gun last went over each man (once a pass, not a grind)
  nextShot: number; high: boolean;
  lay: { high: boolean; at: number; by: number } | null; // the gun laid for its next shot: high or low, since when, by whom (it fires once laid) // the battery's beat: the tick of the next shot, and whether it is the high one
}

/** The Skerries flagship's three phases (sim/belfry.ts). */
export interface Belfry {
  phase: 1 | 2 | 3;
  x: number; y: number; // the bell's mouth, hanging under the main yard
  deck: number; // the planks under it
  ringers: number[]; posts: number[];
  nextToll: number; swingAt: number; // tick of the next stroke; tick the swing before it began (-1: still)
  lastToll: number; // tick of the last stroke (the ring dies away from it)
  fallAt: number; // tick the rope ran free (-1: hanging); it lies on the planks from fallAt + BELFRY.fall
  drowned: number; riseAt: number; risen: number[]; // still to come up; tick the next comes; ids of those come up
  abbot: number;
}

export interface Boss {
  phase: 1 | 2 | 3;
  mortar: { x: number; y: number; facing: number };
  powder: { x: number; y: number };
  shells: { tx: number; ty: number; t: number; flight: number }[];
  nextShell: number;
  crew: number[];
  admiral: number;
  blowAt: number; // tick the dropped linstock sets the powder off (-1: not yet)
  posts: number[]; // the mortar crew's places beside it
  coverT: number; // frames the hero has stayed below decks, out of the shells' reach (counting down again in the open)
  crewDown: boolean; // the mortarmen have left the mortar to come for him
}

export type SimEvent =
  | { t: "jump"; x: number; y: number }
  | { t: "land"; x: number; y: number; speed: number; kind: Kind }
  | { t: "step"; x: number; y: number; kind: Kind }
  | { t: "swing"; id: number; attack: string; x: number; y: number; facing: number; heavy: boolean; mods?: string[] }
  | { t: "strike"; id: number; attack: string; x: number; y: number; facing: number; heavy: boolean; kind: Kind }
  | { t: "telegraph"; id: number; attack: string; x: number; y: number; unparryable: boolean; facing: number }
  | { t: "hit"; x: number; y: number; dir: number; heavy: boolean; target: Kind; damage: number }
  | { t: "block"; x: number; y: number; dir: number; heavy: boolean; target: Kind }
  | { t: "parry"; x: number; y: number; dir: number; target: Kind }
  | { t: "parryPress"; x: number; y: number }
  | { t: "guardbreak"; x: number; y: number; target: Kind }
  | { t: "stagger"; x: number; y: number }
  | { t: "finisher"; x: number; y: number; dir: number }
  | { t: "vault"; x: number; y: number; dir: number } // a staff planted and a body sprung off it (the abbot's vault, «Прыжок с посохом»)
  | { t: "incense"; x: number; y: number } // a man caught in the censer's smoke
  | { t: "mark"; x: number; y: number; left: number } // a captain's deathblow mark taken: he fights on
  | { t: "arc"; x: number; y: number }
  | { t: "guardUp"; x: number; y: number } // the steel stance's guard come up: a ring of steel
  | { t: "farStrike"; x: number; y: number } // the storm's own lightning, struck at a masthead (not a commodore's rod)
  | { t: "gunLay"; x: number; y: number; high: boolean } // the battery's gun laid for a shot, high or low (its tell) // the lightning driven into the planks: an arc runs out along them
  | { t: "bellSwing"; x: number; y: number } // the great bell drawn back on its headstock: a toll is coming
  | { t: "greatToll"; x: number; y: number } // the great bell struck: a wave runs out along the planks
  | { t: "bellCrash"; x: number; y: number } // the great bell down on the deck
  | { t: "death"; x: number; y: number; kind: Kind }
  | { t: "shot"; x: number; y: number; dir: number; feet: number; by: Kind; bolt?: boolean; slope?: number }
  | { t: "bulletHit"; x: number; y: number; dir: number; target: Kind | "none" }
  | { t: "reloadStart"; x: number; y: number }
  | { t: "reloaded"; x: number; y: number }
  | { t: "hookThrow"; x: number; y: number; dir: number }
  | { t: "hookAttach"; x: number; y: number; on: "anchor" | "foe" | "barrel" }
  | { t: "dodge"; x: number; y: number }
  | { t: "bodyFall"; x: number; y: number }
  | { t: "explosion"; x: number; y: number }
  | { t: "ropeCut"; x: number; y: number }
  | { t: "toll"; x: number; y: number }
  | { t: "appear"; x: number; y: number }
  | { t: "gust"; x: number; y: number; dir: number }
  | { t: "brace"; x: number; y: number; dir: number }
  | { t: "shieldRip"; x: number; y: number }
  | { t: "cannon"; x: number; y: number; dir: number }
  | { t: "gunTurn"; x: number; y: number }
  | { t: "reflect"; x: number; y: number }
  | { t: "overboard"; x: number; y: number; kind: Kind }
  | { t: "seaSplash"; x: number; y: number; kind: Kind }
  | { t: "cargoLand"; x: number; y: number }
  | { t: "climbStep"; x: number; y: number }
  | { t: "breach"; x: number; y: number; strong: boolean }
  | { t: "uiMove"; index: number }
  | { t: "trip"; x: number; y: number }
  | { t: "chestHit"; x: number; y: number; blows: number }
  | { t: "chestShut"; x: number; y: number } // the heirloom chest struck while a voyage is kept: barred, it only knocks
  | { t: "chestOpen"; x: number; y: number }
  | { t: "splinters"; x: number; y: number } // the planks cut along: splinters fly («Палубный срез»)
  | { t: "mortar"; x: number; y: number; tx: number; ty: number }
  | { t: "horn"; x: number; y: number }
  | { t: "whistle"; x: number; y: number }
  | { t: "shipBell"; x: number; y: number }
  | { t: "bellHum"; x: number; y: number }
  | { t: "coin"; x: number; y: number }
  | { t: "scrape"; x: number; y: number }
  | { t: "flicker"; x: number }
  | { t: "lightning"; x: number; y: number }
  | { t: "barrelRoll"; x: number; y: number; speed: number }
  | { t: "barrelThud"; x: number; y: number }
  | { t: "talisman"; id: string; x: number; y: number }
  | { t: "flash"; x: number; y: number } // «Маяк»: the blade flashes and the men before him are dazzled
  | { t: "burn"; x: number; y: number; caught: boolean; floor?: boolean } // caught: set alight now (else a scorch while burning); floor: planks burning, not a man
  | { t: "bleed"; x: number; y: number; opened: boolean } // opened: the wound just given (else a drip while it bleeds) // caught: set alight now (else a scorch while burning)
  | { t: "recharge"; x: number; y: number }
  | { t: "read"; x: number; y: number; trophy: string }
  | { t: "trophy"; x: number; y: number; trophy: string }
  | { t: "board"; kind: EntryKind; x: number; y: number }
  | { t: "groan"; x: number; y: number; dir: number }
  | { t: "flood"; x: number; y: number }
  | { t: "swim"; x: number; y: number }
  | { t: "gasp"; x: number; y: number; kind: Kind }
  | { t: "yardCut"; x: number; y: number; x0: number; x1: number }
  | { t: "yardLand"; x: number; y: number; x0: number; x1: number }
  | { t: "splash"; x: number; y: number }
  | { t: "throw"; x: number; y: number; kind: "kettle" | "grenade" | "dirk" }
  | { t: "fizzle"; x: number; y: number }
  | { t: "restart" };

export type Phase = "fight" | "dead" | "won" | "board";
export type EntryKind = "yard" | "bow" | "breach";

import type { Level } from "../data/arena.ts";

export interface World {
  level: Level;
  seed: number;
  sea?: import("../data/seas.ts").SeaId; // the sea she was boarded in (its sky, its far shore); none in a duel or at home
  battery?: Battery; // the Strait flagship: her battery, her loose gun, her commodore
  belfry?: Belfry; // the Skerries flagship: her great bell, her drowned, her abbot
  tick: number;
  rng: Rng;
  prevHeld: number;
  mods: { id: string; stacks: number }[]; // modifiers the hero carries, in the order their hooks fire
  build: { chain: import("../data/chain.ts").Slot[]; trophies: import("../data/trophies.ts").TrophyId[]; tattoos: number[]; inks?: import("../data/chain.ts").TattooId[]; charged: boolean[]; offer?: import("../data/trophies.ts").TrophyId | null }; // charged: each trophy slot's one use, refilled by a perfect parry or a finisher; offer: a third trophy taken with both slots full, held until heavy+up or heavy+down puts it in that slot // the run's build: blade chain, trophy techniques
  board: { options: { kind: EntryKind; x: number; y: number }[]; index: number } | null; // choosing where to board
  arrival: { kind: EntryKind; x: number; y: number; tick: number } | null; // how the hero came aboard (for the swing-in rope and the like)
  player: Player;
  foes: Foe[];
  bullets: Bullet[];
  barrels: Barrel[];
  chests: Chest[];
  coins: Coin[];
  purse: number;
  lastHurt?: { by: string | null; tick: number }; // the last thing that cost the hero health: a foe's type, or null (a fall, a barrel, the sea)
  charms: Record<string, number>; // per fight, what a charm has counted or spent (a once-a-fight charm, parries counted)
  lastFoeAttack: number; // tick the last foe attack started (the turn rules' watchdog) // coins picked up aboard this ship: they come away with the loot
  gun: { x: number; y: number; facing: number; turn: number; reload: number; loose?: boolean; vx?: number; rolled?: number; over?: boolean } | null; // the deck gun: anyone at its breech may fire or swing it (loose: broken from its breeching, rolling with the deck)
  cargo: Cargo[];
  yards: Yard[];
  floods: Flood[]; // the compartments below deck, each with its water line
  heel: { angle: number; target: number }; // the deck's slope in rad, + when the right end is down (a ship settling by a flooded end)
  storm: { t: number; boltIn: number; boltX: number; snapIn: number } | null;
  wind?: number | null; // the voyage's wind on this ship, compass eighths it blows FROM (0 = from the east); none in a lone duel
  hub?: import("./hub.ts").Hub | null; // the hero's own ship between voyages (sim/hub.ts)
  boss?: Boss | null; // the Baltic flagship's battery and admiral (sim/boss.ts) // a storm boarding's weather
  base: Level; // the level as built: a dropped yard takes its platform and anchors out of w.level, a restart puts them back
  events: SimEvent[];
  phase: Phase;
  phaseT: number;
  slowmo: number; // frames of slow motion left
  slowmoDelay: number; // slow motion starts when this reaches 0 (after the finisher freeze)
  scrapeT: number; // tick of the last crush scrape heard (one voice at a time: a pile of stumbles is not a buzz)
  slowAcc: number;
  nextId: number;
  duels: number; // duels won in this session
  endless: boolean; // the practice duel deals a fresh foe after each win; a boarding in a run ends when its crew is down
  hazards: { x: number; y: number; half: number; life: number; bite: number; fire?: boolean }[]; // scalding puddles on the deck; fire: «Брандерный факел»'s burning planks (it takes foes, never the hero who laid it)
  impacts: { tick: number; foe: number }[]; // when each committed attack will reach the hero (the group scheduler)
  calm: number; // frames after the hero's finisher during which no foe may start an attack
  rangedCalm: number; // frames before any foe may start another ranged attack (shots, lobs, waves)
  duelType: string; // enemy types the arena keeps sending, comma separated (a group when there is more than one)
}
