// The gunner: red stocking cap, bare forearms, a leather apron black with powder, a long rammer. At the gun he
// leans the rammer's butt to the touch-hole: low over the gun for the roundshot, standing tall for the chainshot.
import { GUNNER_ATTACKS as GA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
    shirt: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    pants: ["#8c5c34", "#5e3a24", "#3a2218", "#3a2218"],
    boots: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    hair: ["#3a2218", "#3a2218", "#140f1c", "#140f1c"],
    hat: ["#d23c3c", "#8e2434", "#4a1426", "#4a1426"],
    belt: ["#3a2218", "#3a2218", "#140f1c", "#140f1c"],
  },
  parts: { hat: "cap", coatClosed: false, belt: true, bulk: 1.15 },
};

const W = { weapon: "rammer", two: true };
const READY = { crouch: 3, ...W, fx: 8, fy: -24, sa: -1.3, ffx: 7, fbx: -8 };
const LOW = { ...READY, crouch: 9, lean: 6, fx: 12, fy: -16, sa: 2.6, ffx: 10, fbx: -9 };
const HIGH = { ...READY, crouch: 1, lean: -2, fx: 12, fy: -30, sa: 2.0, ffx: 8, fbx: -8 };
const R_WIND = { ...READY, crouch: 4, lean: -4, fx: -3, fy: -34, sa: -2.5, ffx: 9, fbx: -8 };
const R_HIT = { ...READY, crouch: 6, lean: 6, fx: 16, fy: -24, sa: 0.3, ffx: 12, fbx: -11, toeB: true };

export const anims = {
  idle: [[18, READY], [18, { ...READY, crouch: 4, fy: -23 }], [18, { ...READY, crouch: 5, fy: -23, sa: -1.25 }], [18, { ...READY, crouch: 4 }]],
  walk: [[9, { ...READY, ffx: 9, fbx: -5 }], [9, { ...READY, crouch: 5, ffx: 9, fbx: -3, fby: -6 }], [9, { ...READY, ffx: 7, fbx: -9 }], [9, { ...READY, crouch: 5, ffx: 4, ffy: -6, fbx: -9 }]],
  roundshot: [[GA.roundshot.startup, LOW], [GA.roundshot.active + 8, { ...LOW, lean: -4, crouch: 6 }], [GA.roundshot.recovery - 8, READY]],
  chainshot: [[GA.chainshot.startup, HIGH], [GA.chainshot.active + 8, { ...HIGH, lean: -6 }], [GA.chainshot.recovery - 8, READY]],
  rammer: [[GA.rammer.startup, R_WIND], [GA.rammer.active, R_HIT], [GA.rammer.recovery - 6, { ...R_HIT, crouch: 7, sa: 0.7 }], [6, { ...READY, crouch: 5 }]],
  guard: [[10, { ...READY, crouch: 5, lean: -2, fx: 9, fy: -31, sa: -1.5 }]],
  guardhit: [[8, { ...READY, crouch: 6, lean: -5, fx: 7, fy: -30, sa: -1.6, fbx: -11 }]],
  parried: [[6, { ...READY, crouch: 2, lean: -7, fx: -2, fy: -36, sa: -2.2, ffx: 6, fbx: -12 }], [18, { ...READY, crouch: 5, lean: -4, fx: 3, fy: -30, sa: -1.8, fbx: -11 }]],
  clash: [[9, { ...READY, crouch: 5, lean: 3, fx: 10, fy: -31, sa: -0.7, ffx: 11, fbx: -10 }]],
  clashhigh: [[9, { ...READY, crouch: 5, lean: 3, fx: 10, fy: -35, sa: -0.9, ffx: 11, fbx: -10 }]],
  hurt: [[5, { ...READY, crouch: 4, lean: -6, fx: 5, fy: -22, sa: 0.3, ffx: 7, fbx: -11, hx: -2 }], [9, { ...READY, crouch: 5, lean: -3, fx: 8, fy: -23, sa: -0.7 }]],
  hurtheavy: [[6, { ...READY, crouch: 8, lean: 7, fx: -2, fy: -16, sa: 1.9, ffx: 5, fbx: -12, hy: 2 }], [16, { ...READY, crouch: 7, lean: 2, fx: 5, fy: -19, sa: 0.9, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 9, lean: -5, fx: 4, fy: -14, sa: 1.0, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 10, lean: -6, fx: 3, fy: -13, sa: 1.1, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...READY, crouch: 4, lean: -8, fx: -2, fy: -26, sa: 2.2, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.6, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.2, ffx: 9, fbx: -8, hy: 3 }]],
};
