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
  private map: Record<ActionName, number[]> = DEFAULT_PAD;
  private was = new Set<number>(); // buttons down at the last look (to find one newly pressed)

  /** Put the actions on these buttons (the settings' rebinding). */
  rebind(map: Record<ActionName, number[]>): void { this.map = map; }

  held(): number {
    let m = 0;
    for (const p of navigator.getGamepads?.() ?? []) if (p && p.connected) m |= maskFromPad(p.buttons, p.axes, this.map);
    return m;
  }

  /** A button newly pressed since the last call, if any (for rebinding in the settings). */
  takeButton(): number | null {
    let found: number | null = null;
    const now = new Set<number>();
    for (const p of navigator.getGamepads?.() ?? []) if (p && p.connected) p.buttons.forEach((b, i) => { if (b.pressed) { now.add(i); if (!this.was.has(i) && found === null) found = i; } });
    this.was = now;
    return found;
  }
}
