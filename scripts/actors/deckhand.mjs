// The deckhand: a merchant sailor with a boathook. Knitted cap, slate-blue smock, rolled canvas trousers.
// Two attacks with opposite answers: the poke at hook's length (parry it) and the low sweep (jump it).
import { DECKHAND_ATTACKS as DA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#aab2c4", "#6e7290", "#3e3e50", "#1c2440"],
    shirt: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    pants: ["#e2bc7c", "#ba864a", "#8c5c34", "#5e3a24"],
    boots: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
    hair: ["#e2bc7c", "#ba864a", "#8c5c34", "#5e3a24"],
    hat: ["#3a8aa2", "#2c5a7c", "#24395e", "#1c2440"],
    belt: ["#8c5c34", "#5e3a24", "#3a2218", "#3a2218"],
  },
  parts: { hat: "cap", belt: true, bulk: 1.12 },
};

const W = { weapon: "boathook", two: true };
const READY = { crouch: 4, ...W, fx: 12, fy: -24, sa: -0.12, ffx: 8, fbx: -9 };

const P_PULL = { ...READY, crouch: 6, lean: -5, fx: 0, fy: -26, sa: -0.05, ffx: 9, fbx: -10 };
const P_LUNGE = { ...READY, crouch: 7, lean: 7, fx: 21, fy: -25, sa: 0, ffx: 15, fbx: -13, toeB: true };
const S_COIL = { ...READY, crouch: 9, lean: -4, fx: -3, fy: -17, sa: 2.85, ffx: 10, fbx: -9, turn: 1.1 };
const S_SWEEP = { ...READY, crouch: 11, lean: 8, fx: 17, fy: -9, sa: 0.22, ffx: 15, fbx: -12, toeB: true };

export const anims = {
  idle: [[16, READY], [16, { ...READY, crouch: 5, fy: -23 }], [16, { ...READY, crouch: 6, fy: -23, sa: -0.08 }], [16, { ...READY, crouch: 5 }]],
  walk: [[8, { ...READY, ffx: 11, fbx: -6 }], [8, { ...READY, crouch: 6, ffx: 11, fbx: -3, fby: -6 }], [8, { ...READY, ffx: 9, fbx: -10 }], [8, { ...READY, crouch: 6, ffx: 5, ffy: -6, fbx: -10 }]],
  poke: [[DA.poke.startup, P_PULL], [DA.poke.active, P_LUNGE], [DA.poke.recovery - 6, { ...P_LUNGE, crouch: 8, fx: 19 }], [6, { ...READY, crouch: 6 }]],
  sweep: [[DA.sweep.startup, S_COIL], [DA.sweep.active, S_SWEEP], [DA.sweep.recovery - 8, { ...S_SWEEP, crouch: 10, fx: 15, sa: 0.45 }], [8, { ...READY, crouch: 7 }]],
  // the hook goes up for the lashing over the hero: a tall, slow reach that reads from across the deck
  hookcut: [[DA.hookcut.startup, { ...READY, crouch: 1, lean: -3, fx: 8, fy: -38, sa: -1.25, ffx: 8, fbx: -8, toeF: true }], [DA.hookcut.active + 6, { ...READY, crouch: 3, lean: -1, fx: 10, fy: -44, sa: -1.0, ffx: 8, fbx: -8 }], [DA.hookcut.recovery - 6, { ...READY, crouch: 5, fx: 10, fy: -30, sa: -0.7 }]],
  guard: [[10, { ...READY, crouch: 6, lean: -2, fx: 10, fy: -30, sa: -1.2 }]],
  guardhit: [[8, { ...READY, crouch: 7, lean: -5, fx: 8, fy: -29, sa: -1.35, fbx: -11 }]],
  parried: [[6, { ...READY, crouch: 3, lean: -7, fx: 0, fy: -36, sa: -2.0, ffx: 6, fbx: -12 }], [18, { ...READY, crouch: 6, lean: -4, fx: 4, fy: -30, sa: -1.6, fbx: -11 }]],
  clash: [[9, { ...READY, crouch: 5, lean: 3, fx: 10, fy: -30, sa: -0.45, ffx: 11, fbx: -10 }]],
  clashhigh: [[9, { ...READY, crouch: 5, lean: 3, fx: 10, fy: -34, sa: -0.7, ffx: 11, fbx: -10 }]],
  hurt: [[5, { ...READY, crouch: 5, lean: -6, fx: 5, fy: -22, sa: 0.7, ffx: 7, fbx: -11, hx: -2 }], [9, { ...READY, crouch: 6, lean: -3, fx: 9, fy: -23, sa: 0.2 }]],
  hurtheavy: [[6, { ...READY, crouch: 8, lean: 7, fx: -2, fy: -16, sa: 2.2, ffx: 5, fbx: -12, hy: 2 }], [16, { ...READY, crouch: 7, lean: 2, fx: 5, fy: -19, sa: 1.2, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 10, lean: -5, fx: 4, fy: -14, sa: 1.2, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 11, lean: -6, fx: 3, fy: -13, sa: 1.35, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...READY, crouch: 4, lean: -8, fx: -2, fy: -26, sa: 2.4, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.7, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.1, ffx: 9, fbx: -8, hy: 3 }]],
};
