import { SHAKE } from "../data/combat.ts";

/** Trauma model: offset = maxPx * scale * trauma^2. Small shakes move only vertically, big ones on both axes. */
export function shakeOffset(trauma: number, phase: number, scale: number, kickX: number): { x: number; y: number } {
  const mag = SHAKE.maxPx * scale * trauma * trauma, big = trauma > 0.45;
  return {
    x: Math.round((big ? Math.sin(phase * 1.9) * mag : 0) + kickX * scale),
    y: Math.round(Math.cos(phase * 2.7) * mag),
  };
}
