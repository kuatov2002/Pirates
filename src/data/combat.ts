// Combat rules in 60 Hz frames. Starting values from CLAUDE.md; changes are justified in docs/DECISIONS.md.
export const PARRY = {
  passShare: 0.35, // of a perfect parry's blow to the attacker's balance, for a pass of a string that is not its last
  perfectWindow: 12, // a parry pressed this many frames or fewer before impact is perfect
  minWindow: 4,
  spamWindow: 30, // re-press within this many frames of the last press shrinks the window
  spamShrink: 4,
  stanceFrames: 16, // the deflect pose holds this long even if the button is released
  // in the first sea longer: a tap up to 24 frames early is a block, not a blow taken in full (a newcomer's early tap
  // was punished as if never pressed: research/audit/critic-stage2.md; the perfect window is unchanged: D137)
  stanceBySea: { baltic: 24 } as Record<string, number>,
  perfectHitstop: 9,
  blockHitstop: 4,
  perfectPostureToAttacker: 18,
  perfectPostureCost: 3, // a deflect still nudges the defender's own posture
  perfectTrauma: 0.38,
  blockTrauma: 0.2,
  recoverAfterPerfect: 4, // frames until the defender may act again after a perfect parry
} as const;

export const POSTURE = {
  playerMax: 100,
  enemyMax: 100,
  regenDelay: 50,
  playerRegen: 0.55,
  enemyRegen: 0.3, // scaled by health fraction: hurt enemies recover posture slower
  guardBreakFrames: 54,
  staggerFrames: 100, // enemy broken stance: the finisher window
} as const;

/** Health units in one heart: the hero's health counts half hearts (a blow in the first sea costs half a heart; D127). */
export const HEART = 2;
export const HEALTH = {
  player: 4 * HEART, // four hearts
  duelist: 70, // about seven clean hits: health and posture race, either one opens the finisher
} as const;

/** Answers to a heavy thrown again and again (G4 pass 2: a defenceless heavy mash beat every foe). */
export const MASH = {
  heavyRecoil: 34, // frames the hero reels when a reading foe turns his second heavy aside (a light string's is 22)
};

export const HURT = {
  tripExtra: 24, // a swept foe stays down this much longer than a heavy hit holds him
  playerHitstun: 22,
  playerInvuln: 40, // frames he cannot be hurt again after a hit (longer in the early seas: TOKENS.invulnBySea, D127)
  playerHitstop: 7,
  playerTrauma: 0.55,
  enemyHitstun: 14,
  heavyHitstun: 22,
  flashFrames: 3,
} as const;

export const FINISH = {
  range: 34, // px between feet for the finisher prompt-free trigger (light attack near a broken enemy)
  reachY: 34, // a broken foe a raised deck below or above can still be finished (a plunge or a leap)
  slowmoFrames: 36,
  slowmoRate: 0.35, // sim steps per real step during slow-mo
} as const;

export const PISTOL = {
  startup: 9,
  recovery: 16,
  reloadFrames: 66, // explicit reload: press shoot while empty; any hit interrupts it
  range: 220,
  damage: 16,
  posture: 34,
  hitstop: 5,
  trauma: 0.35,
  knockback: 2.6,
  muzzleY: -27,
} as const;

export const HOOK = {
  startup: 6,
  speed: 9, // px/frame of the thrown hook
  range: 150,
  zipSpeed: 7.5,
  recovery: 10,
  pullSpeed: 6.5, // enemy pulled towards the player
  pullStun: 26,
  hangFrames: 10,
} as const;

/** Chests in the hold (GDD: sources, chests in the hold with a flooding risk). The lock takes a few blows; the last
 * springs the hull plank the chest was wedged against, so the hold starts to fill while the coins are gathered. */
