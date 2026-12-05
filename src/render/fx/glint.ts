// The windup tell, written to the pixelfx effect contract: a four-point glint that snaps open and shrinks away.
// Parryable windups glint pale steel; unparryable ones flare red-orange with a hot core and a wider light pool,
// at the attacker's head, in the world, never on the HUD.
import { Lights, sparkle, hex } from "pixelfx";

export const meta = { name: "Windup glint", duration: 0.4, loop: false, size: [48, 48] as [number, number] };

export function create(o: Record<string, unknown>) {
  const danger = !!o.danger, arm = danger ? 12 : 7;
  const c = hex(danger ? "#ff5a32" : "#bcecdc"), tip = hex(danger ? "#fff6c0" : "#eef0f4");
  const lights = new Lights();
  lights.add(0, 0, danger ? 26 : 12, danger ? "#ff5a32" : "#bcecdc", danger ? 0.6 : 0.3, 0.3);
  let t = 0;
  return {
    update(dt: number) { t += dt; lights.update(dt); },
    draw(p: unknown) {
      const k = t < 0.05 ? t / 0.05 : Math.max(0, 1 - (t - 0.05) / 0.3);
      if (k > 0.05) sparkle(p, 0, 0, arm * k, c, tip, danger ? 0.5 : 0.25);
      lights.draw(p);
    },
  };
}
