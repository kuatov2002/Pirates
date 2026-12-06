// ZzFX parameter lists (volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide, deltaSlide,
// pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay, sustainVolume, decay, tremolo).
// Every hit sound starts at attack 0: the transient is what sells contact.
export const SFX = {
  step: [0.18, 0.15, 85, 0, 0.01, 0.03, 4, 1, 0, 0, 0, 0, 0, 9, 0, 0, 0, 0.5, 0.02],
  jump: [0.3, 0.1, 300, 0.01, 0.03, 0.12, 4, 0.6, 8, 0, 0, 0, 0, 6],
  land: [0.45, 0.1, 70, 0, 0.02, 0.12, 4, 2, -2, 0, 0, 0, 0, 5, 0, 0, 0, 0.6, 0.05],
  swing: [0.45, 0.15, 700, 0.01, 0.02, 0.09, 4, 0.5, -30, 0, 0, 0, 0, 2.5, 0, 0, 0, 0.5],
  swingHeavy: [0.65, 0.1, 380, 0.03, 0.06, 0.2, 4, 0.4, -12, 0, 0, 0, 0, 3, 0, 0, 0, 0.6],
  hit: [1.1, 0.1, 180, 0, 0.03, 0.15, 4, 2.3, -6, 0, 0, 0, 0, 1.5, 0, 0.1, 0, 0.6, 0.04],
  hitHeavy: [1.5, 0.1, 105, 0, 0.05, 0.3, 4, 2.6, -4, 0, 0, 0, 0, 2, 0, 0.2, 0, 0.5, 0.06],
  hurt: [1.3, 0.05, 140, 0, 0.04, 0.25, 2, 2.2, -5, 0, 0, 0, 0, 1.2, 0, 0.25, 0, 0.5, 0.05],
  block: [1.15, 0.05, 520, 0, 0.02, 0.18, 1, 1.8, 0, 0, 0, 0, 0, 0.4, 40, 0, 0, 0.5, 0.05],
  parry: [1.4, 0, 1250, 0, 0.04, 0.6, 1, 1.5, 0, 0, 350, 0.03, 0, 0.3, 60, 0, 0, 0.6, 0.1, 0.1],
  windup: [0.12, 0.1, 260, 0.02, 0.02, 0.06, 4, 0.4, 6, 0, 0, 0, 0, 7],
  parryPress: [0.25, 0.1, 900, 0, 0.01, 0.05, 4, 0.3, 40, 0, 0, 0, 0, 1],
  guardbreak: [1.4, 0.05, 90, 0, 0.1, 0.4, 2, 2, -3, 0, -50, 0.1, 0, 1, 0, 0.3, 0, 0.5, 0.1],
  stagger: [1, 0, 200, 0, 0.1, 0.5, 1, 1, -2, 0, 0, 0, 0.08, 0, 0, 0, 0, 0.6, 0.1, 0.3],
  finisher: [1.5, 0, 60, 0, 0.2, 0.8, 4, 3, -1, 0, 0, 0, 0, 2, 0, 0.4, 0, 0.4, 0.2],
  deathPlayer: [1.2, 0, 150, 0, 0.3, 0.9, 1, 1.5, -1.5, 0, 0, 0, 0, 0.5, 0, 0, 0.2, 0.4, 0.3],
  deathFoe: [0.8, 0, 120, 0, 0.2, 0.6, 2, 1.2, -1, 0, 0, 0, 0, 0.6, 0, 0.1, 0.1, 0.4, 0.2],
  shot: [1.5, 0.05, 60, 0, 0.04, 0.5, 4, 3, -2, 0, 0, 0, 0, 9, 0, 0.3, 0, 0.5, 0.1],
  bulletHit: [0.7, 0.1, 300, 0, 0.01, 0.08, 4, 2, 0, 0, 0, 0, 0, 4],
  reloadStart: [0.5, 0, 1800, 0, 0, 0.02, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.01],
  reloaded: [0.7, 0, 1200, 0, 0.005, 0.03, 1, 0, 0, 0, 600, 0.04, 0, 0, 0, 0, 0, 0, 0.01],
  hookThrow: [0.5, 0.1, 500, 0.02, 0.05, 0.15, 0, 1, 30, 0, 0, 0, 0, 0, 0, 0, 0, 0.4],
  hookAttach: [0.9, 0, 900, 0, 0.01, 0.12, 1, 1.5, 0, 0, 0, 0, 0, 0.5, 80],
  telegraph: [0.35, 0, 1600, 0, 0.02, 0.12, 1, 0.5, 0, 0, 400, 0.02],
  telegraphDanger: [0.9, 0, 440, 0, 0.12, 0.25, 2, 1, 0, 0, 220, 0.06, 0, 0, 0, 0, 0, 0.7, 0.05, 0.2],
  dodge: [0.3, 0.1, 400, 0.01, 0.02, 0.1, 4, 0.5, 20, 0, 0, 0, 0, 5],
  bodyFall: [1.1, 0.05, 55, 0, 0.06, 0.35, 4, 2.5, -1, 0, 0, 0, 0, 6, 0, 0.2, 0, 0.5, 0.08],
  explosion: [2, 0.1, 50, 0, 0.12, 0.9, 4, 3.2, -0.5, 0, 0, 0, 0, 12, 0, 0.5, 0, 0.45, 0.15],
  splash: [0.7, 0.1, 400, 0, 0.05, 0.3, 4, 1.2, -4, 0, 0, 0, 0, 14, 0, 0, 0, 0.4, 0.1],
  throw: [0.35, 0.1, 350, 0.01, 0.04, 0.12, 4, 0.6, 18, 0, 0, 0, 0, 5],
  fizzle: [0.5, 0.1, 900, 0, 0.3, 0.4, 4, 0.5, -10, 0, 0, 0, 0, 16, 0, 0, 0, 0.3, 0.2],
  ropeCut: [0.6, 0.05, 220, 0, 0.02, 0.15, 2, 1.8, 20, 0, 0, 0, 0, 3, 0, 0, 0, 0.5, 0.03],
  // the halyard parts with a crack and the yard groans on its lifts (a slow falling creak with tremolo)
  // a hand on the ratlines: a short tarred-rope creak, soft so a climb is heard but never tiresome
  climbStep: [0.22, 0.2, 190, 0.01, 0.02, 0.07, 2, 1.2, 4, 0, 0, 0, 0, 1.5, 0, 0, 0, 0.5, 0.03, 0.3],
  // planking stove in and the sea gushing through: a crack over a long noisy roar
  // the whole hull groaning as she settles by the head or the stern: long, low, wavering
  // a choice moving between the ways aboard: a dry wooden tick
  // a chain modifier at work on the blade: a bright ring over the windup
  temper: [0.35, 0, 1200, 0, 0.02, 0.18, 0, 1.6, 0, 0, 300, 0.04, 0, 0, 0, 0, 0, 0.5, 0.03],
  // feet taken: a thud and a scrape
  trip: [1.0, 0.1, 80, 0, 0.05, 0.25, 4, 2, -2, 0, 0, 0, 0, 7, 0, 0.1, 0, 0.5, 0.06],
  bleed: [0.45, 0.1, 340, 0, 0.01, 0.06, 0, 1.2, -18, 0, 0, 0, 0, 1.5, 0, 0, 0, 0.4, 0.02], // a drip: a wet short tick, a hard front
  bleedOpen: [1.0, 0.1, 210, 0, 0.03, 0.18, 4, 2.2, -8, 0, 0, 0, 0, 3, 0, 0.15, 0, 0.5, 0.05], // the notch tearing: a ragged cut
  burn: [0.8, 0.3, 160, 0, 0.06, 0.28, 4, 1.4, 4, 0, 0, 0, 0.04, 8, 0, 0.2, 0, 0.45, 0.05], // a crackle: noise in short repeats, a hard front
  burnCatch: [1.1, 0.2, 120, 0, 0.1, 0.4, 4, 1.8, 8, 0, 0, 0, 0.03, 9, 0, 0.25, 0, 0.5, 0.08], // a whoosh as he catches
  // taking a slot of the chain up and setting it down: a short wooden knock up, and down
  // setting sail on a leg of the chart: canvas filling with a soft whump and the creak of the yard
  sail: [0.6, 0.1, 130, 0.05, 0.12, 0.3, 4, 1.2, 2, 0, 0, 0, 0, 3, 0, 0, 0.04, 0.5, 0.08],
  // the taken ship's stores coming aboard: barrels thumped down, a coin's ring
  // a leg paid in health: an empty stomach's low growl
  // the air crackling at a masthead before the strike
  flicker: [0.25, 0.6, 900, 0.02, 0.1, 0.2, 4, 0.5, 0, 0, 0, 0, 0.02, 20, 0, 0, 0, 0.4, 0.05],
  // the strike: a crack and the long roll of thunder after it
  lightning: [2, 0.2, 40, 0, 0.3, 1.4, 4, 3, -0.3, 0, 0, 0, 0, 18, 0, 0.4, 0.1, 0.4, 0.3, 0.6],
  // coins counted out on the stall board and the ware taken up
  buy: [0.6, 0, 900, 0, 0.03, 0.2, 0, 1.8, 0, 0, 450, 0.05, 0.06, 0, 0, 0, 0.03, 0.6, 0.03],
  // not enough in the purse, or no room for it: a flat wooden knock
  refuse: [0.4, 0, 140, 0, 0.02, 0.08, 1, 1, -2, 0, 0, 0, 0, 1, 0, 0, 0, 0.4, 0.02],
  // the harbour bell: one clear stroke
  // the tattooist's needle: a quick buzzing tap-tap-tap
  ink: [0.4, 0, 1800, 0, 0.12, 0.05, 4, 0.4, 0, 0, 0, 0, 0.03, 4, 0, 0, 0, 0.6, 0.02],
  bell: [0.7, 0, 520, 0, 0.2, 0.9, 0, 1.2, 0, 0, 0, 0, 0, 0, 3, 0, 0.1, 0.5, 0.2],
  hunger: [0.6, 0.2, 60, 0, 0.2, 0.3, 2, 1.4, -0.6, 0, 0, 0, 0, 3, 6, 0.2, 0, 0.5, 0.1, 0.5],
  loot: [0.7, 0, 520, 0, 0.04, 0.25, 0, 1.6, 0, 0, 260, 0.06, 0, 0, 0, 0, 0.05, 0.6, 0.04],
  uiPick: [0.4, 0, 380, 0, 0.02, 0.06, 1, 1, 6, 0, 0, 0, 0, 0.8, 0, 0, 0, 0.4, 0.01],
  uiDrop: [0.45, 0, 260, 0, 0.02, 0.08, 1, 1, -6, 0, 0, 0, 0, 0.8, 0, 0, 0, 0.4, 0.01],
  mend: [0.7, 0, 392, 0, 0.12, 0.5, 0, 1.3, 0, 0, 196, 0.1, 0.12, 0, 2, 0, 0.06, 0.6, 0.12], // hearts given back: a warm rising pair, twice
  page: [0.5, 0, 900, 0, 0.04, 0.1, 4, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.5, 0.03, 0, 1500], // a page of the ship's log turned: a short dry rustle of paper
  uiBind: [0.6, 0, 180, 0, 0.01, 0.12, 2, 1, -3, 0, 240, 0.03, 0, 1.2, 0, 0, 0, 0.5, 0.02], // a line given its new key: a seal stamped into the page, low and firm, then a tick up
  // a signature read: a clear rising two-note chime, the blade's lesson learned
  // a talisman at work: a small silver chime
  // the trophies charged again: a quick rising pair of notes
  recharge: [0.45, 0, 700, 0, 0.04, 0.2, 0, 1.5, 0, 0, 350, 0.05, 0, 0, 0, 0, 0.03, 0.6, 0.03],
  // each talisman family rings its own way: parry and rail a high silver; powder a low brass; rope a reedy pluck;
  // pistol a dry click and ring
  talismanRail: [0.4, 0, 1700, 0, 0.03, 0.25, 0, 1.8, 0, 0, -400, 0.06, 0, 0, 0, 0, 0.04, 0.5, 0.05],
  talismanPowder: [0.5, 0, 420, 0, 0.05, 0.35, 0, 1.4, 0, 0, 210, 0.07, 0, 0, 0, 0, 0.05, 0.5, 0.06],
  talismanRope: [0.4, 0.05, 620, 0, 0.02, 0.2, 2, 1.2, 8, 0, 0, 0, 0, 0, 0, 0, 0.03, 0.5, 0.03],
  talismanPistol: [0.4, 0, 1100, 0, 0.01, 0.15, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0.02, 0.5, 0.02],
  talisman: [0.4, 0, 1500, 0, 0.03, 0.25, 0, 1.8, 0, 0, -400, 0.06, 0, 0, 0, 0, 0.04, 0.5, 0.05],
  read: [0.5, 0, 660, 0.01, 0.06, 0.3, 0, 1.4, 0, 0, 330, 0.08, 0, 0, 0, 0, 0.05, 0.6, 0.04],
  // a trophy taken over the body: a deep bell and a bright ring together
  trophy: [0.9, 0, 220, 0, 0.12, 0.7, 0, 1.2, 0, 0, 440, 0.1, 0, 0, 2, 0, 0.08, 0.6, 0.1],
  // a barrel rolling on planks: a low hollow rumble each turn
  // boot soles sliding on wet planks
  scrape: [0.25, 0.4, 300, 0.02, 0.06, 0.08, 4, 0.8, -4, 0, 0, 0, 0, 9, 0, 0, 0, 0.5, 0.03],
  barrelRoll: [0.35, 0.3, 70, 0.01, 0.05, 0.1, 4, 1.5, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0.5, 0.04],
  // a barrel fetching up against a wall, landing off a deck, or into a man
  mortar: [1.4, 0.05, 55, 0.01, 0.12, 0.6, 4, 2.4, -0.5, 0, 0, 0, 0, 3, 0, 0.3, 0.06, 0.5, 0.15], // a deep thump, the shell gone up
  whistle: [0.35, 0, 1400, 0.3, 0.4, 0.1, 0, 0, -6, 0, 0, 0, 0, 0, 0, 0, 0, 0.8], // a shell coming down
  shipBell: [0.8, 0, 880, 0, 0.05, 1.2, 1, 1.2, 0, 0, 440, 0.02, 0, 0, 3, 0, 0.1, 0.6, 0.3], // the ship's bell: weigh anchor
  bellHum: [0.25, 0, 440, 0.01, 0.1, 0.5, 1, 1, 0, 0, 0, 0, 0, 0, 6, 0, 0.05, 0.4, 0.2], // the bell still humming from its last ring: a low note, no clang
  horn: [0.9, 0, 98, 0.12, 0.5, 0.5, 2, 1.2, 0, 0, 0, 0, 0, 0.2, 4, 0, 0.08, 0.7, 0.2, 0.2], // a low brass call: the admiral draws
  chestShut: [0.8, 0, 110, 0, 0.02, 0.12, 0, 1.2, -1, 0, 0, 0, 0, 0.6, 0, 0, 0, 0.4, 0.02, 0, -800], // the barred heirloom chest knocked: dull wood on an iron band, nothing gives
  chestHit: [1.0, 0.05, 340, 0, 0.02, 0.22, 1, 1.7, 0, 0, 0, 0, 0, 0.8, 35, 0.1, 0, 0.5, 0.05], // iron on a brass lock
  chestOpen: [1.3, 0.1, 85, 0, 0.12, 0.45, 4, 2.2, -1, 0, 0, 0, 0, 4, 0, 0.25, 0, 0.5, 0.1], // the lid and the plank behind it give
  coin: [0.45, 0, 1500, 0, 0.02, 0.16, 1, 1.4, 0, 0, 420, 0.04, 0, 0, 0, 0, 0, 0.6, 0.05],
  barrelThud: [0.8, 0.1, 85, 0, 0.04, 0.2, 4, 2.2, -2, 0, 0, 0, 0, 6, 0, 0.15, 0, 0.5, 0.06],
  uiMove: [0.3, 0, 520, 0, 0.01, 0.04, 1, 1, 0, 0, 0, 0, 0, 0.5, 0, 0, 0, 0.4, 0.01],
  // going aboard: boots and a rope's slap on wood
  board: [0.9, 0.1, 90, 0, 0.04, 0.22, 4, 2, -3, 0, 0, 0, 0, 6, 0, 0.1, 0, 0.5, 0.06],
  groan: [0.9, 0.05, 55, 0.2, 0.6, 0.8, 1, 1.5, -0.4, 0, 0, 0, 0, 1.5, 3, 0.1, 0.1, 0.6, 0.3, 0.7],
  breach: [1.4, 0.1, 70, 0, 0.1, 0.9, 4, 2.2, -1, 0, 0, 0, 0, 14, 0, 0.2, 0.05, 0.5, 0.12, 0.5],
  // the water climbing: a low gurgle, quiet so it sits under the fight
  flood: [0.25, 0.3, 110, 0.04, 0.08, 0.2, 0, 1, 6, 0, 0, 0, 0, 2, 4, 0, 0, 0.6, 0.1, 0.6],
  // a stroke in deep water
  swim: [0.35, 0.2, 240, 0.01, 0.03, 0.12, 4, 1, -8, 0, 0, 0, 0, 7, 0, 0, 0, 0.5, 0.05],
  // out of air: a muffled choke and a burst of bubbles
  gasp: [0.6, 0.05, 160, 0, 0.05, 0.18, 2, 2, -10, 0, 0, 0, 0, 3, 0, 0.3, 0, 0.5, 0.06],
  yardCut: [0.8, 0.05, 260, 0, 0.03, 0.45, 2, 1.6, -3, 0, 0, 0, 0, 2.5, 0, 0, 0, 0.5, 0.25, 0.4],
  // a spar and its sail across the deck: deeper and longer than a crate, with a splintering tail
  yardLand: [1.9, 0.1, 48, 0, 0.12, 0.75, 4, 2.8, -1.5, 0, 0, 0, 0, 11, 0, 0.35, 0.06, 0.45, 0.14],
  cargoLand: [1.6, 0.1, 70, 0, 0.08, 0.5, 4, 2.6, -2, 0, 0, 0, 0, 9, 0, 0.3, 0, 0.5, 0.1],
  overboard: [0.5, 0.1, 500, 0.02, 0.05, 0.3, 0, 1, -18, 0, 0, 0, 0, 2],
  seaSplash: [1.2, 0.1, 300, 0, 0.1, 0.6, 4, 1, -2, 0, 0, 0, 0, 20, 0, 0, 0, 0.4, 0.15],
  toll: [1.3, 0, 330, 0.01, 0.4, 1.2, 1, 1.2, 0, 0, 0, 0, 0.2, 0, 7, 0, 0.15, 0.5, 0.2, 0.25],
  appear: [0.6, 0, 700, 0.06, 0.08, 0.3, 0, 0.5, -20, 0, 0, 0, 0, 2, 9, 0, 0.1, 0.4],
  gust: [0.8, 0.1, 200, 0.1, 0.2, 0.5, 4, 0.4, 3, 0, 0, 0, 0, 30, 0, 0, 0, 0.6, 0.2],
  reflect: [1.2, 0, 1600, 0, 0.02, 0.4, 1, 1.6, 0, 0, 500, 0.02, 0, 0, 40, 0, 0, 0.5, 0.05],
  shieldRip: [1.4, 0.05, 260, 0, 0.05, 0.35, 1, 2, -6, 0, 0, 0, 0, 1, 30, 0.2, 0, 0.5, 0.05],
  cannon: [2, 0.05, 40, 0, 0.1, 0.9, 4, 3.4, -0.4, 0, 0, 0, 0, 14, 0, 0.5, 0, 0.45, 0.2],
  brace: [0.7, 0.1, 160, 0, 0.12, 0.2, 4, 1, -2, 0, 0, 0, 0, 10, 0, 0, 0, 0.5, 0.05],
  restart: [0.5, 0, 300, 0.02, 0.1, 0.2, 0, 1, 8],
  fogBell: [0.5, 0, 196, 0.08, 0.3, 1.6, 0, 1.2, 0, 0, 98, 0.25, 0, 0, 2, 0, 0.25, 0.4, 0.3], // a monastery bell far off in the fog: low, a soft swell instead of a strike, a long echo
  thunderFar: [0.7, 0.1, 50, 0.12, 0.5, 1.6, 4, 1, -0.5, 0, 0, 0, 0, 2.5, 0, 0, 0.15, 0.5, 0.4], // thunder far off in the Strait: a soft-edged low rumble, rolling on
  vault: [0.8, 0.05, 140, 0, 0.03, 0.22, 4, 1.6, 6, 0, 0, 0, 0, 3, 0, 0.1, 0, 0.5, 0.04], // a staff struck into the planks and a body sprung off it: a thud with a rising rush
  incense: [0.35, 0.2, 900, 0.03, 0.05, 0.35, 4, 0.3, -2, 0, 0, 0, 0, 6, 0, 0, 0.05, 0.4, 0.15], // a puff of incense in a man's face: a soft breathy hiss
  greatToll: [1.2, 0, 110, 0, 0.5, 2.2, 1, 1.1, 0, 0, 55, 0.3, 0, 0, 4, 0, 0.2, 0.6, 0.4, 0.15], // the flagship's great bell: struck hard, deep, ringing long
  bellCrash: [1.5, 0.05, 70, 0, 0.15, 1.2, 4, 2.4, -2, 0, -30, 0.08, 0, 3, 0, 0.3, 0.1, 0.5, 0.3], // the great bell down through the belfry onto the planks
  bellCreak: [0.55, 0.1, 70, 0.3, 0.4, 0.15, 1, 2.2, 1.2, 0, 0, 0, 0, 0.6, 18, 0, 0, 0.6, 0.1, 0.4], // the great bell drawn back: wood and rope creaking, rising (the tell)
  markTaken: [1.3, 0, 220, 0, 0.12, 0.9, 1, 1.4, 0, 0, 330, 0.06, 0.1, 0, 5, 0, 0.12, 0.6, 0.2, 0.1], // a captain's deathblow mark taken: a struck bronze sting rising a fifth, then ringing (his alone)
  arcCrackle: [0.9, 0.3, 900, 0, 0.12, 0.35, 4, 0.2, 0, 0, 0, 0, 0.02, 4, 60, 0.4, 0, 0.6, 0.05], // the lightning run along the planks: a hard crackle, sputtering
  gunTrundle: [0.8, 0.2, 60, 0.02, 0.25, 0.25, 4, 1.4, 0, 0, 0, 0, 0.06, 2, 0, 0, 0, 0.7, 0.1], // a deck gun hauled round on its trucks: wooden wheels grinding
  guardUp: [0.7, 0, 1400, 0, 0.03, 0.4, 1, 1.6, 0, 0, 200, 0.03, 0, 0, 30, 0, 0.05, 0.6, 0.1], // steel brought up into a guard: a clear ring, no rush of air
  farStrike: [0.6, 0.15, 60, 0.02, 0.3, 1.0, 4, 0.8, -1, 0, 0, 0, 0, 3, 0, 0.2, 0.15, 0.5, 0.3], // the storm's lightning at a masthead: a darker, rolling crack, not the rod's
  layHigh: [0.9, 0, 660, 0, 0.12, 0.25, 2, 1, 0, 0, 330, 0.06, 0, 0, 0, 0, 0, 0.7, 0.05, 0.2], // the battery laid high: the danger tell a fifth up
  taken: [0.8, 0, 784, 0, 0.15, 0.9, 1, 1.4, 0, 0, 392, 0.1, 0, 0, 3, 0, 0.12, 0.6, 0.25], // his own blows carried home: a bell a fifth above the harbour's, bright
  logEntry: [1, 0, 330, 0.01, 0.2, 1, 0, 1.3, 0, 0, 165, 0.12, 0, 0, 2, 0, 0.1, 0.6, 0.25], // a deed written into the ship's log: a low bell under a rising fifth, louder than the harbour's (the voyage's last beat)
  homecoming: [0.6, 0, 392, 0, 0.35, 0.8, 0, 1.4, 0, 0, 196, 0.12, 0.18, 0, 2, 0, 0.08, 0.6, 0.25], // back aboard his own ship after a won voyage: a two-note bell, warmer than the restart after a death
} as const satisfies Record<string, readonly number[]>;