/** The Baltic flagship's battery (sim/boss.ts). */
export const BOSS = {
  firstShell: 120, // frames after the fight starts before the first shell
  every: 150, // frames between shells while the mortar is served
  flight: 70, // frames a shell is in the air: its landing is marked on the planks all that time
  spread: 22, // px off the hero's feet a shell may land
  serveDist: 40, // px from the mortar a man must stand to serve it
  shellDamage: 1, // a shell wounds once: the bombardment presses, it does not end the fight by itself
  linstock: 40, // frames from the last mortarman falling to the powder going up
  drawBeat: 50, // frames the admiral takes to come on guard when he draws
  crew: 2, // her crew below, up through the hatches once the blast has holed her (the fight on her slope)
  // the sea over her waist at the settling end: how far forward from the quarterdeck, how fast it rises, how deep
  seaReach: 190, seaRate: 0.06, seaDepth: 34, seaFirst: 12, // (it comes over at once ankle-deep and is waist-deep within seconds: the lesson lands while the fight is young)
  coverLeave: 240, // frames the hero may keep below decks, out of the shells' reach, before the mortarmen come for him
};

export const CHEST = {
  chance: 0.7, // a ship with a hold carries a chest this often
  blows: 3, // blade strokes on the lock
  coins: [4, 7] as const, // spilled when it springs
  leak: 0.07, // px a frame the hold fills through the sprung plank (about 15 s for a hold), faster than a barrel's hole
  hitstop: 3, // frames the blade sticks in the lock
  pickup: 10, // px: walking this close takes a coin
  settle: 24, // frames a spilled coin is in the air before it can be picked up: they are gathered, not caught
  sink: 0.35, // px a frame a coin settles through water
};

export const BARREL = {
  radius: 46,
  damagePlayer: 2,
  damageFoe: 30,
  postureFoe: 45,
  push: 4.2,
  chainFuse: 9, // frames before a neighbouring barrel catches
  rollDrag: 0.12, // px/frame a barrel rolling on a level deck loses each frame (one hauled by the hook)
  w: 14,
  h: 18,
} as const;

export const CARGO = {
  warn: 22, // frames the shadow grows on the deck before the crate drops
  w: 22,
  h: 16,
  damagePlayer: 2,
  damageFoe: 30,
  postureFoe: 60,
} as const;

export const OVERBOARD = {
  speed: 3.0, // knockback at or above this carries a helpless fighter over the low rail
  helpless: ["hurt", "stagger", "parried", "guardbreak", "dead"] as readonly string[],
  seaY: 262, // where a falling body meets the water
  playerDamage: 2, // the hero climbs back aboard, but it costs
} as const;

export const FLOOD = {
  rate: 0.045, // px a frame the water climbs through a breach blown by a barrel (a hold fills in about 25 s)
  blastRate: 0.11, // through the hole a magazine leaves (about 10 s)
  wade: 0.6, // run speed in water to the waist
  swimGravity: 0.07, // over the head: you sink slowly...
  sink: 1.1, // ...never faster than this
  stroke: 2.6, // ...and a jump is a stroke up
  leap: 0.8, // with no more than this share of him under (head and shoulders out), a jump leaps out of the water
  breath: 240, // frames of air with the head under
  drownEvery: 50, // then a wound every this many frames
  drownFoe: 12, // a foe loses this much health each time
  gurgleEvery: 45, // the rising water is heard this often
} as const;

export const VAULT = {
  startup: 8, // a blow swung as he comes over the top of the ratlines: the creaking climb was its warning
  regrip: 240, // frames a foe torn off the ratlines waits before he climbs again
  tornPosture: 55, // what tearing him loose costs him (balance, not blood): torn off twice, he is broken at the foot
  grip: 3, // frames of the hand-on-the-yard pose before a vault strike's windup
  holdMax: 90, // the longest he hangs at the head waiting for his turn to strike
} as const;

export const MUSKET = {
  maxSlope: 0.6, // the steepest a musket can be laid: px of rise per px of range (enough to reach a yard from across the deck)
} as const;

export const STORM = {
  swell: 0.045, // rad: the heaving deck's widest swing either way
  swellPeriod: 420, // frames for the swell to go over and back
  boltEvery: [360, 600] as const, // frames between lightning strikes
  flicker: 45, // frames of warning flicker at the mast before the strike
  dropsYard: 0.6, // a struck mast brings its yard down this often (else the fire finds a barrel near its foot)
  yardWarn: 40, // the struck yard's sag before it falls
  fuse: 50, // a barrel the lightning sets burning
  snapEvery: [500, 800] as const, // frames between ropes parting in the wind
} as const;

