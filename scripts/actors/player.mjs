// The boarder. Poses use the pixelfx pose vocabulary (scripts/actors/rig.mjs header): px from the feet, y negative up,
// near hand (fx, fy) holds the cutlass, far hand (bx, by) the flintlock and the hook. Every key is [frames at 60 Hz, pose].
import { PLAYER_ATTACKS as PA } from "../../src/data/attacks.ts";
import { PISTOL, HOOK, PARRY } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#6cc4c4", "#3a8aa2", "#2c5a7c", "#24395e"],
    shirt: ["#eef0f4", "#f9dcb4", "#aab2c4", "#6e7290"],
    pants: ["#ba864a", "#8c5c34", "#5e3a24", "#3a2218"],
    boots: ["#8c5c34", "#5e3a24", "#3a2218", "#140f1c"],
    hair: ["#8c5c34", "#5e3a24", "#3a2218", "#3a2218"],
    hat: ["#d23c3c", "#d23c3c", "#8e2434", "#4a1426"], // danger orange stays reserved for threats
    sash: ["#d23c3c", "#8e2434", "#8e2434", "#4a1426"],
    gold: ["#fff6c0", "#f8d24a", "#c89428", "#6c4c14"],
  },
  parts: { hat: "bandana", tails: 0.6, sash: true, cuffs: "gold", bootsHigh: true },
};

const W = { weapon: "cutlass" };
const READY = { crouch: 3, fx: 11, fy: -21, bx: 9, by: -21, ffx: 7, fbx: -7 };
const GUARD = { ...READY, ...W, fx: 12, fy: -21, sa: -0.85, bx: 6, by: -19 };
const split = (total, parts) => { const out = []; let left = total; parts.forEach((p, i) => { const n = i === parts.length - 1 ? left : Math.max(1, Math.round(total * p)); out.push(n); left -= n; }); return out; };

const run = (() => {
  const legs = [
    { crouch: 3, ffx: 10, ffy: -4, fbx: -9, fby: -8 },
    { crouch: 5, ffx: 4, ffy: -4, fbx: -11, fby: -10 },
    { crouch: 3, ffx: -2, ffy: -4, fbx: 1, fby: -13 },
    { crouch: 1, ffx: -8, ffy: -7, fbx: 8, fby: -10 },
    { crouch: 3, fbx: 10, fby: -4, ffx: -9, ffy: -8 },
    { crouch: 5, fbx: 4, fby: -4, ffx: -11, ffy: -10 },
    { crouch: 3, fbx: -2, fby: -4, ffx: 1, ffy: -13 },
    { crouch: 1, fbx: -8, fby: -7, ffx: 8, ffy: -10 },
  ];
  return legs.map((l, i) => [5, { ...GUARD, ...l, lean: 5, fx: i < 4 ? 13 : 7, fy: -22, sa: -0.45, bx: i < 4 ? -3 : 11, by: -22 }]);
})();

const light = (d, wind, strike, follow) => {
  const [f1, f2] = split(d.recovery, [0.7, 0.3]);
  return [[d.startup, wind], [d.active, strike], [f1, follow], [f2, { ...GUARD, crouch: 4 }]];
};

