// pixelfx effects recoloured to the game palette, spawned from sim events and composited in two passes per layer:
// colour over the scene, then light added with "lighter". Effects advance on sim steps; during hitstop the presenter
// runs them at half speed so the clash still moves while the bodies hold.
import { createFrame, createFx, Particles, Rng, P, type Frame, type FxInstance, type FxModule } from "pixelfx";
import * as slash from "pixelfx/fx/melee/sword-slash";
import * as thrust from "pixelfx/fx/melee/thrust";
import * as hitSpark from "pixelfx/fx/impacts/hit-spark";
import * as bulletImpact from "pixelfx/fx/impacts/bullet-impact";
import * as muzzle from "pixelfx/fx/projectiles/muzzle-pistol";
import * as splashFx from "pixelfx/fx/water/splash";
import * as burningFx from "pixelfx/fx/status/burning";
import * as bleedingFx from "pixelfx/fx/status/bleeding";
import { W, H } from "./screen.ts";
import * as clash from "./fx/clash.ts";
import * as glint from "./fx/glint.ts";
import * as blastFx from "./fx/blast.ts";

export const RAMPS = {
  steel: ["#1c2440", "#24395e", "#3e3e50", "#6e7290", "#aab2c4", "#eef0f4", "#fff6c0"],
  gold: ["#3a2218", "#6c4c14", "#c89428", "#e2bc7c", "#f8d24a", "#fff6c0", "#eef0f4"],
  warm: ["#4a1426", "#8e2434", "#d23c3c", "#c89428", "#f8d24a", "#fff6c0", "#eef0f4"],
  blood: ["#4a1426", "#4a1426", "#8e2434", "#d23c3c", "#d23c3c", "#f8d24a", "#fff6c0"],
  danger: ["#4a1426", "#8e2434", "#d23c3c", "#ff5a32", "#ff5a32", "#fff6c0", "#fff6c0"],
  sparks: ["#fff6c0", "#f8d24a", "#c89428", "#d23c3c"],
  smoke: ["#3e3e50", "#6e7290", "#aab2c4", "#aab2c4", "#eef0f4", "#eef0f4", "#eef0f4"],
  brass: ["#6c4c14", "#c89428", "#f8d24a", "#fff6c0"],
  ink: ["#140f1c", "#fff6c0"],
};

/** Dust kicked up by feet: a few soft puffs rolling along the floor. */
const dust: FxModule & { create(o: Record<string, unknown>): { update(dt: number): void; draw(p: unknown): void } } = {
  meta: { duration: 0.7, loop: false, size: [64, 24] },
  create(o) {
    const R = new Rng(o.seed as number), ps = new Particles({ rng: R, ground: () => 0 });
    const n = (o.count as number) ?? 4, dir = (o.dir as number) ?? 0, cols = [0xffaab2c4, 0xffe2bc7c] as const;
    for (let i = 0; i < n; i++) {
      const side = dir === 0 ? (i % 2 ? 1 : -1) : -dir;
      ps.spawn(P.DUST, side * R.range(1, 4), -1, side * R.range(18, 46), -R.range(4, 16), R.range(0.3, 0.6), cols[i % 2], R.range(2, 3.5));
    }
    return { update: (dt: number) => ps.update(dt), draw: (p: unknown) => ps.draw(p) };
  },
};

interface Live { fx: FxInstance; layer: "back" | "front"; speed: number; life?: number } // life: seconds before a looping effect is told to stop (it fades out)

export class Vfx {
  private live: Live[] = [];
  private frames = { back: createFrame(W, H), front: createFrame(W, H) };
  private canvas = document.createElement("canvas");
  private ctx: CanvasRenderingContext2D;
  private img: ImageData;
  private seed = 1;

  constructor() {
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = this.canvas.getContext("2d")!;
    this.img = this.ctx.createImageData(W, H);
  }

  spawn(mod: FxModule, o: Record<string, unknown>, layer: "back" | "front" = "front", speed = 1, life?: number): void {
    this.live.push({ fx: createFx(mod, { seed: this.seed++, ...o }), layer, speed, life });
  }