export const BOARD = {
  settle: 12, // frames the choice is shown before a press can confirm it
  auto: 240, // frames after which he goes aboard by the way picked, pressed or not (a newcomer waited on a silent deck: D134)
  swingDrop: 24, // px above the yard the hero lets go of the boarding line
  ropeFrames: 18, // the line he swung in on stays in view this long
  grace: 60, // frames after boarding before any foe starts a blow
  yardGrace: 240, // frames after swinging onto a yard before a rope-cutter goes for its pin
} as const;

export const HEEL = {
  max: 0.07, // rad (about 4 degrees): how far a ship settles by the breached end after her magazine goes up
  rate: 0.0005, // rad a frame it settles at (about 2.5 s to the full list)
  drift: 0.7, // px a frame a fighter standing on the deck at the full list slides downhill
  barrelDrift: 1.6, // a loose barrel rolls faster
  barrelAccel: 0.04,
} as const;

export const YARD = {
  warn: 30, // frames the cut yard sags and its shadow darkens before it drops
  damagePlayer: 2,
  damageFoe: 40,
  postureFoe: 80,
  pinReach: 10, // a blade or ball this close to the halyard line parts it
  foeWarn: 40, // a yard a foe cuts sags longer: the hero needs the time to read whose blow it is
  foeReact: 12, // frames before a foe under a sagging yard reads its shadow and runs for the nearer end
} as const;

export const HOP = {
  maxRise: 44, // a foe hops onto a deck up to this far above him (the forecastle is 22 px up)
  reach: 40, // only when the hero on it is this close
  frames: 40, // the hop state ends on landing; this is only its cap
} as const;

export const THROWN = {
  splash: 12, // a kettle scalds within this many px of where it lands (the shadow is this wide)
  puddleHalf: 10, // the puddle it leaves
  puddle: 60, // frames the spilt water stays scalding on the deck
  puddleBite: 45, // a hero standing in it is scalded again after this many frames
} as const;

export const GUN = {
  turnFrames: 30, // swinging the gun round to the other side
  shotReach: 200, // a roundshot spends itself after this many px; beyond it the gun is no threat
  muzzleClear: 60, // a hero closer to the gun than this is at or behind its muzzle (the ball is still climbing past him): the crew take the rammer
  leaveAfter: 90, // the crew leave the gun only after the hero has kept out of its reach this long and is not coming on
  reload: 180, // frames before the hero can fire it again
  breech: 10, // how close to the breech you must stand to work it
  damage: 40,
  posture: 60,
  knockback: 5,
} as const;

/** A man set alight by «Горящий клинок»: he burns a while, scorched every so often; it weakens, it does not kill (the
 * finish is the hero's), and water puts it out. */
export const BURN = {
  frames: 180,
  every: 30, // a scorch this often
  damage: 3, // health a scorch takes (never the last of it)
  posture: 8,
  barrelFuse: 40, // a barrel the burning blade touches: long enough to step clear
};

/** A bleeding wound («Клык мурены», «Ржавчина»): drips a while, weaker for it, never killed by it. */
export const BLEED = { frames: 180, every: 30, damage: 2, posture: 4 };

/** «Подзорная труба»: the pistol reaches farther, and a ball that has flown this far finds the head. */
export const SPYGLASS = { range: 1.5, critFrom: 120, crit: 2 };

/** Chain modifiers on the hit (D080). */
export const CHAIN_HIT = { leap: 70, share: 0.6 }; // «Цепной»: to the next man within this, with this share of the blow
export const CHARGE = { radius: 40, damage: 12, posture: 20 }; // «Пороховой заряд»: a small burst on the man struck
export const WINDWARD = 1.8;
// the Skerries flagship (D097): the great bell, the drowned, the abbot
export const BELFRY = {
  first: 140, // frames from the fight's start to the first toll
  every: 220, // frames from toll to toll while a ringer works its rope
  tell: 50, // frames the bell swings back on its headstock before it strikes (the tell: a heavy's worth and more)
  waveSpeed: 2.4, waveLife: 170, // the ringing wave each toll sends along the decks (jump it)
  hang: 30, // px under the yard the bell's mouth hangs
  fall: 24, // frames from the rope running free to the crash on the planks
  drowned: 3, // the dead the bell's last toll calls up over her rails
  riseFirst: 40, riseEvery: 90, atOnce: 2, // frames to the first of them, between them; never more than two up at once
  riseBehind: 34, // px behind the hero a drowned man comes over the side (or the nearest planks there)
  ringerHp: 0.65, // of a bell monk's health: a ringer fights with his fists half on the rope (and the bell's phase is the overture, not the fight)
  ropeReach: 8, // px a ringer can be from his place at the rope
  climb: 24, // frames he takes climbing up her side onto the planks (a cut finds him there; he cannot strike)
};