const L1_WIND = { ...GUARD, crouch: 3, lean: -3, fx: -6, fy: -33, sa: -2.6, bx: 9, by: -25, armsFront: true, ffx: 9, fbx: -7 };
const L1_CUT = { ...GUARD, crouch: 4, lean: 5, fx: 20, fy: -25, sa: 0.3, bx: -8, by: -24, ffx: 12, fbx: -10, toeB: true };
const L1_FOL = { ...L1_CUT, crouch: 5, fx: 16, fy: -16, sa: 1.05 };
const L2_WIND = { ...GUARD, crouch: 5, lean: 3, fx: 15, fy: -13, sa: 1.0, bx: -6, by: -22, ffx: 11, fbx: -9 };
const L2_CUT = { ...GUARD, crouch: 2, lean: 1, fx: 12, fy: -38, sa: -1.75, bx: -8, by: -26, ffx: 11, fbx: -9 };
const L2_FOL = { ...L2_CUT, crouch: 2, lean: -1, fx: 2, fy: -40, sa: -2.45 };
const L3_WIND = { ...GUARD, crouch: 4, lean: -4, fx: -10, fy: -25, sa: 3.0, bx: 10, by: -27, armsFront: true, ffx: 8, fbx: -8, turn: 1.1 };
const L3_CUT = { ...GUARD, crouch: 6, lean: 7, fx: 23, fy: -25, sa: 0.05, bx: -10, by: -26, ffx: 14, fbx: -12, toeB: true };
const L3_FOL = { ...L3_CUT, crouch: 6, fx: 18, fy: -22, sa: 0.75 };

// blade-chain techniques: the lunge drives the point out level from a drawn-back guard; the sweep drops low and cuts
// at the shins; the pommel punches the hilt forward with the blade held up out of the way
const LU_WIND = { ...GUARD, crouch: 5, lean: -3, fx: 1, fy: -24, sa: 0.0, bx: -8, by: -27, ffx: 9, fbx: -8 };
const LU_HIT = { ...GUARD, crouch: 9, lean: 9, fx: 27, fy: -25, sa: 0.0, bx: -12, by: -28, ffx: 19, fbx: -14, toeB: true };
const LU_FOL = { ...LU_HIT, crouch: 8, lean: 6, fx: 21, fy: -24, sa: 0.15 };
const SW_WIND = { ...GUARD, crouch: 10, lean: -2, fx: -8, fy: -15, sa: 2.9, bx: 9, by: -20, armsFront: true, ffx: 10, fbx: -10 };
const SW_HIT = { ...GUARD, crouch: 14, lean: 6, fx: 22, fy: -8, sa: 0.12, bx: -10, by: -18, ffx: 15, fbx: -13, toeB: true };
const SW_FOL = { ...SW_HIT, crouch: 13, fx: 17, fy: -6, sa: 0.6 };
const PO_WIND = { ...GUARD, crouch: 3, lean: -2, fx: 5, fy: -27, sa: -1.95, bx: 6, by: -22, ffx: 8, fbx: -8 };
const PO_HIT = { ...GUARD, crouch: 4, lean: 7, fx: 18, fy: -28, sa: -2.05, bx: 5, by: -22, ffx: 12, fbx: -9, toeB: true };
const PO_FOL = { ...PO_HIT, crouch: 4, lean: 3, fx: 13, fy: -27 };
// the chop: the blade raised high over the shoulder, then down in a wide arc with the weight behind it
const CH_WIND = { ...GUARD, crouch: 2, lean: -5, fx: -4, fy: -45, sa: -2.4, bx: 8, by: -26, ffx: 9, fbx: -8, toeF: true };
const CH_HIT = { ...GUARD, crouch: 6, lean: 5, fx: 20, fy: -20, sa: 0.55, bx: -9, by: -25, ffx: 13, fbx: -11, toeB: true };
const CH_FOL = { ...CH_HIT, crouch: 7, fx: 18, fy: -14, sa: 0.9 };
// G6 techniques (D081): the rising cut from low to high; the double thrust quick and level; the spin cut turned all the
// way round; the boot kick with the front foot up; the hilt to the face; the corkscrew a lunge with a twist
const RC_WIND = { ...GUARD, crouch: 7, lean: 2, fx: 14, fy: -10, sa: 1.2, bx: -6, by: -20, ffx: 11, fbx: -9 };
const RC_HIT = { ...GUARD, crouch: 1, lean: -2, fx: 10, fy: -42, sa: -1.9, bx: -8, by: -27, ffx: 11, fbx: -9, toeF: true };
const RC_FOL = { ...RC_HIT, fy: -44, sa: -2.5 };
const DT_WIND = { ...GUARD, crouch: 5, lean: -2, fx: 3, fy: -24, sa: 0, bx: -8, by: -27, ffx: 9, fbx: -8 };
const DT_HIT = { ...GUARD, crouch: 7, lean: 6, fx: 24, fy: -25, sa: 0, bx: -10, by: -27, ffx: 15, fbx: -12 };
const DT_FOL = { ...DT_HIT, fx: 20 };
const SC_WIND = { ...L3_WIND, turn: 1.4 };
const SC_HIT = { ...L3_CUT, turn: 0.5, crouch: 7 };
const SC_FOL = { ...SC_HIT, turn: 0, sa: 0.7 };
const BK_WIND = { ...GUARD, crouch: 4, lean: -4, ffx: 2, ffy: -8, fbx: -8 };
const BK_HIT = { ...GUARD, crouch: 2, lean: -6, fx: 6, fy: -24, sa: -0.8, ffx: 20, ffy: -16, fbx: -9, toeF: true };
const BK_FOL = { ...BK_HIT, ffx: 14, ffy: -10 };
const HS_HIT = { ...PO_HIT, fy: -31, lean: 8, fx: 16 };
const CS_WIND = { ...LU_WIND, crouch: 7, turn: 0.6 };
const CS_HIT = { ...LU_HIT, fx: 30, turn: 0.2 };

