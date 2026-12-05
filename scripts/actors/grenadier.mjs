// The grenadier: navy coat of the war fleet, white cross belts, a tall brass-fronted mitre that makes him the tallest
// silhouette on deck. The throw is a full overarm wind-up with the grenade behind the head.
import { GRENADIER_ATTACKS as GA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#3a8aa2", "#2c5a7c", "#24395e", "#1c2440"],
    shirt: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    pants: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    boots: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    hair: ["#8c5c34", "#5e3a24", "#3a2218", "#3a2218"],
    hat: ["#d23c3c", "#8e2434", "#4a1426", "#4a1426"],
    belt: ["#eef0f4", "#aab2c4", "#aab2c4", "#6e7290"],
    gold: ["#fff6c0", "#f8d24a", "#c89428", "#6c4c14"],
  },
  parts: { hat: "mitre", belt: true, cuffs: "gold", tails: 0.7, bootsHigh: true, coatClosed: true },
};

const W = { weapon: "cutlass", offWeapon: "grenade", sb: Math.PI / 2 };
const READY = { crouch: 3, ...W, fx: 12, fy: -22, sa: -0.7, bx: 4, by: -18, ffx: 7, fbx: -8 };
const H_WIND = { ...READY, crouch: 4, lean: -4, fx: -5, fy: -33, sa: -2.6, ffx: 9, fbx: -8 };
const H_HIT = { ...READY, crouch: 5, lean: 5, fx: 19, fy: -24, sa: 0.35, ffx: 12, fbx: -10, toeB: true };
const G_BACK = { ...READY, crouch: 6, lean: -10, fx: 16, fy: -18, sa: 0.4, bx: -14, by: -44, turn: 1.35, ffx: 12, fbx: -10, toeF: true };
const G_THROW = { ...READY, crouch: 3, lean: 7, bx: 17, by: -38, offWeapon: undefined, ffx: 12, fbx: -11, toeB: true };

export const anims = {
  idle: [[18, READY], [18, { ...READY, crouch: 4, fy: -21 }], [18, { ...READY, crouch: 5, fy: -21, by: -17 }], [18, { ...READY, crouch: 4 }]],
  walk: [[8, { ...READY, ffx: 10, fbx: -5 }], [8, { ...READY, crouch: 5, ffx: 10, fbx: -3, fby: -6 }], [8, { ...READY, ffx: 8, fbx: -9 }], [8, { ...READY, crouch: 5, ffx: 4, ffy: -6, fbx: -9 }]],
  hanger: [[GA.hanger.startup, H_WIND], [GA.hanger.active, H_HIT], [GA.hanger.recovery - 5, { ...H_HIT, crouch: 6, sa: 0.9, fy: -17 }], [5, { ...READY, crouch: 5 }]],
  grenade: [[GA.grenade.startup, G_BACK], [GA.grenade.active + 5, G_THROW], [GA.grenade.recovery - 5, { ...G_THROW, lean: 3, by: -30 }], [1, { ...READY, crouch: 5, offWeapon: undefined }]],
  guard: [[10, { ...READY, crouch: 5, lean: -2, fx: 12, fy: -31, sa: -1.55 }]],
  guardhit: [[8, { ...READY, crouch: 6, lean: -5, fx: 9, fy: -30, sa: -1.7, fbx: -11 }]],
  parried: [[6, { ...READY, crouch: 2, lean: -7, fx: -2, fy: -36, sa: -2.4, ffx: 6, fbx: -12 }], [18, { ...READY, crouch: 5, lean: -4, fx: 3, fy: -30, sa: -1.9, fbx: -11 }]],
  clash: [[9, { ...READY, crouch: 5, lean: 3, fx: 12, fy: -30, sa: -0.6, ffx: 11, fbx: -10 }]],
  clashhigh: [[9, { ...READY, crouch: 5, lean: 3, fx: 12, fy: -34, sa: -0.8, ffx: 11, fbx: -10 }]],
  hurt: [[5, { ...READY, crouch: 4, lean: -6, fx: 5, fy: -21, sa: 0.8, ffx: 7, fbx: -11, hx: -2 }], [9, { ...READY, crouch: 5, lean: -3, fx: 9, fy: -22, sa: 0.1 }]],
  hurtheavy: [[6, { ...READY, crouch: 8, lean: 7, fx: -2, fy: -16, sa: 2.1, ffx: 5, fbx: -12, hy: 2 }], [16, { ...READY, crouch: 7, lean: 2, fx: 5, fy: -19, sa: 1.1, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 9, lean: -5, fx: 4, fy: -14, sa: 1.3, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 10, lean: -6, fx: 3, fy: -13, sa: 1.4, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...READY, crouch: 4, lean: -8, fx: -2, fy: -26, sa: 2.5, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.7, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.2, ffx: 9, fbx: -8, hy: 3 }]],
};