// a captain's deathblow mark taken (D099): down, his health back, up untouchable, then blows nothing interrupts
export const MARK = { down: 40, getUp: 16, armour: 110, press: 0.55, steady: 0.65 }; // press: his pauses between blows, times this, once a mark is gone; steady: his balance takes this share of what rocks it

// the Strait flagship (D102): her battery, her loose gun on the heaving deck, her commodore
export const STANCE = { up: 8, back: 2.2 }; // the steel stance: frames into its windup the guard is up and turns blows; how hard he steps back into it

export const BATTERY = {
  rollTop: 2.4, // px a frame the loose gun rolls at, at the full swell
  rollAccel: 0.05, // how quickly it gathers way
  bounce: 0.45, // of its way it keeps rebounding off a wall or a hatch's edge
  crushHero: 2, crushFoe: 45, crushPosture: 70, // what a rolling gun does to a man in its path (above `crushSpeed`)
  crushSpeed: 0.7,
  beat: 120, // frames from shot to shot while a gunner works the gun (the battery fires on its own beat, low and high by turns)
  firstShot: 60,
  marines: 2, // iron marines up from below when the gun breaks loose
  climb: 24, // frames they take up the ladder through the hatch
};

// G7: the Skerries abbot's two, taken (D097)
export const TROPHY_G7 = {
  vaultRange: 70, // px: the man «Прыжок с посохом» springs over must stand this near before him, on his footing
  censerSmoke: 90, // frames a man reached by «Кадило» cannot start a blow
  rodRange: 160, rodReel: 40, // «Громоотвод»: how far before him the storm can be called down; how long the man struck reels
};

export const TROPHY_G6 = {
  ghostRange: 160, ghostBehind: 22, harpoonRange: 170, harpoonPull: 7.5, volleySlopes: [-0.12, 0, 0.12] as const,
  chainSpeed: 8, chainLife: 40, chainDamage: 14, chainPosture: 24, // «Книппель»
  torchFrom: 16, torchTo: 76, torchLife: 180, // «Брандерный факел»: px before him the fire is laid, frames it burns
  netRange: 120, netHold: 100, // «Рыбацкая сеть»
  vortexRange: 110, vortexPull: 4.5, // «Штормовой вихрь»
};
export const LIGHTHOUSE = { reach: 30, reel: 24 }; // «Маяк»: px past the blade's reach the flash blinds; frames they reel
/** Cursed charms (D086): the curse, and what it gives for it. */
export const CURSED = {
  misfire: 0.3, afterMisfire: 120, misfireBlow: 2, // «Мокрый порох»: a shot fizzles this often; the next blow within this many frames, ×2
  spotCooldown: 0.6, // «Чёрная метка»: an elite's pause between blows ×this
  slip: 0.25, hookPull: 1.5, // «Ржавый крюк»: the hook slips this often; when it bites it pulls ×this
  sickDrift: 2, heelBlow: 1.5, heelFrom: 0.02, // «Морская болезнь»: the heel drags him ×2; on a heel past this (rad), blows ×1.5
};
/** Synergies (D089): rules that make two things meet. */
export const SYNERGY = {
  bowl: 4.5, // «Кегельбан»: a helpless body thrown at least this fast knocks down a man standing in its path (a thrown man, not one reeling from a heavy blow)
  juggle: -2.6, // «Жонглёр»: a blow on a man in the air (reeling, not floored) throws him up again at this
};
export const DIRK = { speed: 9, life: 34, damage: 8, posture: 6, disarm: 150 }; // «Бросок кортика»; disarm: frames «Зацеп гардой» keeps his weapon from him // «По ветру»: knockback with the wind at his back

export const HITSTOP = {
  cap: 16, // no single freeze lasts longer than this
} as const;

export const SHAKE = {
  maxPx: 4,
  decayPerFrame: 0.045,
} as const;

export const DEATH = {
  slowFrames: 40,
  restartDelay: 30, // frames after death before a restart press is accepted
} as const;