// trophy techniques, each the hero's own take on the blow it was read from: a duellist's coiled thrust, a flail's
// mill of steel, the bell's toll struck into the deck, a witch's breath from the open hand, a guard's two-hand cleave
const TT_WIND = { ...GUARD, crouch: 7, lean: -6, fx: -4, fy: -24, sa: 0.0, bx: -10, by: -30, ffx: 7, fbx: -9 };
const TW_A = { ...GUARD, crouch: 5, lean: 4, fx: 22, fy: -24, sa: 0.1, bx: -9, by: -26, ffx: 10, fbx: -9 };
const TW_B = { ...GUARD, crouch: 6, lean: -2, fx: -16, fy: -26, sa: 3.1, bx: 9, by: -26, armsFront: true, turn: 1.1, ffx: 9, fbx: -10 };
const TO_UP = { ...GUARD, two: true, crouch: 1, lean: -4, fx: 2, fy: -46, sa: -1.55, ffx: 8, fbx: -8, toeF: true, toeB: true };
const TO_DOWN = { ...GUARD, two: true, crouch: 13, lean: 8, fx: 13, fy: -4, sa: 1.45, ffx: 10, fbx: -10 };
const TG_DRAW = { ...GUARD, crouch: 4, lean: -3, fx: -2, fy: -20, sa: 2.3, bx: -6, by: -30, ffx: 8, fbx: -9 };
const TG_PUSH = { ...GUARD, crouch: 5, lean: 6, fx: -1, fy: -19, sa: 2.3, bx: 19, by: -30, ffx: 12, fbx: -10, toeB: true };
const TC_UP = { ...GUARD, two: true, crouch: 3, lean: -6, fx: -6, fy: -44, sa: -2.9, ffx: 10, fbx: -9 };
const TC_CUT = { ...GUARD, two: true, crouch: 10, lean: 9, fx: 21, fy: -14, sa: 0.95, ffx: 15, fbx: -13, toeB: true };

const H_PREP = { ...GUARD, two: true, crouch: 5, lean: 1, fx: 4, fy: -30, sa: -1.9, ffx: 9, fbx: -8 };
const H_UP = { ...GUARD, two: true, crouch: 2, lean: -4, fx: -2, fy: -44, sa: -2.65, ffx: 10, fbx: -8, toeF: true };
const H_CUT = { ...GUARD, two: true, crouch: 8, lean: 7, fx: 19, fy: -17, sa: 0.85, ffx: 13, fbx: -12, toeB: true };
const H_FOL = { ...H_CUT, crouch: 9, fx: 18, fy: -12, sa: 1.05 };

