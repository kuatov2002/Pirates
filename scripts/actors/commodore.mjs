// The commodore of the Strait, captain of her flagship: a long greatcoat black as wet iron, a red sash, heavy gold at
// the cuffs and the hat, white hair, a broad iron blade. Broader than any marine and darker than any officer. The
// steel stance is the blade held level across before him at chest height, still (the read: do not strike into it);
// the riposte comes out of it. The lightning rod is the blade raised straight up over his head, held there for the
// strike, then driven point-down into the planks.
import { COMMODORE_ATTACKS as CA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    shirt: ["#aab2c4", "#6e7290", "#3e3e50", "#1c2440"],
    pants: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    boots: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    hair: ["#eef0f4", "#eef0f4", "#aab2c4", "#6e7290"],
    hat: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    belt: ["#f8d24a", "#c89428", "#c89428", "#6c4c14"],
    sash: ["#d23c3c", "#8e2434", "#8e2434", "#4a1426"],
    gold: ["#fff6c0", "#f8d24a", "#c89428", "#6c4c14"],
  },
  parts: { hat: "tricorn", hatTrim: "gold", sash: true, belt: true, cuffs: "gold", tails: 1.4, bulk: 1.3, bootsHigh: true },
};

const W = { weapon: "greatsword" };
const GARDE = { crouch: 4, ...W, fx: 12, fy: -26, sa: -0.5, bx: -6, by: -32, ffx: 9, fbx: -8 };
const C_WIND = { ...GARDE, crouch: 3, lean: -4, fx: -5, fy: -37, sa: -2.6, ffx: 8, fbx: -8 };
const C_HIT = { ...GARDE, crouch: 5, lean: 6, fx: 21, fy: -24, sa: 0.3, bx: -9, by: -30, ffx: 13, fbx: -10, toeB: true };
// the stance: the blade raised up across his own chest, point high, both hands on it, knees bent, still (a guard,
// not a thrust held out at the hero)
const STANCE = { ...GARDE, two: true, crouch: 8, lean: -2, fx: 5, fy: -24, sa: -1.05, bx: -2, by: -27, ffx: 12, fbx: -11 }; // the blade up across his own chest, inside his body
// the riposte: out of the stance, wound back over the shoulder, then a full cut down
const R_WIND = { ...GARDE, two: true, crouch: 5, lean: -5, fx: -6, fy: -40, sa: -2.4, ffx: 9, fbx: -9 };
const R_HIT = { ...GARDE, two: true, crouch: 9, lean: 8, fx: 22, fy: -16, sa: 0.55, ffx: 14, fbx: -11, toeB: true };
// the rod: raised straight up overhead, then driven point-down into the planks
const ROD_UP = { ...GARDE, two: true, crouch: 1, lean: -2, fx: 2, fy: -50, sa: -1.57, ffx: 8, fbx: -8, toeF: true };
const ROD_DOWN = { ...GARDE, two: true, crouch: 14, lean: 7, fx: 14, fy: -8, sa: 1.5, ffx: 11, fbx: -11 };

export const anims = {
  idle: [[18, GARDE], [18, { ...GARDE, crouch: 5, fy: -25 }], [18, { ...GARDE, crouch: 5, fy: -25, sa: -0.4 }], [18, { ...GARDE, crouch: 4 }]],
  walk: [[7, { ...GARDE, ffx: 12, fbx: -6 }], [7, { ...GARDE, crouch: 5, ffx: 12, fbx: -3, fby: -6 }], [7, { ...GARDE, ffx: 10, fbx: -9 }], [7, { ...GARDE, crouch: 5, ffx: 6, ffy: -6, fbx: -9 }]],
  cut: [[CA.cut.startup, C_WIND], [CA.cut.active, C_HIT], [CA.cut.recovery - 5, { ...C_HIT, crouch: 6, sa: 0.9, fy: -16 }], [5, { ...GARDE, crouch: 5 }]],
  stance: [[8, { ...STANCE, crouch: 5, fy: -33, sa: -0.6 }], [CA.stance.startup - 8, STANCE], [CA.stance.active, STANCE], [CA.stance.recovery, { ...STANCE, crouch: 5 }]],
  riposte: [[CA.riposte.startup, R_WIND], [CA.riposte.active + 4, R_HIT], [CA.riposte.recovery - 4, { ...R_HIT, crouch: 8, lean: 4 }]],
  rod: [[8, { ...ROD_UP, crouch: 4, fy: -42, sa: -1.9 }], [CA.rod.startup - 8, ROD_UP], [CA.rod.active + 10, ROD_DOWN], [CA.rod.recovery - 10, { ...ROD_DOWN, crouch: 11, lean: 4 }]],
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
