// A storm boarding (the storm node of a sea): the deck heaves both ways in a slow swell, lightning strikes a masthead
// after a flicker of warning (bringing down that mast's yard, or setting off a barrel near its foot), and now and then
// a slung crate's rope snaps with the usual shadow on the deck. Everything rolls on the world PRNG.
import { int, next } from "./rng.ts";
import { STORM } from "../data/combat.ts";
import { cutYard, cutRope, ignite } from "./props.ts";
import type { World } from "./types.ts";

export function stepStorm(w: World): void {
  const s = w.storm;
  if (!s || w.phase === "board") return;
  s.t++;
  // the swell: the trim swings slowly from one end to the other
  w.heel.target = Math.sin((s.t / STORM.swellPeriod) * Math.PI * 2) * STORM.swell;
  // lightning: a flicker of warning, then the strike at a masthead
  if (s.boltIn > 0 && --s.boltIn === STORM.flicker) {
    const masts = w.yards.length ? [...new Set(w.yards.map((y) => y.mastX))] : [Math.round((w.level.left + w.level.right) / 2)];
    s.boltX = masts[int(w.rng, 0, masts.length - 1)]!;
    w.events.push({ t: "flicker", x: s.boltX });
  }
  if (s.boltIn === 0) {
    const x = s.boltX, top = w.yards.find((y) => y.mastX === x && y.state === "up");
    w.events.push({ t: "lightning", x, y: top ? top.mastTop : 40 });
    if (top && next(w.rng) < STORM.dropsYard) cutYard(w, top, STORM.yardWarn, "storm"); // the struck mast's yard comes down
    else { const b = w.barrels.find((r) => r.alive && r.fuse === 0 && Math.abs(r.x - x) < 90); if (b) ignite(b, STORM.fuse); }
    s.boltIn = int(w.rng, STORM.boltEvery[0], STORM.boltEvery[1]);
  }
  // a rope parts in the wind
  if (--s.snapIn <= 0) {
    const slings = w.cargo.filter((c) => c.state === "hanging");
    if (slings.length) cutRope(w, slings[int(w.rng, 0, slings.length - 1)]!);
    s.snapIn = int(w.rng, STORM.snapEvery[0], STORM.snapEvery[1]);
  }
}

export function startStorm(w: World): void {
  w.storm = { t: 0, boltIn: int(w.rng, STORM.boltEvery[0], STORM.boltEvery[1]), boltX: 0, snapIn: int(w.rng, STORM.snapEvery[0], STORM.snapEvery[1]) };
}
