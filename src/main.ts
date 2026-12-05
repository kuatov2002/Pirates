import { createWorld, step, type World } from "./sim/world.ts";
import { Keyboard } from "./input/keyboard.ts";
import { drawWorld } from "./render/draw.ts";
import { fitCanvas } from "./render/screen.ts";

const STEP_MS = 1000 / 60;
const canvas = document.getElementById("screen") as HTMLCanvasElement;
const ctx = canvas.getContext("2d", { alpha: false })!;
ctx.imageSmoothingEnabled = false;
fitCanvas(canvas);
addEventListener("resize", () => fitCanvas(canvas));

const keyboard = new Keyboard(window);

export interface Game {
  world: World;
  prev: { x: number; y: number };
  paused: boolean; // dev hook stops real-time stepping so scripted steps are exact
  override: number | null; // scripted input mask (dev only)
}

const game: Game = { world: createWorld(1), prev: { x: 0, y: 0 }, paused: false, override: null };

export function simStep(g: Game, held: number): void {
  g.prev = { x: g.world.player.x, y: g.world.player.y };
  step(g.world, held);
}

let acc = 0;
let last = performance.now();
function frame(now: number): void {
  acc += Math.min(now - last, 250);
  last = now;
  if (!game.paused) {
    while (acc >= STEP_MS) {
      simStep(game, game.override ?? keyboard.held());
      acc -= STEP_MS;
    }
  } else acc = 0;
  drawWorld(ctx, game.prev, game.world, game.paused ? 1 : acc / STEP_MS);
  requestAnimationFrame(frame);
}
game.prev = { x: game.world.player.x, y: game.world.player.y };
requestAnimationFrame(frame);

if (import.meta.env.DEV) {
  import("./dev.ts").then((m) => m.installDevHook(game));
}
