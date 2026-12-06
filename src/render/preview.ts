// A ware tried on the spot (sakurai #180): when the cursor rests on a modifier on the quay, in a flagship's
// strongroom or in the old chest, a window above it plays that modifier's own scene (the one its test asserts on and
// its GIF shows, with its own scripted presses and blows), so its effect is seen working before it is chosen, then
// plays it again. No text. The scene is its own world, drawn by its own silent presenter without a HUD, the window a
// crop round the hero at the game's own pixel (a voyage charm's scene: the chart or the quay, scaled down whole).
// It steps on the game's fixed step (tickPreview), not per frame drawn.
import { MODS } from "../data/modifiers.ts";
import { modOfWare, type Ware } from "../ui/port.ts";
import { startScene, stepScene, sceneWorld, type Scene, type SceneDef } from "../ui/scene.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";
import type { Sfx } from "../audio/sfx.ts";
import { Presenter } from "./presenter.ts";
import { drawChart } from "./chart.ts";
import { drawPort } from "./port.ts";
import { C } from "./scene.ts";
import { W, H } from "./screen.ts";

/** Frames the cursor rests on a ware before its preview opens; the beat held on the scene's last frame before it
 * plays again; the window's size. */
export const PREVIEW = { rest: 20, hold: 40, w: 160, h: 90 };

/** A modifier's own scene (its testScenario), as its test plays it; none if it has none. */
export function previewScene(modId: string): SceneDef | null {
  const m = MODS[modId];
  return (m && (CAPTURES as Record<string, SceneDef>)[m.testScenario]) ?? null;
}

// a presenter that draws and stays silent (the preview must not sound over the quay)
const silent = { play() {}, mixer: { duck() {}, levels() {}, menu() {} }, music: { set() {} } } as unknown as Sfx;

const view: { want: string | null; unseen: number; key: string; rest: number; scene: Scene | null; held: number; canvas: HTMLCanvasElement | null; presenter: Presenter | null; prev: Map<number, { x: number; y: number }> } =
  { want: null, unseen: 0, key: "", rest: 0, scene: null, held: 0, canvas: null, presenter: null, prev: new Map() };

/** One step of the game: the ware under the cursor rests, then its scene plays a step (and again from the start). */
export function tickPreview(): void {
  const id = ++view.unseen > 4 ? null : view.want; // (no frame has drawn it for a few steps: the quay is closed)
  if (id !== view.key) { view.key = id ?? ""; view.rest = 0; view.scene = null; }
  if (!id || ++view.rest < PREVIEW.rest) return;
  const def = previewScene(id);
  if (!def) return;
  if (!view.scene || view.held > PREVIEW.hold) { view.scene = startScene(def); view.held = 0; view.presenter = null; }
  const w = sceneWorld(view.scene);
  view.prev = new Map(w ? [w.player, ...w.foes].map((f) => [f.id, { x: f.x, y: f.y }]) : []);
  if (view.scene.f < def.frames) { stepScene(view.scene); const sw = sceneWorld(view.scene); if (sw) { view.presenter ??= Object.assign(new Presenter(silent), { hud: false }); view.presenter.consume(sw); } }
  else view.held++;
}

/** Each frame a ware is under the cursor (null: none): once it has rested there, its scene in a window with its
 * top-left at (x, y). */
export function drawPreview(ctx: CanvasRenderingContext2D, ware: Ware | null, x: number, y: number): void {
  const id = ware ? modOfWare(ware) : null;
  view.want = id; view.unseen = 0;
  const s = view.scene;
  if (!id || id !== view.key || !s || typeof document === "undefined") return;
  view.canvas ??= Object.assign(document.createElement("canvas"), { width: W, height: H });
  const oc = view.canvas.getContext("2d")!, w = sceneWorld(s);
  oc.imageSmoothingEnabled = false;
  let sx = 0, sy = 0, sw = W, sh = H; // (the part of the scene shown: round the hero, or the whole chart)
  if (w) {
    view.presenter ??= Object.assign(new Presenter(silent), { hud: false });
    view.presenter.draw(oc, w, view.prev, 1);
    const hero = view.presenter.heroAt;
    sw = PREVIEW.w; sh = PREVIEW.h;
    sx = Math.max(0, Math.min(W - sw, hero.x - sw / 2)); sy = Math.max(0, Math.min(H - sh, hero.y - sh * 0.62));
  } else if (s.fl?.port) drawPort(oc, s.fl, s.fl.port, s.f);
  else if (s.fl) drawChart(oc, s.fl, s.f);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = C.ink; ctx.fillRect(x - 3, y - 3, PREVIEW.w + 6, PREVIEW.h + 6); ctx.fillStyle = C.gold2; ctx.fillRect(x - 2, y - 2, PREVIEW.w + 4, PREVIEW.h + 4);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(view.canvas, sx, sy, sw, sh, x, y, PREVIEW.w, PREVIEW.h);
}
