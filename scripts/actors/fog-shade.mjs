// The fog shade: a drowned sailor, sea-pale skin, rags dark with weed, hair hanging wet, a fish knife. Hunched,
// leaning forward: a silhouette unlike any living crewman. The vanish folds him down into the fog.
import { SHADE_ATTACKS as SA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#bcecdc", "#6cc4c4", "#3a8aa2", "#2c5a7c"],
    coat: ["#3e6e46", "#1e3c2e", "#1e3c2e", "#140f1c"],
    shirt: ["#6cc4c4", "#3a8aa2", "#2c5a7c", "#24395e"],
    pants: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    boots: ["#2c5a7c", "#24395e", "#1c2440", "#140f1c"],
    hair: ["#80ae5e", "#3e6e46", "#1e3c2e", "#140f1c"],
    belt: ["#3e6e46", "#1e3c2e", "#1e3c2e", "#140f1c"],
  },
  parts: { belt: true, tails: 0.9, bulk: 0.95 },
};

const W = { weapon: "dagger" };
const READY = { crouch: 6, lean: 6, ...W, fx: 12, fy: -22, sa: 0.3, bx: 8, by: -18, ffx: 8, fbx: -9, hy: 2 };
const C_WIND = { ...READY, crouch: 5, lean: 1, fx: -2, fy: -32, sa: -2.3, ffx: 9, fbx: -9 };
const C_HIT = { ...READY, crouch: 7, lean: 8, fx: 18, fy: -22, sa: 0.5, ffx: 12, fbx: -11, toeB: true };
const B_COCK = { ...READY, crouch: 7, lean: 2, fx: 0, fy: -26, sa: 0, bx: 12, by: -26, armsFront: true, ffx: 10, fbx: -9 };
const B_STAB = { ...READY, crouch: 7, lean: 9, fx: 20, fy: -24, sa: 0, bx: -6, by: -22, ffx: 14, fbx: -12, toeB: true };

export const anims = {
  idle: [[20, READY], [20, { ...READY, crouch: 7, fy: -21 }], [20, { ...READY, crouch: 8, fy: -21, hy: 3 }], [20, { ...READY, crouch: 7 }]],
  walk: [[10, { ...READY, ffx: 10, fbx: -5 }], [10, { ...READY, crouch: 8, ffx: 10, fbx: -3, fby: -6 }], [10, { ...READY, ffx: 8, fbx: -9 }], [10, { ...READY, crouch: 8, ffx: 4, ffy: -6, fbx: -9 }]],
  claw: [[SA.claw.startup, C_WIND], [SA.claw.active, C_HIT], [SA.claw.recovery - 5, { ...C_HIT, crouch: 8, sa: 0.9 }], [5, { ...READY, crouch: 7 }]],
  vanish: [[8, { ...READY, crouch: 10, lean: 9, fx: 4, fy: -14, bx: -4, by: -14, armsFront: true }], [SA.vanish.startup - 6, { ...READY, crouch: 14, lean: 12, fx: 2, fy: -8, bx: -2, by: -8, armsFront: true }]],
  backstab: [[SA.backstab.startup, B_COCK], [SA.backstab.active, B_STAB], [SA.backstab.recovery - 5, { ...B_STAB, crouch: 8 }], [5, { ...READY, crouch: 7 }]],
  guard: [[10, { ...READY, crouch: 7, lean: 2, fx: 10, fy: -30, sa: -1.3 }]],
  guardhit: [[8, { ...READY, crouch: 8, lean: -3, fx: 8, fy: -29, sa: -1.5, fbx: -11 }]],
  parried: [[6, { ...READY, crouch: 4, lean: -6, fx: -2, fy: -34, sa: -2.2, ffx: 6, fbx: -12 }], [18, { ...READY, crouch: 7, lean: -2, fx: 3, fy: -28, sa: -1.6, fbx: -11 }]],
  clash: [[9, { ...READY, crouch: 6, lean: 4, fx: 12, fy: -30, sa: -0.6, ffx: 11, fbx: -10 }]],
  clashhigh: [[9, { ...READY, crouch: 6, lean: 4, fx: 12, fy: -34, sa: -0.8, ffx: 11, fbx: -10 }]],
  hurt: [[5, { ...READY, crouch: 6, lean: -4, fx: 5, fy: -20, sa: 1.2, ffx: 7, fbx: -11, hx: -2 }], [9, { ...READY, crouch: 7, lean: 1, fx: 8, fy: -21, sa: 0.6 }]],
  hurtheavy: [[6, { ...READY, crouch: 9, lean: 9, fx: -2, fy: -14, sa: 2.2, ffx: 5, fbx: -12, hy: 3 }], [16, { ...READY, crouch: 8, lean: 4, fx: 5, fy: -18, sa: 1.4, ffx: 7, fbx: -11 }]],
  stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 11, lean: -3, fx: 4, fy: -13, sa: 1.4, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 12, lean: -4, fx: 3, fy: -12, sa: 1.5, ffx: 9, fbx: -10, hx: -3 }]],
  death: [[8, { ...READY, crouch: 6, lean: -6, fx: -2, fy: -24, sa: 2.3, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 11, lean: 0, fx: 4, fy: -11, sa: 1.7, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 11, fx: 11, fy: -2, sa: 0.4, ffx: 9, fbx: -8, hy: 3 }]],
};
