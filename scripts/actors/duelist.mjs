// The duellist: a Hanseatic officer with a rapier. Red coat, black tricorn with gold trim; three attacks, all readable
// by silhouette: the slash cocks the blade over the shoulder, the overhead rises tall on the toes, the thrust (unparryable)
// sinks low with the blade drawn straight back.
import { DUELIST_ATTACKS as DA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#d23c3c", "#8e2434", "#4a1426", "#4a1426"],
    shirt: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    pants: ["#6e7290", "#3e3e50", "#1c2440", "#140f1c"],
    boots: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    hair: ["#aab2c4", "#6e7290", "#3e3e50", "#3e3e50"],
    hat: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    belt: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    gold: ["#fff6c0", "#f8d24a", "#c89428", "#6c4c14"],
  },
  parts: { hat: "tricorn", hatTrim: "gold", tails: 0.85, belt: true, cuffs: "gold", beard: true, bootsHigh: true, bulk: 1.05 },
};

const W = { weapon: "rapier" };
const EN_GARDE = { crouch: 4, ...W, fx: 14, fy: -26, sa: -0.22, bx: -7, by: -33, ffx: 9, fbx: -8 };

// the slash cocks low and back over the shoulder, blade near horizontal behind him
const S_WIND = { ...EN_GARDE, crouch: 4, lean: -4, fx: -7, fy: -33, sa: -2.95, bx: 8, by: -27, armsFront: true, ffx: 8, fbx: -8 };
const S_HOLD = { ...S_WIND, crouch: 5, lean: -5, fy: -32, sa: -3.0 };
const S_CUT = { ...EN_GARDE, crouch: 5, lean: 5, fx: 21, fy: -24, sa: 0.3, bx: -9, by: -30, ffx: 13, fbx: -10, toeB: true };
const S_FOL = { ...S_CUT, fx: 16, fy: -15, sa: 0.95, crouch: 6 };

// the overhead goes tall: both hands above the hat, rapier straight up, up on the toes. Nothing like the slash.
const O_RISE = { ...EN_GARDE, two: true, crouch: -1, lean: -2, fx: 3, fy: -47, sa: -1.62, ffx: 6, fbx: -6, toeF: true };
const O_PEAK = { ...EN_GARDE, two: true, crouch: -2, lean: -3, fx: 2, fy: -49, sa: -1.5, ffx: 6, fbx: -6, toeF: true, toeB: true };
const O_CUT = { ...EN_GARDE, two: true, crouch: 8, lean: 7, fx: 18, fy: -14, sa: 1.0, ffx: 13, fbx: -12, toeB: true };
const O_FOL = { ...O_CUT, crouch: 9, fy: -10, sa: 1.15 };

const T_PULL = { ...EN_GARDE, crouch: 8, lean: -5, fx: -4, fy: -23, sa: 0.0, bx: 12, by: -27, armsFront: true, ffx: 12, fbx: -10 };
const T_LUNGE = { ...EN_GARDE, crouch: 8, lean: 8, fx: 27, fy: -22, sa: 0.0, bx: -12, by: -30, ffx: 17, fbx: -14, toeB: true };

export const anims = {
  idle: [[16, EN_GARDE], [16, { ...EN_GARDE, crouch: 5, fy: -25, sa: -0.18 }], [16, { ...EN_GARDE, crouch: 6, fy: -25 }], [16, { ...EN_GARDE, crouch: 5, sa: -0.26 }]],
  walk: [
    [7, { ...EN_GARDE, ffx: 12, fbx: -6 }], [7, { ...EN_GARDE, crouch: 5, ffx: 12, fbx: -3, fby: -6 }],
    [7, { ...EN_GARDE, ffx: 10, fbx: -9 }], [7, { ...EN_GARDE, crouch: 5, ffx: 6, ffy: -6, fbx: -9 }],
  ],
  slash: [[8, S_WIND], [DA.slash.startup - 8, S_HOLD], [DA.slash.active, S_CUT], [DA.slash.recovery - 5, S_FOL], [5, { ...EN_GARDE, crouch: 5 }]],
  overhead: [[8, O_RISE], [DA.overhead.startup - 8, O_PEAK], [DA.overhead.active, O_CUT], [DA.overhead.recovery - 6, O_FOL], [6, { ...EN_GARDE, crouch: 6 }]],
  thrust: [[DA.thrust.startup, T_PULL], [DA.thrust.active, T_LUNGE], [DA.thrust.recovery - 8, { ...T_LUNGE, crouch: 9, fx: 25 }], [8, { ...EN_GARDE, crouch: 6 }]],
  // the blades locked: shown through the freeze of a perfect parry, rapier angled up across the hero's raised cutlass
  clash: [[9, { ...EN_GARDE, crouch: 4, lean: 3, fx: 9, fy: -31, sa: -0.5, bx: -8, by: -31, ffx: 11, fbx: -9 }]],
  clashhigh: [[9, { ...EN_GARDE, two: true, crouch: 3, lean: 4, fx: 8, fy: -40, sa: -0.15, ffx: 12, fbx: -9, toeB: true }]],
  guard: [[10, { ...EN_GARDE, crouch: 5, lean: -1, fx: 13, fy: -33, sa: -1.3 }]],
  guardhit: [[8, { ...EN_GARDE, crouch: 6, lean: -4, fx: 10, fy: -32, sa: -1.5, fbx: -10 }]],
  parried: [[6, { ...EN_GARDE, crouch: 2, lean: -7, fx: -2, fy: -38, sa: -2.4, bx: -9, by: -30, ffx: 6, fbx: -11 }], [18, { ...EN_GARDE, crouch: 5, lean: -4, fx: 4, fy: -30, sa: -1.9, bx: -8, by: -28, fbx: -11 }]],
  hurt: [[5, { ...EN_GARDE, crouch: 4, lean: -6, fx: 6, fy: -20, sa: 1.1, bx: -7, by: -35, ffx: 7, fbx: -10, hx: -2 }], [9, { ...EN_GARDE, crouch: 5, lean: -3, fx: 10, fy: -22, sa: 0.5, ffx: 8, fbx: -9 }]],
  // a heavy blow folds him: bent over, sword arm flung wide, weight on the back foot
  hurtheavy: [[6, { ...EN_GARDE, crouch: 7, lean: 7, fx: -3, fy: -16, sa: 2.3, bx: -9, by: -22, ffx: 5, fbx: -12, hy: 2 }], [16, { ...EN_GARDE, crouch: 6, lean: 2, fx: 5, fy: -18, sa: 1.4, bx: -6, by: -26, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...EN_GARDE, crouch: 9, lean: -5, fx: 3, fy: -13, sa: 1.4, bx: -4, by: -19, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...EN_GARDE, crouch: 10, lean: -6, fx: 2, fy: -12, sa: 1.5, bx: -5, by: -18, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...EN_GARDE, crouch: 4, lean: -8, fx: -2, fy: -27, sa: 2.6, bx: -9, by: -35, ffx: 6, fbx: -11, hx: -3 }], [12, { ...EN_GARDE, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.8, bx: -4, by: -15, ffx: 8, fbx: -9 }], [40, { ...EN_GARDE, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.2, bx: 6, by: -4, ffx: 9, fbx: -8, hy: 3 }]],
  dodge: [[6, { ...EN_GARDE, y: -2, crouch: 0, lean: -5, ffx: 5, ffy: -9, fbx: -6, fby: -5 }], [6, { ...EN_GARDE, crouch: 7, lean: -2 }]],
};
