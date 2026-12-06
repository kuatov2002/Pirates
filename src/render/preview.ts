// A ware tried on the spot (sakurai #180): when the cursor rests on a modifier on the quay, in a flagship's
// strongroom or in the old chest, a small window above it plays a short fight with that ware fitted, the hero driven
// by the bot against a man whose blows can be parried, so its effect is seen working before it is chosen. No text.
// The scene is its own world (seeded, never the voyage's), drawn by its own silent presenter, scaled down.
import { createWorld, step, type World } from "../sim/world.ts";
import { createBot, botInput, type Bot } from "../sim/bot.ts";
import { grantMod } from "../data/modifiers.ts";
import { modOfWare, type Ware } from "../ui/port.ts";
import type { Sfx } from "../audio/sfx.ts";
import { Presenter } from "./presenter.ts";
import { C } from "./scene.ts";
import { W, H } from "./screen.ts";

/** Frames the cursor rests on a ware before its preview opens, and how long a preview plays before it starts over. */
export const PREVIEW = { rest: 20, loop: 600, scale: 3 };

// a presenter that draws and stays silent (the preview must not sound over the quay)
const silent = { play() {}, mixer: { duck() {}, levels() {}, menu() {} }, music: { set() {} } } as unknown as Sfx;

let view: { key: string; rest: number; world: World | null; bot: Bot | null; t: number; canvas: HTMLCanvasElement | null; presenter: Presenter | null } = { key: "", rest: 0, world: null, bot: null, t: 0, canvas: null, presenter: null };

/** Each frame a ware is under the cursor (null: none): after it has rested there a moment, its fight plays in a
 * window with its top-left at (x, y). */
export function drawPreview(ctx: CanvasRenderingContext2D, ware: Ware | null, x: number, y: number): void {
  const id = ware ? modOfWare(ware) : null;
  if (id !== view.key) { view.key = id ?? ""; view.rest = 0; view.world = null; }
  if (!id || ++view.rest < PREVIEW.rest || typeof document === "undefined") return;
  if (!view.world || view.t >= PREVIEW.loop) {
    const w = createWorld(17, "merchant-guard");
    grantMod(w, id);
    view.world = w; view.bot = createBot("expert", 5); view.t = 0;
  }
  view.canvas ??= Object.assign(document.createElement("canvas"), { width: W, height: H });
  view.presenter ??= new Presenter(silent);
  const w = view.world, oc = view.canvas.getContext("2d")!, prev = new Map(w.foes.concat([w.player as never]).map((f) => [f.id, { x: f.x, y: f.y }]));
  step(w, botInput(view.bot!, w)); view.t++;
  view.presenter.consume(w);
  oc.imageSmoothingEnabled = false;
  view.presenter.draw(oc, w, prev, 1);
  const pw = Math.round(W / PREVIEW.scale), ph = Math.round(H / PREVIEW.scale);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = C.ink; ctx.fillRect(x - 3, y - 3, pw + 6, ph + 6); ctx.fillStyle = C.gold2; ctx.fillRect(x - 2, y - 2, pw + 4, ph + 4);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(view.canvas, 0, 0, W, H, x, y, pw, ph);
}
