// Powder blast, written to the pixelfx effect contract: a white flash for two frames, a fireball that cools to
// smoke, staves and sparks thrown out and falling to the deck, a short-lived smoke cap. Flash, fire, smoke, settle.
import { Particles, Lights, Rng, P, PF, sparkle, hex } from "pixelfx";

export const meta = { name: "Powder blast", duration: 1.6, loop: false, size: [128, 96] as [number, number] };

export function create(o: Record<string, unknown>) {
  const R = new Rng(o.seed as number), lights = new Lights(), wood = !!o.woodOnly;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [hex("#fff6c0"), hex("#f8d24a"), hex("#ff5a32"), hex("#8e2434")] });
  for (let i = 0; i < (wood ? 0 : 14); i++) { const a = R.range(Math.PI * 1.05, Math.PI * 1.95); ps.spawn(P.FIRE, R.range(-5, 5), -9, Math.cos(a) * R.range(20, 70), Math.sin(a) * R.range(30, 90), R.range(0.3, 0.6), 0, R.range(3, 6), 0, PF.SMOKES); }
  for (let i = 0; i < (wood ? 0 : 22); i++) { const a = R.range(Math.PI * 1.0, Math.PI * 2.0); ps.spawn(P.SPARK, 0, -9, Math.cos(a) * R.range(80, 240), Math.sin(a) * R.range(80, 240) - 40, R.range(0.3, 0.8)); }
  for (let i = 0; i < (wood ? 14 : 5); i++) ps.spawn(P.GRIT, R.range(-4, 4), -12, R.range(-120, 120), -R.range(120, 220), R.range(0.6, 1.1), hex("#5e3a24"), 2);
  if (!wood) lights.add(0, -10, 48, "#f8d24a", 0.9, 0.35);
  let t = 0;
  return {
    update(dt: number) { t += dt; ps.update(dt); lights.update(dt); },
    draw(p: { disc(x: number, y: number, r: number, c: number, a?: number): void }) {
      if (wood) { /* splinters only */ } else if (t < 0.035) p.disc(0, -10, 18, hex("#fff6c0"), 1);
      else if (t < 0.09) { p.disc(0, -10, 16, hex("#f8d24a"), 1); sparkle(p, 0, -10, 14, hex("#fff6c0"), hex("#f8d24a"), 0.6); }
      ps.draw(p);
      lights.draw(p);
    },
  };
}
