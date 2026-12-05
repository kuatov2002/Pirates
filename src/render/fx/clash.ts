// A compact steel-on-steel clash for the 40 px fighters, written to the pixelfx effect contract (create(o) with
// update/draw, seeded, local space, floor at y = 0). pixelfx's own impacts/parry is drawn for a showcase and buries
// both bodies for most of a 9-frame hitstop; this one keeps the poses readable: a two-frame white star at the blades,
// a thin ring that breaks, a fan of sparks that falls to the deck.
import { Particles, Lights, Rng, P, sparkle, hex } from "pixelfx";

export const meta = { name: "Deck clash", duration: 0.8, loop: false, size: [96, 72] as [number, number] };

export function create(o: Record<string, unknown>) {
  const pal = (o.palette as string[]).map(hex) as [number, number, number, number, number, number, number], h = (o.height as number) ?? 30, big = (o.big as number) ?? 1;
  const R = new Rng(o.seed as number), lights = new Lights();
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [pal[6], pal[5], pal[4], pal[2]] });
  const n = Math.round(14 * big);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + R.range(-1.25, 1.25), sp = R.range(70, 190) * big;
    ps.spawn(P.SPARK, 0, -h, Math.cos(a) * sp, Math.sin(a) * sp - 30, R.range(0.25, 0.55));
  }
  lights.add(0, -h, 20 * big, o.palette ? (o.palette as string[])[4] : "#f8d24a", 0.45, 0.22);
  let t = 0;
  return {
    update(dt: number) { t += dt; ps.update(dt); lights.update(dt); },
    draw(p: { ring(x: number, y: number, r: number, w: number, c: number, a?: number): void; line(x0: number, y0: number, x1: number, y1: number, c: number, a?: number): void }) {
      // the finisher draws one clean slice through the body for its first frames
      if (o.slice && t < 0.08) { p.line(-34, -h + 3, 34, -h - 3, pal[6]); p.line(-30, -h + 4, 30, -h - 2, pal[4]); }
      if (t < 0.12) sparkle(p, 0, -h, (t < 0.04 ? 9 : 9 - (t - 0.04) * 75) * big, pal[5], pal[6], 0.35);
      if (t > 0.02 && t < 0.26) {
        const u = (t - 0.02) / 0.24;
        p.ring(0, -h, 3 + u * 13 * big, 1, u < 0.5 ? pal[6] : pal[4], 1 - u);
      }
      ps.draw(p);
      lights.draw(p);
    },
  };
}
