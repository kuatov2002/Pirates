// The abbot of the fog monastery, captain of the Skerries flagship: a broad cream habit to the ankles under a gold
// stole (warm, unlike any steel his crew or the marines wear), a tall mitre of cream and gold, a long staff. The censer swings on its chain round him, before and behind by
// turns; the vault is the staff planted ahead, the body sprung up over it tucked, and the staff brought down as he
// lands: the plant, low and forward, is the read.
import { ABBOT_ATTACKS as BA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#fff6c0", "#e2bc7c", "#ba864a", "#5e3a24"],
    shirt: ["#fff6c0", "#e2bc7c", "#ba864a", "#5e3a24"],
    pants: ["#e2bc7c", "#ba864a", "#8c5c34", "#3a2218"],
    boots: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
    hair: ["#aab2c4", "#6e7290", "#3e3e50", "#1c2440"],
    hat: ["#fff6c0", "#f8d24a", "#c89428", "#6c4c14"],
    belt: ["#f8d24a", "#c89428", "#c89428", "#6c4c14"],
    sash: ["#f8d24a", "#c89428", "#c89428", "#6c4c14"],
    gold: ["#fff6c0", "#f8d24a", "#c89428", "#6c4c14"],
  },
  parts: { hat: "mitre", coatClosed: true, sash: true, belt: true, cuffs: "gold", tails: 1.5, bulk: 1.3, beard: true },
};

const W = { weapon: "staff" };
const READY = { crouch: 3, ...W, fx: 11, fy: -23, sa: -1.25, bx: 5, by: -21, ffx: 7, fbx: -8 };
const J_WIND = { ...READY, crouch: 5, lean: -4, fx: -1, fy: -26, sa: -0.15, bx: -8, by: -27, ffx: 8, fbx: -9 };
const J_HIT = { ...READY, crouch: 6, lean: 7, fx: 22, fy: -26, sa: 0.0, bx: 4, by: -27, ffx: 13, fbx: -11, toeB: true };
// the censer: drawn back on its chain, then round, before him and behind by turns
const C = { weapon: "censer" };
const CS_WIND = { ...READY, ...C, crouch: 5, lean: -3, fx: -9, fy: -19, sa: 2.7, bx: 7, by: -22, armsFront: true, ffx: 9, fbx: -9 };
const CS_A = { ...READY, ...C, crouch: 5, lean: 4, fx: 21, fy: -24, sa: 0.1, bx: -8, by: -25, ffx: 10, fbx: -9 };
const CS_B = { ...READY, ...C, crouch: 6, lean: -2, fx: -16, fy: -25, sa: 3.1, bx: 8, by: -25, armsFront: true, turn: 1.1, ffx: 9, fbx: -10 };
const CS_OVER = { ...READY, ...C, crouch: 4, lean: 1, fx: 3, fy: -40, sa: -1.6, bx: 2, by: -30, ffx: 9, fbx: -9 }; // over his head, between the passes
const CS_LOW = { ...READY, ...C, crouch: 6, lean: 2, fx: 6, fy: -10, sa: 1.5, bx: 4, by: -22, ffx: 9, fbx: -9 }; // low under, on the way round
// the vault: the staff planted low ahead, the body up over it tucked, the staff down on the landing
const V_PLANT = { ...READY, two: true, crouch: 11, lean: 7, fx: 16, fy: -8, sa: 1.25, bx: 8, by: -12, ffx: 11, fbx: -11 };
const V_UP = { ...READY, weapon: undefined, two: false, y: -3, crouch: 0, lean: 6, fx: 10, fy: -26, sa: 0, bx: 6, by: -28, ffx: 4, ffy: -8, fbx: -6, fby: -4 }; // up off the planted staff, both hands still on its head
const V_TUCK = { ...READY, two: true, y: -4, crouch: 2, lean: -2, fx: 4, fy: -30, sa: -0.2, bx: -6, by: -30, ffx: 7, ffy: -12, fbx: -2, fby: -12 }; // over the top, knees up, the staff caught up across him
const V_LAND = { ...READY, two: true, crouch: 9, lean: -3, fx: 2, fy: -40, sa: -1.7, ffx: 9, fbx: -9 };
const V_HIT = { ...READY, two: true, crouch: 10, lean: 8, fx: 20, fy: -16, sa: 0.45, ffx: 13, fbx: -11, toeB: true };
const flight = BA.vault.startup - BA.vault.leap.at - 6;

