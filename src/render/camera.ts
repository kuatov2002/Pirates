// Camera over a world wider than the screen: follows the player with a lead in the facing direction, eases
// toward it, never leaves the world, and always lands on whole pixels. The G1 deck is exactly one screen wide,
// so there the camera rests at 0; ships (G3) are wider.
export interface Camera { x: number; y: number }

export const CAMERA = { lead: 36, ease: 0.12, verticalEase: 0.06 } as const;

export function stepCamera(c: Camera, target: { x: number; y: number; facing: number }, world: { w: number; h: number }, view: { w: number; h: number }): void {
  const tx = target.x + target.facing * CAMERA.lead - view.w / 2;
  const ty = target.y - view.h * 0.62;
  c.x += (tx - c.x) * CAMERA.ease;
  c.y += (ty - c.y) * CAMERA.verticalEase; // vertical follows weakly, so height reads as height
  c.x = Math.max(0, Math.min(world.w - view.w, c.x));
  c.y = Math.max(0, Math.min(world.h - view.h, c.y));
}

/** The offset to draw the world with: whole pixels only. */
export const cameraOffset = (c: Camera) => ({ x: -Math.round(c.x) || 0, y: -Math.round(c.y) || 0 });