export type SfxName = keyof typeof SFX;

// The sound each sim event plays (the presenter picks variants, e.g. hit vs hurt). Exhaustive by type.
import type { SimEvent } from "../sim/types.ts";
export const EVENT_SOUND: Record<SimEvent["t"], SfxName> = {
  jump: "jump", land: "land", step: "step", swing: "windup", strike: "swing", telegraph: "telegraph", hit: "hit", block: "block",
  parry: "parry", parryPress: "parryPress", guardbreak: "guardbreak", stagger: "stagger", finisher: "finisher", death: "deathPlayer",
  shot: "shot", bulletHit: "bulletHit", reloadStart: "reloadStart", reloaded: "reloaded", hookThrow: "hookThrow", hookAttach: "hookAttach",
  dodge: "dodge", bodyFall: "bodyFall", explosion: "explosion", splash: "splash", throw: "throw", fizzle: "fizzle", ropeCut: "ropeCut", cargoLand: "cargoLand", climbStep: "climbStep", breach: "breach", groan: "groan", uiMove: "uiMove", trip: "trip", flash: "telegraph", burn: "burn", bleed: "bleed", barrelRoll: "barrelRoll", scrape: "scrape", flicker: "flicker", lightning: "lightning", barrelThud: "barrelThud", chestHit: "chestHit", chestShut: "chestShut", chestOpen: "chestOpen", splinters: "chestOpen", mortar: "mortar", horn: "horn", whistle: "whistle", shipBell: "shipBell", bellHum: "bellHum", coin: "coin", read: "read", trophy: "trophy", talisman: "talisman", recharge: "recharge", board: "board", flood: "flood", swim: "swim", gasp: "gasp", yardCut: "yardCut", yardLand: "yardLand", overboard: "overboard", seaSplash: "seaSplash", toll: "toll", appear: "appear", gust: "gust", reflect: "reflect", shieldRip: "shieldRip", cannon: "cannon", brace: "brace", gunTurn: "gunTrundle", restart: "restart", vault: "vault", incense: "incense", arc: "arcCrackle", gunLay: "telegraphDanger", guardUp: "guardUp", farStrike: "farStrike", bellSwing: "bellCreak", greatToll: "greatToll", bellCrash: "bellCrash", mark: "markTaken",
};
