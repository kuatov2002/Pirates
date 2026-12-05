// The musketeer: a Hanseatic soldier in a buff leather coat and a broad black tricorn, matchlock musket.
// The aim is the tell: musket shouldered level, body still, the match glowing at the lock.
import { MUSKETEER_ATTACKS as MA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#e2bc7c", "#ba864a", "#8c5c34", "#5e3a24"],
    shirt: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    pants: ["#8e2434", "#8e2434", "#4a1426", "#140f1c"],
    boots: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    hair: ["#3a2218", "#3a2218", "#140f1c", "#140f1c"],
    hat: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    sash: ["#d23c3c", "#8e2434", "#8e2434", "#4a1426"],
    gold: ["#fff6c0", "#f8d24a", "#c89428", "#6c4c14"],
  },
  parts: { hat: "tricorn", sash: true, cuffs: "gold", tails: 0.5, beard: true, bootsHigh: true },
};

const W = { weapon: "musket", two: true };
const PORT = { crouch: 3, ...W, fx: 9, fy: -24, sa: -0.95, ffx: 7, fbx: -8 };
const AIM = { ...PORT, crouch: 4, lean: 2, fx: 9, fy: -28, sa: 0, ffx: 10, fbx: -10, hy: 1 };
const KICK = { ...AIM, lean: -4, fx: 6, fy: -31, sa: -0.35 };
const B_WIND = { ...PORT, crouch: 4, lean: -4, fx: -2, fy: -30, sa: -2.5, ffx: 8, fbx: -9 };
const B_HIT = { ...PORT, crouch: 6, lean: 6, fx: 16, fy: -24, sa: 0.5, ffx: 12, fbx: -11, toeB: true };

export const anims = {
  idle: [[18, PORT], [18, { ...PORT, crouch: 4, fy: -23 }], [18, { ...PORT, crouch: 5, fy: -23, sa: -0.9 }], [18, { ...PORT, crouch: 4 }]],
  walk: [[8, { ...PORT, ffx: 10, fbx: -5 }], [8, { ...PORT, crouch: 5, ffx: 10, fbx: -3, fby: -6 }], [8, { ...PORT, ffx: 8, fbx: -9 }], [8, { ...PORT, crouch: 5, ffx: 4, ffy: -6, fbx: -9 }]],
  shot: [[8, { ...PORT, crouch: 5, fx: 8, fy: -27, sa: -0.5 }], [MA.shot.startup - 8, AIM], [MA.shot.active + 5, KICK], [MA.shot.recovery - 5, { ...KICK, lean: -1, sa: -0.6, fy: -27 }]],
  butt: [[MA.butt.startup, B_WIND], [MA.butt.active, B_HIT], [MA.butt.recovery - 5, { ...B_HIT, crouch: 7, sa: 0.8 }], [5, { ...PORT, crouch: 5 }]],
  guard: [[10, { ...PORT, crouch: 5, lean: -2, fx: 8, fy: -30, sa: -1.45 }]],
  guardhit: [[8, { ...PORT, crouch: 6, lean: -5, fx: 6, fy: -30, sa: -1.55, fbx: -11 }]],
  parried: [[6, { ...PORT, crouch: 3, lean: -7, fx: -1, fy: -34, sa: -2.2, ffx: 5, fbx: -12 }], [18, { ...PORT, crouch: 5, lean: -4, fx: 3, fy: -29, sa: -1.7, fbx: -11 }]],
  clash: [[9, { ...PORT, crouch: 5, lean: 3, fx: 10, fy: -30, sa: -0.6, ffx: 10, fbx: -10 }]],
  clashhigh: [[9, { ...PORT, crouch: 5, lean: 3, fx: 10, fy: -33, sa: -0.8, ffx: 10, fbx: -10 }]],
  hurt: [[5, { ...PORT, crouch: 4, lean: -6, fx: 5, fy: -22, sa: 0.4, ffx: 7, fbx: -11, hx: -2 }], [9, { ...PORT, crouch: 5, lean: -3, fx: 8, fy: -23, sa: -0.4 }]],
  hurtheavy: [[6, { ...PORT, crouch: 8, lean: 7, fx: -2, fy: -16, sa: 1.9, ffx: 5, fbx: -12, hy: 2 }], [16, { ...PORT, crouch: 7, lean: 2, fx: 5, fy: -19, sa: 1.0, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...PORT, crouch: 9, lean: -5, fx: 4, fy: -14, sa: 1.1, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...PORT, crouch: 10, lean: -6, fx: 3, fy: -13, sa: 1.25, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...PORT, crouch: 4, lean: -8, fx: -2, fy: -26, sa: 2.3, ffx: 6, fbx: -11, hx: -3 }], [12, { ...PORT, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.6, ffx: 8, fbx: -9 }], [40, { ...PORT, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.1, ffx: 9, fbx: -8, hy: 3 }]],
};
