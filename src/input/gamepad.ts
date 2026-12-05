import { A, type ActionName } from "../sim/actions.ts";

// Standard-mapping gamepad buttons and the stick, folded into the same action mask as the keyboard. Polled per sim step.
export const DEFAULT_PAD: Record<ActionName, number[]> = {
  left: [14], right: [15], up: [12], down: [13],
  jump: [0], light: [2], heavy: [3], parry: [4, 6], shoot: [7], hook: [5], pause: [9],
};
const DEAD = 0.35;

export function maskFromPad(buttons: readonly { pressed: boolean }[], axes: readonly number[], map: Record<ActionName, number[]> = DEFAULT_PAD): number {
  let m = 0;
  for (const [name, ids] of Object.entries(map) as [ActionName, number[]][]) if (ids.some((i) => buttons[i]?.pressed)) m |= A[name];
  const x = axes[0] ?? 0, y = axes[1] ?? 0;
  if (x < -DEAD) m |= A.left;
  if (x > DEAD) m |= A.right;
  if (y < -DEAD - 0.2) m |= A.up;
  if (y > DEAD + 0.2) m |= A.down;
  return m;
}

export class Gamepad {
  held(): number {
    let m = 0;
    for (const p of navigator.getGamepads?.() ?? []) if (p && p.connected) m |= maskFromPad(p.buttons, p.axes);
    return m;
  }
}
