// Hanseatic guard: steel morion and breastplate over red sleeves, halberd. Big, slow, guards often.
// The cleave winds the axe back over the shoulder (parry); the spike sinks low with the point aimed (no parry).
import { GUARD_ATTACKS as GA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    shirt: ["#d23c3c", "#8e2434", "#8e2434", "#4a1426"],
    pants: ["#d23c3c", "#8e2434", "#4a1426", "#4a1426"],
    boots: ["#5e3a24", "#3a2218", "#140f1c", "#140f1c"],
    hair: ["#ba864a", "#8c5c34", "#5e3a24", "#5e3a24"],
    hat: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    belt: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
  },
  parts: { hat: "morion", coatClosed: true, belt: true, beard: true, bulk: 1.2, bootsHigh: true },
};

const W = { weapon: "halberd", two: true };
const READY = { crouch: 3, ...W, fx: 10, fy: -26, sa: -0.55, ffx: 8, fbx: -9 };
const C_WIND = { ...READY, crouch: 4, lean: -4, fx: -4, fy: -36, sa: -2.6, ffx: 9, fbx: -9 };
const C_HIT = { ...READY, crouch: 7, lean: 6, fx: 18, fy: -26, sa: 0.35, ffx: 13, fbx: -12, toeB: true };
const S_SINK = { ...READY, crouch: 8, lean: -3, fx: 3, fy: -24, sa: -0.05, ffx: 11, fbx: -10 };
const S_LUNGE = { ...READY, crouch: 8, lean: 8, fx: 22, fy: -24, sa: 0, ffx: 16, fbx: -14, toeB: true };

export const anims = {
  idle: [[18, READY], [18, { ...READY, crouch: 4, fy: -25 }], [18, { ...READY, crouch: 5, fy: -25, sa: -0.5 }], [18, { ...READY, crouch: 4 }]],
  walk: [[9, { ...READY, ffx: 10, fbx: -6 }], [9, { ...READY, crouch: 5, ffx: 10, fbx: -3, fby: -6 }], [9, { ...READY, ffx: 8, fbx: -10 }], [9, { ...READY, crouch: 5, ffx: 4, ffy: -6, fbx: -10 }]],
  cleave: [[8, { ...C_WIND, fy: -33, sa: -2.2 }], [GA.cleave.startup - 8, C_WIND], [GA.cleave.active, C_HIT], [GA.cleave.recovery - 6, { ...C_HIT, crouch: 8, sa: 0.7, fy: -22 }], [6, { ...READY, crouch: 5 }]],
  spike: [[GA.spike.startup, S_SINK], [GA.spike.active, S_LUNGE], [GA.spike.recovery - 8, { ...S_LUNGE, crouch: 9, fx: 20 }], [8, { ...READY, crouch: 6 }]],
  guard: [[10, { ...READY, crouch: 5, lean: -2, fx: 9, fy: -32, sa: -1.45 }]],
  guardhit: [[8, { ...READY, crouch: 6, lean: -5, fx: 7, fy: -31, sa: -1.55, fbx: -11 }]],
  parried: [[6, { ...READY, crouch: 2, lean: -7, fx: -2, fy: -38, sa: -2.2, ffx: 6, fbx: -12 }], [18, { ...READY, crouch: 5, lean: -4, fx: 3, fy: -31, sa: -1.8, fbx: -11 }]],
  clash: [[9, { ...READY, crouch: 5, lean: 3, fx: 9, fy: -31, sa: -0.7, ffx: 11, fbx: -10 }]],
  clashhigh: [[9, { ...READY, crouch: 5, lean: 3, fx: 9, fy: -35, sa: -0.9, ffx: 11, fbx: -10 }]],
  hurt: [[5, { ...READY, crouch: 4, lean: -6, fx: 5, fy: -23, sa: 0.2, ffx: 7, fbx: -11, hx: -2 }], [9, { ...READY, crouch: 5, lean: -3, fx: 8, fy: -24, sa: -0.3 }]],
  hurtheavy: [[6, { ...READY, crouch: 8, lean: 7, fx: -2, fy: -17, sa: 1.9, ffx: 5, fbx: -12, hy: 2 }], [16, { ...READY, crouch: 7, lean: 2, fx: 5, fy: -20, sa: 0.9, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 9, lean: -5, fx: 4, fy: -15, sa: 1.0, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 10, lean: -6, fx: 3, fy: -14, sa: 1.15, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...READY, crouch: 4, lean: -8, fx: -2, fy: -27, sa: 2.3, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 10, lean: -2, fx: 4, fy: -13, sa: 1.6, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.1, ffx: 9, fbx: -8, hy: 3 }]],
};
