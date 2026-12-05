// The iron marine: steel morion and cuirass over a navy coat, a round iron shield and a boarding axe. Baked twice:
// with the shield (iron-marine) and after the hook has torn it away (iron-marine-bare).
import { MARINE_ATTACKS as MA } from "../../src/data/attacks.ts";
import { POSTURE } from "../../src/data/combat.ts";

export const costume = {
  mats: {
    skin: ["#f9dcb4", "#eeac7c", "#ba6e4c", "#6c3c2c"],
    coat: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    shirt: ["#2c5a7c", "#24395e", "#1c2440", "#140f1c"],
    pants: ["#2c5a7c", "#24395e", "#1c2440", "#140f1c"],
    boots: ["#3e3e50", "#1c2440", "#140f1c", "#140f1c"],
    hair: ["#3a2218", "#3a2218", "#140f1c", "#140f1c"],
    hat: ["#eef0f4", "#aab2c4", "#6e7290", "#3e3e50"],
    belt: ["#5e3a24", "#3a2218", "#3a2218", "#140f1c"],
  },
  parts: { hat: "morion", coatClosed: true, belt: true, beard: true, bulk: 1.3, bootsHigh: true },
};

export function animsFor(shield) {
  const W = shield ? { weapon: "axe", offWeapon: "shield", sb: 0 } : { weapon: "axe" };
  const READY = { crouch: 4, ...W, fx: 9, fy: -22, sa: -1.0, bx: 10, by: -26, ffx: 8, fbx: -9 };
  const B_WIND = { ...READY, crouch: 6, lean: -4, bx: 2, by: -26, ffx: 9, fbx: -10 };
  const B_HIT = { ...READY, crouch: 5, lean: 7, bx: 18, by: -26, ffx: 13, fbx: -11, toeB: true };
  const A_UP = { ...READY, two: true, crouch: 2, lean: -4, fx: 0, fy: -46, sa: -2.2, ffx: 9, fbx: -8, toeF: true };
  const A_DOWN = { ...READY, two: true, crouch: 9, lean: 7, fx: 17, fy: -14, sa: 0.9, ffx: 13, fbx: -12, toeB: true };
  return {
    idle: [[18, READY], [18, { ...READY, crouch: 5, fy: -21 }], [18, { ...READY, crouch: 6, fy: -21, by: -25 }], [18, { ...READY, crouch: 5 }]],
    walk: [[10, { ...READY, ffx: 10, fbx: -5 }], [10, { ...READY, crouch: 6, ffx: 10, fbx: -3, fby: -6 }], [10, { ...READY, ffx: 8, fbx: -10 }], [10, { ...READY, crouch: 6, ffx: 4, ffy: -6, fbx: -10 }]],
    bash: [[MA.bash.startup, B_WIND], [MA.bash.active, B_HIT], [MA.bash.recovery - 6, { ...B_HIT, lean: 4 }], [6, { ...READY, crouch: 5 }]],
    axe: [[8, { ...A_UP, fy: -40, sa: -1.9 }], [MA.axe.startup - 8, A_UP], [MA.axe.active, A_DOWN], [MA.axe.recovery - 6, { ...A_DOWN, crouch: 10, sa: 1.1 }], [6, { ...READY, crouch: 6 }]],
    guard: [[10, { ...READY, crouch: 6, lean: -2, bx: 12, by: -28 }]],
    guardhit: [[8, { ...READY, crouch: 7, lean: -5, bx: 10, by: -28, fbx: -11 }]],
    parried: [[6, { ...READY, crouch: 3, lean: -7, fx: -2, fy: -34, sa: -2.2, bx: -6, by: -30, ffx: 6, fbx: -12 }], [18, { ...READY, crouch: 6, lean: -4, fx: 3, fy: -28, sa: -1.7, fbx: -11 }]],
    clash: [[9, { ...READY, crouch: 5, lean: 3, fx: 10, fy: -30, sa: -0.7, ffx: 11, fbx: -10 }]],
    clashhigh: [[9, { ...READY, two: true, crouch: 5, lean: 3, fx: 10, fy: -36, sa: -0.9, ffx: 11, fbx: -10 }]],
    hurt: [[5, { ...READY, crouch: 5, lean: -6, fx: 5, fy: -21, sa: 0.3, ffx: 7, fbx: -11, hx: -2 }], [9, { ...READY, crouch: 6, lean: -3, fx: 8, fy: -21, sa: -0.6 }]],
    hurtheavy: [[6, { ...READY, crouch: 9, lean: 7, fx: -2, fy: -16, sa: 1.8, ffx: 5, fbx: -12, hy: 2 }], [16, { ...READY, crouch: 8, lean: 2, fx: 5, fy: -19, sa: 0.8, ffx: 7, fbx: -11 }]],
    stagger: [[POSTURE.staggerFrames / 4, { ...READY, crouch: 10, lean: -5, fx: 4, fy: -14, sa: 1.0, bx: 4, by: -16, ffx: 9, fbx: -10, hx: -2 }], [POSTURE.staggerFrames / 4, { ...READY, crouch: 11, lean: -6, fx: 3, fy: -13, sa: 1.1, bx: 3, by: -15, ffx: 9, fbx: -10, hx: -3 }]],
    death: [[8, { ...READY, crouch: 5, lean: -8, fx: -2, fy: -26, sa: 2.2, ffx: 6, fbx: -11, hx: -3 }], [12, { ...READY, crouch: 11, lean: -2, fx: 4, fy: -12, sa: 1.6, ffx: 8, fbx: -9 }], [40, { ...READY, crouch: 15, lean: 10, fx: 11, fy: -2, sa: 0.2, bx: 8, by: -4, ffx: 9, fbx: -8, hy: 3 }]],
  };
}
export const anims = animsFor(true);