const DEFLECT = { ...GUARD, crouch: 4, lean: 1, fx: 13, fy: -30, sa: -1.55, bx: 11, by: -25, ffx: 9, fbx: -8 };
const PARRIED = { ...GUARD, crouch: 3, lean: -3, fx: 15, fy: -35, sa: -1.2, bx: -6, by: -27, ffx: 9, fbx: -9 };
const BLOCK = { ...GUARD, crouch: 5, lean: -1, fx: 12, fy: -29, sa: -1.62, bx: 10, by: -24, ffx: 8, fbx: -9 };
const BLOCK_HIT = { ...BLOCK, crouch: 6, lean: -5, fx: 9, fy: -28, sa: -1.85, fbx: -11 };

const AIM = { ...GUARD, crouch: 3, lean: 2, fx: -1, fy: -18, sa: 2.35, bx: 18, by: -28, offWeapon: "flintlock", sb: 0, ffx: 10, fbx: -9 };
const DRAW = { ...AIM, crouch: 4, lean: 0, bx: 6, by: -21, sb: 0.9 };
const KICK = { ...AIM, lean: -2, bx: 15, by: -33, sb: -0.5 };
const RELOAD_A = { ...GUARD, crouch: 3, fx: 1, fy: -17, sa: 2.2, bx: 11, by: -23, offWeapon: "flintlock", sb: -1.35 };
const RELOAD_B = { ...RELOAD_A, crouch: 4, bx: 10, by: -28, sb: -1.5, lean: 1 };

const HOOK_BACK = { ...GUARD, crouch: 4, lean: -2, bx: -10, by: -31, ffx: 9, fbx: -8 };
const HOOK_THROW = { ...GUARD, crouch: 3, lean: 4, bx: 18, by: -36, ffx: 10, fbx: -9 };
// on the ratlines, facing the mast: hand over hand, the cutlass hand hooked over a ratline with the blade laid back
const CLIMB_A = { ...GUARD, crouch: 3, lean: 2, fx: 10, fy: -29, sa: 2.3, bx: 8, by: -41, ffx: 6, ffy: -9, fbx: -2, fby: 0 };
const CLIMB_B = { ...GUARD, crouch: 3, lean: 2, fx: 9, fy: -38, sa: 2.1, bx: 8, by: -32, ffx: 3, ffy: 0, fbx: 2, fby: -9 };
const HOOK_ZIP = { ...GUARD, y: -2, crouch: 0, lean: 2, bx: 9, by: -44, fx: 13, fy: -27, sa: -0.6, ffx: 6, ffy: -11, fbx: -4, fby: -7 };

const FIN_WIND = { ...GUARD, crouch: 5, lean: -4, fx: -4, fy: -26, sa: 0.05, bx: 12, by: -26, armsFront: true, ffx: 9, fbx: -9 };
const FIN_STAB = { ...GUARD, crouch: 8, lean: 8, fx: 24, fy: -26, sa: 0.0, bx: 14, by: -27, ffx: 15, fbx: -13, toeB: true };
const FIN_PULL = { ...FIN_STAB, crouch: 6, lean: 2, fx: 14, fy: -24, sa: 0.5, bx: -6, by: -24 };

