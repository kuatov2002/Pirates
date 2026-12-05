// A monastery novice: green habit of the skerry cloisters, rope belt, shaved crown, a flail. The whirl spins the ball overhead, a ring of
// blur the hero can read from across the deck; the slam winds the ball high behind and brings it straight down.
import { NOVICE_ATTACKS as NA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#80ae5e", "#3e6e46", "#1e3c2e", "#140f1c"],
    shirt: ["#80ae5e", "#3e6e46", "#1e3c2e", "#140f1c"],
    pants: ["#8c5c34", "#5e3a24", "#3a2218", "#3a2218"],
    boots: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
    hair: ["#ba6e4c", "#ba6e4c", "#6c3c2c", "#6c3c2c"],
    belt: ["#e2bc7c", "#ba864a", "#8c5c34", "#5e3a24"],
  },
  parts: { coatClosed: true, belt: true, tails: 1.0, bulk: 1.1 },
};

const W = { weapon: "flail" };
const READY = { crouch: 3, ...W, fx: 10, fy: -24, sa: 1.2, bx: 6, by: -20, ffx: 7, fbx: -8 };
const spin = Array.from({ length: 6 }, (_, i) => [7, { ...READY, crouch: 4, lean: 2, fx: 4, fy: -42, sa: -Math.PI / 2 + (i * Math.PI) / 3, bx: -4, by: -30, ffx: 10, fbx: -8 }]);
const SL_WIND = { ...READY, crouch: 2, lean: -5, fx: 0, fy: -44, sa: -2.4, bx: -6, by: -32, ffx: 9, fbx: -8, toeF: true };
const SL_HIT = { ...READY, crouch: 9, lean: 7, fx: 16, fy: -14, sa: 0.9, bx: 4, by: -20, ffx: 12, fbx: -11, toeB: true };

export const anims = {
  idle: [[18, READY], [18, { ...READY, crouch: 4, fy: -23, sa: 1.3 }], [18, { ...READY, crouch: 5, fy: -23, sa: 1.4 }], [18, { ...READY, crouch: 4, sa: 1.3 }]],
  walk: [[8, { ...READY, ffx: 10, fbx: -5 }], [8, { ...READY, crouch: 5, ffx: 10, fbx: -3, fby: -6 }], [8, { ...READY, ffx: 8, fbx: -9 }], [8, { ...READY, crouch: 5, ffx: 4, ffy: -6, fbx: -9 }]],
  // the whirl circles the ball at head height from its first frame: a ring of iron, unlike the slam's single raise
  whirl: [...spin.map(([, pose]) => [5, pose]), ...spin, [NA.whirl.recovery, { ...READY, crouch: 6, sa: 1.4 }]],
  slam: [[NA.slam.startup, SL_WIND], [NA.slam.active, SL_HIT], [NA.slam.recovery - 6, { ...SL_HIT, crouch: 10, sa: 1.2 }], [6, { ...READY, crouch: 5 }]],
  guard: [[10, { ...READY, crouch: 5, lean: -2, fx: 9, fy: -32, sa: -1.2 }]],
  guardhit: [[8, { ...READY, crouch: 6, lean: -5, fx: 7, fy: -31, sa: -1.4, fbx: -11 }]],
  parried: [[6, { ...READY, crouch: 2, lean: -7, fx: -2, fy: -36, sa: -2.2, ffx: 6, fbx: -12 }], [18, { ...READY, crouch: 5, lean: -4, fx: 3, fy: -30, sa: -1.6, fbx: -11 }]],
  clash: [[9, { ...READY, crouch: 5, lean: 3, fx: 10, fy: -31, sa: -0.6, ffx: 11, fbx: -10 }]],
  clashhigh: [[9, { ...READY, crouch: 5, lean: 3, fx: 10, fy: -35, sa: -0.8, ffx: 11, fbx: -10 }]],
  hurt: [[5, { ...READY, crouch: 4, lean: -6, fx: 5, fy: -22, sa: 1.6, ffx: 7, fbx: -11, hx: -2 }], [9, { ...READY, crouch: 5, lean: -3, fx: 8, fy: -23, sa: 1.3 }]],
  hurtheavy: [[6, { ...READY, crouch: 8, lean: 7, fx: -2, fy: -16, sa: 2.2, ffx: 5, fbx: -12, hy: 2 }], [16, { ...READY, crouch: 7, lean: 2, fx: 5, fy: -19, sa: 1.6, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 9, lean: -5, fx: 4, fy: -14, sa: 1.5, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 10, lean: -6, fx: 3, fy: -13, sa: 1.55, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...READY, crouch: 4, lean: -8, fx: -2, fy: -26, sa: 2.3, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.7, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.4, ffx: 9, fbx: -8, hy: 3 }]],
};