export const anims = {
  idle: [[20, READY], [20, { ...READY, crouch: 4, fy: -22 }], [20, { ...READY, crouch: 4, fy: -22, sa: -1.15 }], [20, READY]],
  walk: [[8, { ...READY, ffx: 11, fbx: -6 }], [8, { ...READY, crouch: 4, ffx: 11, fbx: -3, fby: -5 }], [8, { ...READY, ffx: 9, fbx: -9 }], [8, { ...READY, crouch: 4, ffx: 6, ffy: -5, fbx: -9 }]],
  jab: [[BA.jab.startup, J_WIND], [BA.jab.active, J_HIT], [BA.jab.recovery - 5, { ...J_HIT, crouch: 5, fx: 18 }], [5, READY]],
  // the windup: the censer swung back, low under and over on its chain, gathering (the read); then each pass goes
  // out before him, over his head and round behind
  censer: [[9, CS_LOW], [9, CS_WIND], [BA.censer.startup - 18, CS_OVER], ...Array.from({ length: Math.ceil(BA.censer.active / BA.censer.rehit) }, () => [[4, CS_A], [3, CS_OVER], [4, CS_B]]).flat(), [BA.censer.recovery, { ...CS_A, crouch: 5, lean: 1, fx: 14, fy: -20, sa: 0.9 }]],
  vault: [[BA.vault.leap.at, V_PLANT], [Math.floor(flight / 2), V_UP], [flight - Math.floor(flight / 2), V_TUCK], [6, V_LAND], [BA.vault.active, V_HIT], [BA.vault.recovery, { ...V_HIT, crouch: 9, lean: 5, fy: -14 }]],
  guard: [[10, { ...READY, crouch: 5, lean: -1, fx: 12, fy: -32, sa: -1.55, bx: 6, by: -30 }]],
  guardhit: [[8, { ...READY, crouch: 6, lean: -4, fx: 9, fy: -31, sa: -1.6, bx: 5, by: -29, fbx: -10 }]],
  parried: [[6, { ...READY, crouch: 2, lean: -7, fx: -2, fy: -38, sa: -2.2, bx: -8, by: -32, ffx: 6, fbx: -11 }], [18, { ...READY, crouch: 5, lean: -4, fx: 4, fy: -30, sa: -1.9, bx: -6, by: -28, fbx: -11 }]],
  clash: [[9, { ...READY, crouch: 4, lean: 3, fx: 9, fy: -31, sa: -0.6, bx: 4, by: -30, ffx: 11, fbx: -9 }]],
  clashhigh: [[9, { ...READY, crouch: 4, lean: 3, fx: 9, fy: -35, sa: -0.8, bx: 4, by: -33, ffx: 11, fbx: -9 }]],
  hurt: [[5, { ...READY, crouch: 4, lean: -6, fx: 6, fy: -20, sa: -0.6, bx: 2, by: -32, ffx: 7, fbx: -10, hx: -2 }], [9, { ...READY, crouch: 5, lean: -3, fx: 10, fy: -22, sa: -1.0, ffx: 8, fbx: -9 }]],
  hurtheavy: [[6, { ...READY, crouch: 7, lean: 7, fx: -3, fy: -16, sa: 1.6, bx: -6, by: -22, ffx: 5, fbx: -12, hy: 2 }], [16, { ...READY, crouch: 6, lean: 2, fx: 5, fy: -18, sa: 0.4, bx: -4, by: -24, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 9, lean: -5, fx: 3, fy: -12, sa: 1.4, bx: -2, by: -18, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 10, lean: -6, fx: 2, fy: -11, sa: 1.5, bx: -3, by: -17, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...READY, crouch: 4, lean: -8, fx: -2, fy: -27, sa: 2.2, bx: -7, by: -33, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 10, lean: -2, fx: 4, fy: -12, sa: 1.6, bx: -3, by: -15, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.1, bx: 6, by: -4, ffx: 9, fbx: -8, hy: 3 }]],
};
