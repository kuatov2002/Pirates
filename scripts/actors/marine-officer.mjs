// A marine officer of the war fleet: navy coat with gold lace, white breeches, black bicorne-like tricorn, rapier.
// The feint is drawn as the lunge's windup that stalls and re-cocks into a cut: the stall is the read.
import { OFFICER_ATTACKS as OA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#2c5a7c", "#24395e", "#1c2440", "#140f1c"],
    shirt: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    pants: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    boots: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    hair: ["#eef0f4", "#aab2c4", "#aab2c4", "#6e7290"],
    hat: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    belt: ["#f8d24a", "#c89428", "#c89428", "#6c4c14"],
    gold: ["#fff6c0", "#f8d24a", "#c89428", "#6c4c14"],
  },
  parts: { hat: "tricorn", hatTrim: "gold", belt: true, cuffs: "gold", tails: 0.9, bootsHigh: true },
};

const W = { weapon: "rapier" };
const GARDE = { crouch: 4, ...W, fx: 13, fy: -27, sa: -0.3, bx: -6, by: -32, ffx: 9, fbx: -8 };
const L_COCK = { ...GARDE, crouch: 6, lean: -3, fx: 4, fy: -26, sa: -0.05, ffx: 11, fbx: -9 };
const L_HIT = { ...GARDE, crouch: 7, lean: 7, fx: 25, fy: -24, sa: 0, bx: -12, by: -30, ffx: 17, fbx: -13, toeB: true };
const C_WIND = { ...GARDE, crouch: 3, lean: -4, fx: -5, fy: -37, sa: -2.6, ffx: 8, fbx: -8 };
const C_HIT = { ...GARDE, crouch: 5, lean: 5, fx: 20, fy: -24, sa: 0.3, bx: -9, by: -30, ffx: 13, fbx: -10, toeB: true };

export const anims = {
  idle: [[16, GARDE], [16, { ...GARDE, crouch: 5, fy: -26 }], [16, { ...GARDE, crouch: 6, fy: -26, sa: -0.25 }], [16, { ...GARDE, crouch: 5 }]],
  walk: [[6, { ...GARDE, ffx: 12, fbx: -6 }], [6, { ...GARDE, crouch: 5, ffx: 12, fbx: -3, fby: -6 }], [6, { ...GARDE, ffx: 10, fbx: -9 }], [6, { ...GARDE, crouch: 5, ffx: 6, ffy: -6, fbx: -9 }]],
  lunge: [[OA.lunge.startup, L_COCK], [OA.lunge.active, L_HIT], [OA.lunge.recovery - 5, { ...L_HIT, crouch: 8 }], [5, { ...GARDE, crouch: 5 }]],
  cut: [[OA.cut.startup, C_WIND], [OA.cut.active, C_HIT], [OA.cut.recovery - 5, { ...C_HIT, crouch: 6, sa: 0.9, fy: -16 }], [5, { ...GARDE, crouch: 5 }]],
  feint: [[6, L_COCK], [6, { ...L_COCK, lean: 2, fx: 10 }], [OA.feint.active + OA.feint.recovery, GARDE]],
  guard: [[10, { ...GARDE, crouch: 5, lean: -1, fx: 13, fy: -33, sa: -1.3 }]],
  guardhit: [[8, { ...GARDE, crouch: 6, lean: -4, fx: 10, fy: -32, sa: -1.5, fbx: -10 }]],
  parried: [[6, { ...GARDE, crouch: 2, lean: -7, fx: -2, fy: -38, sa: -2.4, bx: -9, by: -30, ffx: 6, fbx: -11 }], [18, { ...GARDE, crouch: 5, lean: -4, fx: 4, fy: -30, sa: -1.9, bx: -8, by: -28, fbx: -11 }]],
  clash: [[9, { ...GARDE, crouch: 4, lean: 3, fx: 9, fy: -31, sa: -0.5, bx: -8, by: -31, ffx: 11, fbx: -9 }]],
  clashhigh: [[9, { ...GARDE, crouch: 4, lean: 3, fx: 9, fy: -35, sa: -0.7, bx: -8, by: -31, ffx: 11, fbx: -9 }]],
  hurt: [[5, { ...GARDE, crouch: 4, lean: -6, fx: 6, fy: -20, sa: 1.1, bx: -7, by: -35, ffx: 7, fbx: -10, hx: -2 }], [9, { ...GARDE, crouch: 5, lean: -3, fx: 10, fy: -22, sa: 0.5, ffx: 8, fbx: -9 }]],
  hurtheavy: [[6, { ...GARDE, crouch: 7, lean: 7, fx: -3, fy: -16, sa: 2.3, bx: -9, by: -22, ffx: 5, fbx: -12, hy: 2 }], [16, { ...GARDE, crouch: 6, lean: 2, fx: 5, fy: -18, sa: 1.4, bx: -6, by: -26, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...GARDE, crouch: 9, lean: -5, fx: 3, fy: -13, sa: 1.4, bx: -4, by: -19, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...GARDE, crouch: 10, lean: -6, fx: 2, fy: -12, sa: 1.5, bx: -5, by: -18, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...GARDE, crouch: 4, lean: -8, fx: -2, fy: -27, sa: 2.6, bx: -9, by: -35, ffx: 6, fbx: -11, hx: -3 }], [12, { ...GARDE, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.8, bx: -4, by: -15, ffx: 8, fbx: -9 }], [40, { ...GARDE, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.2, bx: 6, by: -4, ffx: 9, fbx: -8, hy: 3 }]],
};