  /** dt in seconds of sim time. */
  update(dt: number): void {
    for (const l of this.live) {
      l.fx.update(dt * l.speed);
      if (l.life !== undefined && (l.life -= dt) <= 0) { l.fx.stop(); l.life = undefined; }
    }
    this.live = this.live.filter((l) => !l.fx.done());
  }

  get count(): number { return this.live.length; }

  /** Draw the live effects of a layer onto `target`, whose transform is the world's: (viewX, viewY) is the world
   * point at the screen's top left. The frame buffer is one screen big, so each effect is drawn into it shifted into
   * screen space and the buffer laid back at the view (drawn at world coordinates, everything past the first screen
   * of a long ship fell outside the buffer and was never seen). */
  draw(target: CanvasRenderingContext2D, layer: "back" | "front", viewX: number, viewY: number): void {
    const items = this.live.filter((l) => l.layer === layer);
    if (!items.length) return;
    const f = this.frames[layer];
    f.color.fill(0);
    f.light.fill(0);
    for (const l of items) {
      const o = (l.fx as unknown as { options: { x?: number; y?: number } }).options, x = o.x ?? 0, y = o.y ?? 0;
      o.x = Math.round(x - viewX); o.y = Math.round(y - viewY);
      l.fx.draw(f, "back"); l.fx.draw(f, "front");
      o.x = x; o.y = y;
    }
    this.blit(target, f, false, Math.round(viewX), Math.round(viewY));
    this.blit(target, f, true, Math.round(viewX), Math.round(viewY));
  }

  private blit(target: CanvasRenderingContext2D, f: Frame, light: boolean, ox: number, oy: number): void {
    const src = light ? f.light : f.color, d = this.img.data, n = W * H;
    let any = false;
    for (let i = 0; i < n; i++) {
      const c = src[i]!, j = i * 4;
      if (light ? (c & 0xffffff) === 0 : c >>> 24 === 0) { d[j + 3] = 0; continue; }
      any = true;
      d[j] = c & 255; d[j + 1] = (c >>> 8) & 255; d[j + 2] = (c >>> 16) & 255;
      d[j + 3] = light ? 255 : c >>> 24;
    }
    if (!any) return;
    this.ctx.putImageData(this.img, 0, 0);
    if (light) target.globalCompositeOperation = "lighter";
    target.drawImage(this.canvas, ox, oy);
    target.globalCompositeOperation = "source-over";
  }

