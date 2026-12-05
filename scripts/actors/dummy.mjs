// The sparring dummy on the hero's own deck: a straw man stuffed into burlap, a sack hood for a head, a stick lashed
// to one arm, his legs one post. He does not walk; his stick arm comes round slow and plain (the pell), so the guard
// and the parry can be learned on him, and he sags and falls like a man when his posture goes.
import { DUMMY_ATTACKS as DA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#e2bc7c", "#ba864a", "#8c5c34", "#5e3a24"],
    coat: ["#ba864a", "#8c5c34", "#5e3a24", "#3a2218"],
    shirt: ["#e2bc7c", "#ba864a", "#8c5c34", "#5e3a24"],
    pants: ["#8c5c34", "#5e3a24", "#3a2218", "#140f1c"],
    boots: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
    hair: ["#f8d24a", "#c89428", "#c89428", "#6c4c14"],
    hat: ["#ba864a", "#8c5c34", "#5e3a24", "#3a2218"],
    belt: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
  },
  parts: { hat: "hood", belt: true, bulk: 1.15 },
};

const W = { weapon: "staff" };
// his legs are the post: feet together, never a step
const POST = { crouch: 0, ...W, fx: 10, fy: -24, sa: -0.6, bx: -8, by: -26, ffx: 1, fbx: -1 };
const P_BACK = { ...POST, lean: -3, fx: -6, fy: -34, sa: -2.5 };
const P_ROUND = { ...POST, lean: 4, fx: 18, fy: -26, sa: 0.2, bx: -10, by: -24 };

export const anims = {
  idle: [[30, POST], [30, { ...POST, fy: -23, sa: -0.5 }]],
  walk: [[30, POST]],
  pell: [[DA.pell.startup, P_BACK], [DA.pell.active, P_ROUND], [DA.pell.recovery, { ...P_ROUND, fx: 14, fy: -18, sa: 0.8 }]],
  guard: [[10, { ...POST, fx: 12, fy: -32, sa: -1.3 }]],
  guardhit: [[8, { ...POST, lean: -4, fx: 9, fy: -31, sa: -1.5 }]],
  parried: [[6, { ...POST, lean: -7, fx: -2, fy: -36, sa: -2.4 }], [18, { ...POST, lean: -4, fx: 4, fy: -30, sa: -1.9 }]],
  clash: [[9, { ...POST, lean: 3, fx: 9, fy: -30, sa: -0.5 }]],
  clashhigh: [[9, { ...POST, lean: 3, fx: 9, fy: -34, sa: -0.7 }]],
  hurt: [[5, { ...POST, lean: -6, fx: 6, fy: -20, sa: 1.1, hx: -2 }], [9, { ...POST, lean: -3, fx: 9, fy: -22, sa: 0.5 }]],
  hurtheavy: [[6, { ...POST, lean: -9, fx: -3, fy: -16, sa: 2.3, hy: 2 }], [16, { ...POST, lean: -4, fx: 5, fy: -18, sa: 1.4 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...POST, crouch: 6, lean: -8, fx: 3, fy: -13, sa: 1.4, hx: -2 }], [POSTURE.staggerFrames / 4, { ...POST, crouch: 7, lean: -9, fx: 2, fy: -12, sa: 1.5, hx: -3 }]],
  death: [[8, { ...POST, lean: -10, fx: -2, fy: -27, sa: 2.6, hx: -3 }], [12, { ...POST, crouch: 8, lean: -6, fx: 4, fy: -12, sa: 1.8 }], [40, { ...POST, crouch: 14, lean: 10, fx: 11, fy: -2, sa: 0.2, hy: 3 }]],
};
