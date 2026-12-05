// The admiral of the Hansa, captain of the Baltic flagship: a long Hansa-red coat heavy with gold lace, a white wig
// under a gold-trimmed tricorn, high boots, a broad hanger. The boatswain's squall is five short cuts high and low by
// turns; the anchor is a small boarding anchor swung up by its chain and brought down on the planks: the long gather
// over his head is the read (step back out of it).
import { ADMIRAL_ATTACKS as AA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#d23c3c", "#8e2434", "#4a1426", "#140f1c"],
    shirt: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    pants: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    boots: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    hair: ["#eef0f4", "#eef0f4", "#aab2c4", "#6e7290"],
    hat: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    belt: ["#f8d24a", "#c89428", "#c89428", "#6c4c14"],
    gold: ["#fff6c0", "#f8d24a", "#c89428", "#6c4c14"],
  },
  parts: { hat: "tricorn", hatTrim: "gold", belt: true, cuffs: "gold", tails: 1.0, bootsHigh: true },
};

const W = { weapon: "cutlass" };
const GARDE = { crouch: 4, ...W, fx: 12, fy: -26, sa: -0.45, bx: -6, by: -32, ffx: 9, fbx: -8 };
const C_WIND = { ...GARDE, crouch: 3, lean: -4, fx: -5, fy: -37, sa: -2.6, ffx: 8, fbx: -8 };
const C_HIT = { ...GARDE, crouch: 5, lean: 5, fx: 20, fy: -24, sa: 0.3, bx: -9, by: -30, ffx: 13, fbx: -10, toeB: true };
// the squall: the hanger cocked at the shoulder, then high and low cuts by turns
const B_COCK = { ...GARDE, crouch: 5, lean: -2, fx: 3, fy: -34, sa: -2.2, ffx: 9, fbx: -9 };
const B_HIGH = { ...GARDE, crouch: 4, lean: 5, fx: 20, fy: -30, sa: -0.25, bx: -9, by: -30, ffx: 12, fbx: -10, toeB: true };
const B_LOW = { ...GARDE, crouch: 7, lean: 6, fx: 19, fy: -17, sa: 0.6, bx: -9, by: -28, ffx: 13, fbx: -11, toeB: true };
// the anchor: swung up two-handed over the head by its chain, then down into the planks
const A_UP = { ...GARDE, weapon: "anchor", two: true, crouch: 1, lean: -5, fx: 0, fy: -48, sa: -1.6, ffx: 8, fbx: -8, toeF: true, toeB: true };
const A_DOWN = { ...GARDE, weapon: "anchor", two: true, crouch: 14, lean: 9, fx: 16, fy: -4, sa: 1.45, ffx: 12, fbx: -11 };

export const anims = {
  idle: [[18, GARDE], [18, { ...GARDE, crouch: 5, fy: -25 }], [18, { ...GARDE, crouch: 5, fy: -25, sa: -0.35 }], [18, { ...GARDE, crouch: 4 }]],
  walk: [[7, { ...GARDE, ffx: 12, fbx: -6 }], [7, { ...GARDE, crouch: 5, ffx: 12, fbx: -3, fby: -6 }], [7, { ...GARDE, ffx: 10, fbx: -9 }], [7, { ...GARDE, crouch: 5, ffx: 6, ffy: -6, fbx: -9 }]],
  cut: [[AA.cut.startup, C_WIND], [AA.cut.active, C_HIT], [AA.cut.recovery - 5, { ...C_HIT, crouch: 6, sa: 0.9, fy: -16 }], [5, { ...GARDE, crouch: 5 }]],
  bosun: [[AA.bosun.startup, B_COCK], ...Array.from({ length: Math.ceil(AA.bosun.active / AA.bosun.rehit) }, (_, i) => [i === Math.ceil(AA.bosun.active / AA.bosun.rehit) - 1 ? AA.bosun.active - AA.bosun.rehit * i : AA.bosun.rehit, i % 2 ? B_LOW : B_HIGH]), [AA.bosun.recovery - 5, { ...B_HIGH, crouch: 6, sa: 0.5, fy: -20 }], [5, { ...GARDE, crouch: 5 }]],
  anchor: [[8, { ...A_UP, crouch: 5, fy: -38, sa: -2.4 }], [AA.anchor.startup - 8, A_UP], [AA.anchor.active + 8, A_DOWN], [AA.anchor.recovery - 8, { ...A_DOWN, crouch: 11, lean: 5 }]],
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