// the falling cut: the blade over the head two-handed, then driven down into the planks; the dirk thrown off the off
// hand; the disarm hooks with the guard and twists up; the ram a lowered shoulder; the deck slash low along the planks
const FC_WIND = { ...H_UP };
const FC_HIT = { ...TO_DOWN, weapon: "cutlass" };
const FC_FOL = { ...FC_HIT, crouch: 11, lean: 5 };
const DK_WIND = { ...GUARD, lean: -3, bx: -12, by: -33 };
const DK_HIT = { ...GUARD, lean: 5, bx: 15, by: -30, ffx: 10, fbx: -9 };
const DK_FOL = { ...DK_HIT, bx: 11, by: -27 };
const DI_WIND = { ...GUARD, fx: 8, fy: -30, sa: -1.4 };
const DI_HIT = { ...GUARD, lean: 5, fx: 20, fy: -26, sa: -0.2, ffx: 12, fbx: -9 };
const DI_FOL = { ...DI_HIT, fx: 14, fy: -36, sa: -1.7 };
const RA_WIND = { ...GUARD, crouch: 7, lean: -2, ffx: 6, fbx: -9 };
const RA_HIT = { ...GUARD, crouch: 6, lean: 11, fx: 5, fy: -22, sa: 1.0, bx: 4, by: -28, ffx: 15, fbx: -13, toeB: true };
const RA_FOL = { ...RA_HIT, lean: 7, ffx: 11 };
const DS_HIT = { ...SW_HIT, crouch: 15, fy: -4, sa: 0.2, fx: 24 };

