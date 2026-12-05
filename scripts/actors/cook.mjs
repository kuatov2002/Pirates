// The ship's cook: broad, bare-armed, white apron, a cleaver in the right hand and a kettle of boiling water in the
// left. The kettle throw winds the left arm far back with the kettle behind the head: a big, slow, readable lob.
import { COOK_ATTACKS as CA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#eeac7c", "#ba6e4c", "#ba6e4c", "#6c3c2c"],
    shirt: ["#eef0f4", "#aab2c4", "#aab2c4", "#6e7290"],
    pants: ["#6e7290", "#3e3e50", "#3e3e50", "#1c2440"],
    boots: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
    hair: ["#3a2218", "#3a2218", "#140f1c", "#140f1c"],
    hat: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    belt: ["#eef0f4", "#aab2c4", "#aab2c4", "#6e7290"],
  },
  parts: { hat: "cap", coatClosed: false, belt: true, beard: true, bulk: 1.3 },
};

const W = { weapon: "cleaver", offWeapon: "kettle", sb: Math.PI / 2 };
const READY = { crouch: 4, ...W, fx: 11, fy: -23, sa: -0.9, bx: 5, by: -19, ffx: 8, fbx: -9 };
const C_WIND = { ...READY, crouch: 4, lean: -3, fx: -4, fy: -36, sa: -2.4, ffx: 9, fbx: -9 };
const C_HIT = { ...READY, crouch: 6, lean: 6, fx: 18, fy: -20, sa: 0.6, ffx: 12, fbx: -11, toeB: true };
const K_BACK = { ...READY, crouch: 6, lean: -6, bx: -10, by: -38, turn: 1.2, ffx: 10, fbx: -9 };
const K_THROW = { ...READY, crouch: 4, lean: 7, bx: 16, by: -34, offWeapon: undefined, ffx: 12, fbx: -11, toeB: true };

export const anims = {
  idle: [[16, READY], [16, { ...READY, crouch: 5, fy: -22 }], [16, { ...READY, crouch: 6, fy: -22, by: -18 }], [16, { ...READY, crouch: 5 }]],
  walk: [[8, { ...READY, ffx: 10, fbx: -5 }], [8, { ...READY, crouch: 6, ffx: 10, fbx: -3, fby: -6 }], [8, { ...READY, ffx: 8, fbx: -9 }], [8, { ...READY, crouch: 6, ffx: 4, ffy: -6, fbx: -9 }]],
  chop: [[CA.chop.startup, C_WIND], [CA.chop.active, C_HIT], [CA.chop.recovery - 5, { ...C_HIT, crouch: 7, sa: 1.0, fy: -16 }], [5, { ...READY, crouch: 5 }]],
  kettle: [[CA.kettle.startup, K_BACK], [CA.kettle.active + 5, K_THROW], [CA.kettle.recovery - 5, { ...K_THROW, lean: 3, by: -28 }], [1, { ...READY, crouch: 5, offWeapon: undefined }]],
  guard: [[10, { ...READY, crouch: 6, lean: -2, fx: 10, fy: -31, sa: -1.5 }]],
  guardhit: [[8, { ...READY, crouch: 7, lean: -5, fx: 8, fy: -30, sa: -1.6, fbx: -11 }]],
  parried: [[6, { ...READY, crouch: 3, lean: -7, fx: -2, fy: -35, sa: -2.3, ffx: 6, fbx: -12 }], [18, { ...READY, crouch: 6, lean: -4, fx: 3, fy: -30, sa: -1.8, fbx: -11 }]],
  clash: [[9, { ...READY, crouch: 5, lean: 3, fx: 12, fy: -30, sa: -0.9, ffx: 11, fbx: -10 }]],
  clashhigh: [[9, { ...READY, crouch: 5, lean: 3, fx: 12, fy: -34, sa: -1.1, ffx: 11, fbx: -10 }]],
  hurt: [[5, { ...READY, crouch: 5, lean: -6, fx: 5, fy: -22, sa: 0.5, ffx: 7, fbx: -11, hx: -2 }], [9, { ...READY, crouch: 6, lean: -3, fx: 8, fy: -22, sa: -0.3 }]],
  hurtheavy: [[6, { ...READY, crouch: 8, lean: 7, fx: -2, fy: -16, sa: 1.9, ffx: 5, fbx: -12, hy: 2 }], [16, { ...READY, crouch: 7, lean: 2, fx: 5, fy: -19, sa: 0.9, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 10, lean: -5, fx: 4, fy: -14, sa: 1.1, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 11, lean: -6, fx: 3, fy: -13, sa: 1.25, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...READY, crouch: 4, lean: -8, fx: -2, fy: -26, sa: 2.3, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.6, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.1, ffx: 9, fbx: -8, hy: 3 }]],
};
