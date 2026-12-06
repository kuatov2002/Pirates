// The bell monk: deep grey cowl and habit, rope belt, a bronze hand bell on a chain. The toll lifts the bell over the
// head two-handed and drives it into the deck: the whole body drops, then the wave runs out from the bell.
import { MONK_ATTACKS as MA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#aab2c4", "#6e7290", "#3e3e50", "#1c2440"],
    shirt: ["#aab2c4", "#6e7290", "#3e3e50", "#1c2440"],
    pants: ["#6e7290", "#3e3e50", "#1c2440", "#140f1c"],
    boots: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
    hair: ["#6e7290", "#3e3e50", "#1c2440", "#140f1c"],
    hat: ["#6e7290", "#3e3e50", "#1c2440", "#140f1c"],
    belt: ["#e2bc7c", "#ba864a", "#8c5c34", "#5e3a24"],
  },
  parts: { hat: "hood", coatClosed: true, belt: true, tails: 1.1, bulk: 1.15 },
};

const W = { weapon: "bell" };
const READY = { crouch: 3, ...W, fx: 10, fy: -24, sa: 1.3, bx: 6, by: -22, ffx: 7, fbx: -8 };
const SW_WIND = { ...READY, crouch: 4, lean: -4, fx: -4, fy: -34, sa: -2.5, ffx: 9, fbx: -8 };
const SW_HIT = { ...READY, crouch: 6, lean: 6, fx: 17, fy: -24, sa: 0.3, ffx: 12, fbx: -11, toeB: true };
const T_UP = { ...READY, two: true, crouch: 1, lean: -3, fx: 2, fy: -46, sa: -1.55, ffx: 7, fbx: -7, toeF: true, toeB: true };
const T_DOWN = { ...READY, two: true, crouch: 12, lean: 8, fx: 12, fy: -6, sa: 1.4, ffx: 10, fbx: -10 };

// at the great bell's rope (the Skerries flagship): both fists on the rope, no hand-bell: reached up high, then hauled
// down to the chest with the knees bent into it
const HAUL_UP = { ...READY, weapon: undefined, two: false, crouch: 1, lean: -2, fx: 4, fy: -47, sa: 0, bx: 6, by: -44, ffx: 7, fbx: -8 };
const HAUL_DOWN = { ...READY, weapon: undefined, two: false, crouch: 8, lean: 3, fx: 6, fy: -27, sa: 0, bx: 8, by: -25, ffx: 9, fbx: -9 };

export const anims = {
  haul: [[12, HAUL_UP], [12, HAUL_DOWN]],
  idle: [[18, READY], [18, { ...READY, crouch: 4, fy: -23 }], [18, { ...READY, crouch: 5, fy: -23, sa: 1.4 }], [18, { ...READY, crouch: 4 }]],
  walk: [[9, { ...READY, ffx: 9, fbx: -5 }], [9, { ...READY, crouch: 5, ffx: 9, fbx: -3, fby: -6 }], [9, { ...READY, ffx: 7, fbx: -9 }], [9, { ...READY, crouch: 5, ffx: 4, ffy: -6, fbx: -9 }]],
  swing: [[MA.swing.startup, SW_WIND], [MA.swing.active, SW_HIT], [MA.swing.recovery - 6, { ...SW_HIT, crouch: 7, sa: 0.8 }], [6, { ...READY, crouch: 5 }]],
  toll: [[8, { ...T_UP, crouch: 3, fy: -40 }], [MA.toll.startup - 8, T_UP], [MA.toll.active + 10, T_DOWN], [MA.toll.recovery - 10, { ...T_DOWN, crouch: 9, lean: 4 }]],
  guard: [[10, { ...READY, crouch: 5, lean: -2, fx: 9, fy: -31, sa: -1.3 }]],
  guardhit: [[8, { ...READY, crouch: 6, lean: -5, fx: 7, fy: -30, sa: -1.5, fbx: -11 }]],
  parried: [[6, { ...READY, crouch: 2, lean: -7, fx: -2, fy: -36, sa: -2.2, ffx: 6, fbx: -12 }], [18, { ...READY, crouch: 5, lean: -4, fx: 3, fy: -30, sa: -1.6, fbx: -11 }]],
  clash: [[9, { ...READY, crouch: 5, lean: 3, fx: 10, fy: -31, sa: -0.6, ffx: 11, fbx: -10 }]],
  clashhigh: [[9, { ...READY, crouch: 5, lean: 3, fx: 10, fy: -35, sa: -0.8, ffx: 11, fbx: -10 }]],
  hurt: [[5, { ...READY, crouch: 4, lean: -6, fx: 5, fy: -22, sa: 1.7, ffx: 7, fbx: -11, hx: -2 }], [9, { ...READY, crouch: 5, lean: -3, fx: 8, fy: -23, sa: 1.4 }]],
  hurtheavy: [[6, { ...READY, crouch: 8, lean: 7, fx: -2, fy: -16, sa: 2.2, ffx: 5, fbx: -12, hy: 2 }], [16, { ...READY, crouch: 7, lean: 2, fx: 5, fy: -19, sa: 1.6, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 9, lean: -5, fx: 4, fy: -14, sa: 1.5, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 10, lean: -6, fx: 3, fy: -13, sa: 1.55, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...READY, crouch: 4, lean: -8, fx: -2, fy: -26, sa: 2.3, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.7, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.4, ffx: 9, fbx: -8, hy: 3 }]],
};