// G6 trophies (D083): the axe a heavy two-handed chop; the halberd low and wide; the ghost step a crouch into nothing
// and a thrust; the harpoon thrown off the shoulder; the volley the pistol raised and fired
const AX_UP = { ...H_UP, crouch: 3, sa: -2.9 };
const AX_CUT = { ...H_CUT, crouch: 10, fy: -12, sa: 1.1 };
const HB_HIT = { ...SW_HIT, crouch: 13, fx: 24, sa: 0.05, turn: 0.4 };
const HP_WIND = { ...GUARD, lean: -5, bx: -14, by: -36 };
const HP_HIT = { ...GUARD, lean: 7, bx: 18, by: -32, ffx: 12, fbx: -10, toeB: true };
export const anims = {
  idle: [[14, GUARD], [14, { ...GUARD, crouch: 4, fy: -20, sa: -0.8 }], [14, { ...GUARD, crouch: 5, fy: -20, sa: -0.78 }], [14, { ...GUARD, crouch: 4, fy: -21, sa: -0.82 }]],
  run,
  jump: [[4, { ...GUARD, y: -2, crouch: 0, lean: -1, fx: 12, fy: -27, sa: -1.2, bx: -6, by: -27, ffx: 6, ffy: -11, fbx: -5, fby: -6 }], [4, { ...GUARD, y: -2, crouch: 0, lean: 0, fx: 13, fy: -28, sa: -1.1, bx: -7, by: -29, ffx: 5, ffy: -12, fbx: -4, fby: -8 }]],
  fall: [[5, { ...GUARD, y: -2, crouch: 0, lean: -2, fx: 14, fy: -30, sa: -0.9, bx: -8, by: -31, ffx: 5, ffy: -3, fbx: -5, fby: -6 }], [5, { ...GUARD, y: -2, crouch: 0, lean: -2, fx: 14, fy: -31, sa: -0.85, bx: -9, by: -32, ffx: 6, ffy: -2, fbx: -5, fby: -5 }]],
  land: [[4, { ...GUARD, crouch: 8, lean: 4, fx: 14, fy: -15, sa: -0.25, bx: -2, by: -15, ffx: 9, fbx: -9 }], [4, { ...GUARD, crouch: 5, lean: 2 }]],
  light1: light(PA.light1, L1_WIND, L1_CUT, L1_FOL),
  light2: light(PA.light2, L2_WIND, L2_CUT, L2_FOL),
  light3: light(PA.light3, L3_WIND, L3_CUT, L3_FOL),
  lunge: light(PA.lunge, LU_WIND, LU_HIT, LU_FOL),
  sweep: light(PA.sweep, SW_WIND, SW_HIT, SW_FOL),
  pommel: light(PA.pommel, PO_WIND, PO_HIT, PO_FOL),
  chop: light(PA.chop, CH_WIND, CH_HIT, CH_FOL),
  risecut: light(PA.risecut, RC_WIND, RC_HIT, RC_FOL),
  dthrust: light(PA.dthrust, DT_WIND, DT_HIT, DT_FOL),
  spincut: light(PA.spincut, SC_WIND, SC_HIT, SC_FOL),
  bootkick: light(PA.bootkick, BK_WIND, BK_HIT, BK_FOL),
  hiltstrike: light(PA.hiltstrike, PO_WIND, HS_HIT, PO_FOL),
  corkscrew: light(PA.corkscrew, CS_WIND, CS_HIT, LU_FOL),
  fallcut: light(PA.fallcut, FC_WIND, FC_HIT, FC_FOL),
  dirk: light(PA.dirk, DK_WIND, DK_HIT, DK_FOL),
  disarm: light(PA.disarm, DI_WIND, DI_HIT, DI_FOL),
  ram: light(PA.ram, RA_WIND, RA_HIT, RA_FOL),
  whirlspin: [[PA.whirlspin.startup, L3_WIND], ...Array.from({ length: PA.whirlspin.active / 5 }, (_, i) => [5, i % 2 ? TW_B : TW_A]), [PA.whirlspin.recovery, { ...GUARD, crouch: 6, lean: 2 }]],
  deckslash: light(PA.deckslash, SW_WIND, DS_HIT, SW_FOL),
  t_thrust: [[PA.t_thrust.startup, TT_WIND], [PA.t_thrust.active, { ...LU_HIT, fx: 30 }], [PA.t_thrust.recovery - 6, LU_FOL], [6, { ...GUARD, crouch: 5 }]],
  t_whirl: [[PA.t_whirl.startup, L3_WIND], ...Array.from({ length: PA.t_whirl.active / 5 }, (_, i) => [5, i % 2 ? TW_B : TW_A]), [PA.t_whirl.recovery, { ...GUARD, crouch: 6, lean: 2 }]],
  t_toll: [[6, { ...TO_UP, crouch: 3, fy: -40 }], [PA.t_toll.startup - 6, TO_UP], [PA.t_toll.active + 8, TO_DOWN], [PA.t_toll.recovery - 8, { ...TO_DOWN, crouch: 10, lean: 4 }]],
  t_axe: [[6, H_PREP], [PA.t_axe.startup - 6, AX_UP], [PA.t_axe.active, AX_CUT], [PA.t_axe.recovery - 6, { ...AX_CUT, crouch: 11, fy: -9 }], [6, { ...GUARD, crouch: 5 }]],
  t_halberd: [[PA.t_halberd.startup, SW_WIND], [PA.t_halberd.active, HB_HIT], [PA.t_halberd.recovery, SW_FOL]],
  t_ghost: [[PA.t_ghost.startup, { ...TT_WIND, crouch: 12 }], [PA.t_ghost.active, { ...LU_HIT, fx: 30 }], [PA.t_ghost.recovery, LU_FOL]],
  // «Кадило»: the censer swung round on its chain, before him and behind by turns
  t_censer: [[PA.t_censer.startup, { ...L3_WIND, weapon: "censer" }], ...Array.from({ length: PA.t_censer.active / 5 }, (_, i) => [5, { ...(i % 2 ? TW_B : TW_A), weapon: "censer" }]), [PA.t_censer.recovery, { ...GUARD, crouch: 6, lean: 2, weapon: "censer" }]],
  // «Прыжок с посохом»: the staff planted low ahead, up over it tucked, the blade down at the man's back on landing
  t_vault: [[PA.t_vault.leap.at, { ...SW_WIND, weapon: "staff", two: true, crouch: 12, lean: 7, fx: 16, fy: -8, sa: 1.25 }], [PA.t_vault.startup - PA.t_vault.leap.at - 5, { ...TO_UP, weapon: "staff", y: -3, crouch: 0, lean: 3, fx: 6, fy: -10, sa: 1.5, ffy: -9, fby: -10 }], [5, { ...TT_WIND, crouch: 9 }], [PA.t_vault.active, HB_HIT], [PA.t_vault.recovery, SW_FOL]],
  // «Стальная стойка»: the blade level across before his chest, both hands on it, still
  t_stance: [[PA.t_stance.startup, { ...GUARD, two: true, crouch: 6, fx: 12, fy: -28, sa: -0.3 }], [PA.t_stance.active, { ...GUARD, two: true, crouch: 8, lean: -1, fx: 14, fy: -29, sa: -0.05, bx: 2, by: -28, ffx: 12, fbx: -11 }], [PA.t_stance.recovery, GUARD]],
  // «Громоотвод»: the blade thrown straight up to the storm, then swept down at the man it falls on
  t_rod: [[8, { ...TO_UP, crouch: 3, fy: -40 }], [PA.t_rod.startup - 8, TO_UP], [PA.t_rod.active + 6, { ...TO_DOWN, crouch: 9 }], [PA.t_rod.recovery - 6, GUARD]],
  t_harpoon: [[PA.t_harpoon.startup, HP_WIND], [PA.t_harpoon.active + 6, HP_HIT], [PA.t_harpoon.recovery - 6, { ...HP_HIT, bx: 12 }]],
  t_volley: [[4, DRAW], [PA.t_volley.startup - 4, AIM], [6, KICK], [PA.t_volley.recovery - 5, { ...AIM, by: -26, sb: 0.2 }]],
  t_chain: [[PA.t_chain.startup, { ...HP_WIND, by: -40 }], [PA.t_chain.active + 8, HP_HIT], [PA.t_chain.recovery - 8, { ...HP_HIT, bx: 12 }]],
  t_torch: [[PA.t_torch.startup, { ...SW_WIND, sa: 1.6 }], [PA.t_torch.active + 6, { ...SW_HIT, sa: 0.3 }], [PA.t_torch.recovery - 6, SW_FOL]],
  t_net: [[PA.t_net.startup, { ...HP_WIND, bx: -10, by: -42 }], [PA.t_net.active + 6, { ...HP_HIT, by: -36 }], [PA.t_net.recovery - 6, { ...HP_HIT, bx: 12, by: -30 }]],
  t_cannon: [[4, DRAW], [PA.t_cannon.startup - 4, { ...LU_WIND, bx: 6, by: -26, offWeapon: "flintlock" }], [PA.t_cannon.active, { ...LU_HIT, bx: 24, by: -27, offWeapon: "flintlock" }], [PA.t_cannon.recovery, { ...LU_FOL, bx: 18, by: -27, offWeapon: "flintlock" }]],
  t_vortex: [[PA.t_vortex.startup, { ...TG_DRAW, crouch: 7 }], [PA.t_vortex.active + 8, { ...TG_PUSH, lean: -4, bx: -12 }], [PA.t_vortex.recovery - 8, { ...TG_PUSH, lean: 0, bx: 6 }]],
  t_gust: [[PA.t_gust.startup, TG_DRAW], [PA.t_gust.active + 8, TG_PUSH], [PA.t_gust.recovery - 8, { ...TG_PUSH, lean: 2, bx: 14 }]],
  // the boatswain's squall: five short cuts, high and low by turns, each its own snap of the wrist
  t_bosun: [[PA.t_bosun.startup, { ...L1_WIND, fy: -30 }], ...Array.from({ length: PA.t_bosun.active / PA.t_bosun.rehit }, (_, i) => [PA.t_bosun.rehit, i % 2 ? { ...L2_CUT, crouch: 4 } : { ...L1_CUT, crouch: 5, fx: 22 }]), [PA.t_bosun.recovery, { ...L1_FOL, crouch: 5 }]],
  // the anchor brought down: swung up two-handed by its chain, slammed into the planks, a beat to pull it free
  t_anchor: [[8, { ...TO_UP, weapon: "anchor", crouch: 4, fy: -38, sa: -2.2 }], [PA.t_anchor.startup - 8, { ...TO_UP, weapon: "anchor" }], [PA.t_anchor.active + 6, { ...TO_DOWN, weapon: "anchor", crouch: 14 }], [PA.t_anchor.recovery - 6, { ...TO_DOWN, weapon: "anchor", crouch: 11, lean: 4 }]],
  t_cleave: [[6, H_PREP], [PA.t_cleave.startup - 6, TC_UP], [PA.t_cleave.active, TC_CUT], [PA.t_cleave.recovery - 6, { ...TC_CUT, crouch: 11, fx: 19, fy: -9, sa: 1.15 }], [6, { ...GUARD, crouch: 6 }]],
  heavy: [[4, H_PREP], [PA.heavy.startup - 4, H_UP], [PA.heavy.active, H_CUT], [PA.heavy.recovery - 6, H_FOL], [6, { ...GUARD, crouch: 5 }]],
  parry: [[5, DEFLECT], [PARRY.stanceFrames - 5, { ...DEFLECT, crouch: 3 }]],
  deflect: [[4, PARRIED], [8, { ...PARRIED, crouch: 4, lean: -1, fy: -33 }]],
  block: [[12, BLOCK]],
  blockhit: [[4, BLOCK_HIT], [6, { ...BLOCK_HIT, lean: -3 }]],
  guardbreak: [[8, { ...GUARD, crouch: 2, lean: -7, fx: -4, fy: -35, sa: -2.9, bx: -9, by: -33, ffx: 6, fbx: -11 }], [20, { ...GUARD, crouch: 6, lean: -4, fx: 0, fy: -22, sa: 2.4, bx: -8, by: -27, ffx: 8, fbx: -11 }], [26, { ...GUARD, crouch: 8, lean: 3, fx: 6, fy: -15, sa: 1.6, bx: 2, by: -18, ffx: 9, fbx: -10 }]],
  hurt: [[5, { ...GUARD, crouch: 4, lean: -6, fx: 4, fy: -24, sa: 2.5, bx: -7, by: -31, ffx: 7, fbx: -10, hx: -2 }], [17, { ...GUARD, crouch: 5, lean: -3, fx: 8, fy: -20, sa: 1.4, bx: -3, by: -24, ffx: 8, fbx: -9 }]],
  death: [[6, { ...GUARD, crouch: 3, lean: -7, fx: 2, fy: -27, sa: 2.7, bx: -8, by: -34, ffx: 6, fbx: -11, hx: -3 }], [10, { ...GUARD, crouch: 9, lean: -2, fx: 6, fy: -14, sa: 1.8, bx: -4, by: -18, ffx: 8, fbx: -9 }], [14, { ...GUARD, crouch: 14, lean: 6, fx: 12, fy: -6, sa: 1.0, bx: 4, by: -9, ffx: 9, fbx: -8, hy: 2 }], [30, { ...GUARD, crouch: 15, lean: 10, fx: 14, fy: -3, sa: 0.3, bx: 8, by: -5, ffx: 9, fbx: -8, hy: 3 }]],
  shoot: [[4, DRAW], [PISTOL.startup - 4, AIM], [4, KICK], [PISTOL.recovery - 4, { ...AIM, by: -26, sb: 0.2 }]],
  reload: Array.from({ length: 6 }, (_, i) => [PISTOL.reloadFrames / 6, i % 2 ? RELOAD_B : RELOAD_A]),
  hook: [[3, HOOK_BACK], [HOOK.startup - 3, HOOK_THROW], [HOOK.recovery, { ...HOOK_THROW, lean: 2, by: -32 }]],
  zip: [[6, HOOK_ZIP]],
  climb: [[7, CLIMB_A], [7, CLIMB_B]],
  finisher: [[PA.finisher.startup, FIN_WIND], [PA.finisher.active + 12, FIN_STAB], [PA.finisher.recovery - 12, FIN_PULL]],
};