  // ---- the effect vocabulary, one call per kind of moment
  /** Blade trails sit behind the fighters and run fast, so the hurt pose in hitstop is never covered. */
  slash(x: number, y: number, facing: number, kind: "light" | "rising" | "sweep" | "heavy" | "thrust" | "low" | "foe", danger = false): void {
    const flip = facing < 0, s = (a: number) => (flip ? -a : a);
    const base = { flip, palette: RAMPS.steel, sparks: RAMPS.sparks };
    if (kind === "heavy") this.spawn(slash, { ...base, x: x - facing * 4, y: y + 6, angle: s(0.9), radius: 42 }, "back", 1.4);
    else if (kind === "thrust") this.spawn(thrust, { x, y: y - 22, flip, palette: danger ? RAMPS.danger : RAMPS.steel, sparks: RAMPS.sparks, reach: 46 }, "back", 1.3);
    else if (kind === "rising") this.spawn(slash, { ...base, x: x - facing * 6, y: y + 4, angle: s(-0.7), radius: 30 }, "back", 1.8);
    else if (kind === "low") this.spawn(slash, { ...base, x: x - facing * 4, y: y + 22, angle: s(0.15), radius: 34, palette: danger ? RAMPS.danger : RAMPS.steel }, "back", 1.6);
    else if (kind === "sweep") this.spawn(slash, { ...base, x: x - facing * 2, y: y + 8, angle: s(0.35), radius: 38 }, "back", 1.6);
    else this.spawn(slash, { ...base, x: x - facing * 6, y, angle: 0, radius: kind === "foe" ? 34 : 32 }, "back", 1.8);
  }
  hit(x: number, y: number, feetY: number, dir: number, heavy: boolean, onPlayer: boolean): void {
    const o = { x, y: feetY, flip: dir < 0, height: Math.max(4, feetY - y), palette: onPlayer ? RAMPS.blood : RAMPS.warm, light: heavy ? 0.7 : 0.5 };
    this.spawn(hitSpark, { ...o, light: heavy ? 0.8 : 0.5 });
    if (heavy) this.spawn(clash as unknown as FxModule, { x, y: feetY, height: Math.max(4, feetY - y), palette: onPlayer ? RAMPS.blood : RAMPS.warm, big: 0.9, light: 0.4 });
  }
  block(x: number, y: number, feetY: number): void {
    this.spawn(clash as unknown as FxModule, { x, y: feetY, height: Math.max(4, feetY - y), palette: RAMPS.steel, big: 0.7, light: 0.4 });
  }
  parry(x: number, y: number, feetY: number): void {
    this.spawn(clash as unknown as FxModule, { x, y: feetY, height: Math.max(4, feetY - y), palette: RAMPS.gold, big: 1.2, light: 0.7 });
  }
  finisher(x: number, y: number): void {
    this.spawn(clash as unknown as FxModule, { x, y: y + 20, height: 20, palette: RAMPS.gold, big: 1.5, slice: 1, light: 0.8 });
  }
  muzzle(x: number, y: number, dir: number, feetY: number): void {
    this.spawn(muzzle, { x, y: feetY, flip: dir < 0, height: Math.max(4, feetY - y), palette: RAMPS.warm, smoke: RAMPS.smoke, brass: RAMPS.brass });
  }
  bulletHit(x: number, y: number, dir: number, feetY: number): void {
    this.spawn(bulletImpact, { x, y: feetY, flip: dir < 0, height: Math.max(4, feetY - y), palette: RAMPS.warm });
  }
  blast(x: number, y: number): void {
    this.spawn(blastFx as unknown as FxModule, { x, y, light: 1 });
    this.dust(x - 20, y, -1, 8);
    this.dust(x + 20, y, 1, 8);
  }
  splash(x: number, y: number): void {
    this.spawn(splashFx, { x, y, palette: ["#1c2440", "#2c5a7c", "#3a8aa2", "#6cc4c4", "#bcecdc", "#eef0f4", "#fff6c0"], light: 0.4 }, "front", 1.6);
  }
  /** A crate bursting on the deck: wood grit thrown both ways. */
  splinters(x: number, y: number): void {
    this.spawn(blastFx as unknown as FxModule, { x, y, light: 0, woodOnly: 1 }, "front", 1);
  }
  /** A gust: streaks of air and dust driven along the deck. */
  gust(x: number, y: number, dir: number): void {
    this.spawn(thrust, { x: x + dir * 10, y, flip: dir < 0, palette: ["#1c2440", "#2c5a7c", "#3a8aa2", "#6cc4c4", "#bcecdc", "#eef0f4", "#eef0f4"], sparks: ["#eef0f4", "#bcecdc", "#6cc4c4", "#3a8aa2"], reach: 110 }, "front", 0.8);
    this.dust(x + dir * 30, y + 24, dir, 8);
  }
  /** A man alight («Горящий клинок»): tongues of flame on his body a moment, then they die down (each scorch relights them). */
  burning(x: number, feetY: number, big: boolean): void {
    this.spawn(burningFx as unknown as FxModule, { x, y: feetY, palette: ["#4a1426", "#8e2434", "#d23c3c", "#ff5a32", "#c89428", "#f8d24a", "#f8d24a", "#fff6c0", "#fff6c0"], char: ["#140f1c", "#3a2218", "#5e3a24"], smoke: "#6e7290", light: 0.8 }, "front", 1, big ? 0.8 : 0.5);
  }
  /** A bleeding wound: drops off him a moment (each drip relights them). */
  bleeding(x: number, feetY: number, opened: boolean): void {
    this.spawn(bleedingFx as unknown as FxModule, { x, y: feetY, palette: RAMPS.blood, light: 0.2 }, "front", 1, opened ? 0.6 : 0.4);
  }
  tell(x: number, y: number, danger: boolean): void {
    this.spawn(glint as unknown as FxModule, { x, y, danger, light: danger ? 1 : 0.6 });
  }
  dust(x: number, y: number, dir = 0, count = 4): void {
    this.spawn(dust, { x, y, dir, count }, "back");
  }
}
