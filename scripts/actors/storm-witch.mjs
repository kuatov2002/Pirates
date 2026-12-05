// The storm witch: a long sea-dark dress, a shawl, wild white hair, a driftwood staff tipped with sea-glass.
// The gust throws both arms forward palm-out; the hex points the staff; the rope-hex raises the staff high.
import { WITCH_ATTACKS as WA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#3a8aa2", "#2c5a7c", "#24395e", "#1c2440"],
    shirt: ["#3e6e46", "#1e3c2e", "#1e3c2e", "#140f1c"],
    pants: ["#24395e", "#1c2440", "#140f1c", "#140f1c"],
    boots: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    hair: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    sash: ["#80ae5e", "#3e6e46", "#3e6e46", "#1e3c2e"],
  },
  parts: { coatClosed: true, sash: true, tails: 1.25, bulk: 0.95 },
};

const W = { weapon: "staff", two: false };
const READY = { crouch: 2, ...W, fx: 9, fy: -22, sa: -1.25, bx: -5, by: -24, ffx: 6, fbx: -7 };
const G_GATHER = { ...READY, crouch: 6, lean: -5, fx: -6, fy: -28, sa: -2.2, bx: -10, by: -30, ffx: 9, fbx: -9 };
const G_PUSH = { ...READY, crouch: 4, lean: 7, fx: 14, fy: -30, sa: -0.9, bx: 18, by: -28, ffx: 12, fbx: -11, toeB: true };
const H_AIM = { ...READY, crouch: 4, lean: 2, fx: 15, fy: -28, sa: -0.05, bx: -8, by: -30, ffx: 10, fbx: -9 };
const C_UP = { ...READY, crouch: 0, lean: -3, fx: 6, fy: -44, sa: -1.5, bx: 10, by: -40, ffx: 7, fbx: -7, toeF: true };

export const anims = {
  idle: [[20, READY], [20, { ...READY, crouch: 3, fy: -21, by: -23 }], [20, { ...READY, crouch: 4, fy: -21, by: -22 }], [20, { ...READY, crouch: 3 }]],
  walk: [[9, { ...READY, ffx: 8, fbx: -5 }], [9, { ...READY, crouch: 3, ffx: 8, fbx: -3, fby: -5 }], [9, { ...READY, ffx: 6, fbx: -8 }], [9, { ...READY, crouch: 3, ffx: 3, ffy: -5, fbx: -8 }]],
  // the squall: the same push, point-blank and through blows (her answer to being pressed)
  squall: [[WA.squall.startup, G_GATHER], [WA.squall.active + 8, G_PUSH], [WA.squall.recovery - 8, { ...G_PUSH, lean: 3, fy: -26, by: -24 }]],
  gust: [[WA.gust.startup, G_GATHER], [WA.gust.active + 8, G_PUSH], [WA.gust.recovery - 8, { ...G_PUSH, lean: 3, fy: -26, by: -24 }]],
  hex: [[WA.hex.startup, { ...H_AIM, crouch: 5, lean: -2, fx: 8 }], [WA.hex.active + 6, H_AIM], [WA.hex.recovery - 6, { ...READY, crouch: 4 }]],
  hexcut: [[WA.hexcut.startup, C_UP], [WA.hexcut.active + 8, { ...C_UP, fy: -46, sa: -1.3 }], [WA.hexcut.recovery - 8, READY]],
  guard: [[10, { ...READY, crouch: 5, lean: -2, fx: 9, fy: -30, sa: -1.6 }]],
  guardhit: [[8, { ...READY, crouch: 6, lean: -5, fx: 7, fy: -29, sa: -1.8, fbx: -11 }]],
  parried: [[6, { ...READY, crouch: 2, lean: -7, fx: -2, fy: -34, sa: -2.3, ffx: 5, fbx: -11 }], [18, { ...READY, crouch: 4, lean: -4, fx: 3, fy: -28, sa: -1.8, fbx: -10 }]],
  clash: [[9, { ...READY, crouch: 4, lean: 3, fx: 10, fy: -30, sa: -0.8, ffx: 10, fbx: -9 }]],
  clashhigh: [[9, { ...READY, crouch: 4, lean: 3, fx: 10, fy: -34, sa: -1.0, ffx: 10, fbx: -9 }]],
  hurt: [[5, { ...READY, crouch: 3, lean: -6, fx: 5, fy: -21, sa: -0.4, ffx: 6, fbx: -10, hx: -2 }], [9, { ...READY, crouch: 4, lean: -3, fx: 8, fy: -22, sa: -0.9 }]],
  hurtheavy: [[6, { ...READY, crouch: 7, lean: 7, fx: -2, fy: -16, sa: 1.6, ffx: 5, fbx: -11, hy: 2 }], [16, { ...READY, crouch: 6, lean: 2, fx: 5, fy: -19, sa: 0.6, ffx: 7, fbx: -10 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 8, lean: -5, fx: 4, fy: -14, sa: 0.9, ffx: 8, fbx: -9, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 9, lean: -6, fx: 3, fy: -13, sa: 1.0, ffx: 8, fbx: -9, hx: -3 }]],
  death: [[8, { ...READY, crouch: 3, lean: -8, fx: -2, fy: -26, sa: 2.0, ffx: 6, fbx: -10, hx: -3 }], [12, { ...READY, crouch: 9, lean: -2, fx: 4, fy: -12, sa: 1.5, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 14, lean: 10, fx: 11, fy: -2, sa: 0.2, ffx: 9, fbx: -8, hy: 3 }]],
};
