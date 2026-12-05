import { createWorld, step, type World } from "./sim/world.ts";
import { Keyboard } from "./input/keyboard.ts";
import { Gamepad } from "./input/gamepad.ts";
import { Presenter } from "./render/presenter.ts";
import { fitCanvas } from "./render/screen.ts";

const STEP_MS = 1000 / 60;
const canvas = document.getElementById("screen") as HTMLCanvasElement;
const ctx = canvas.getContext("2d", { alpha: false })!;
ctx.imageSmoothingEnabled = false;
fitCanvas(canvas);
addEventListener("resize", () => fitCanvas(canvas));

const keyboard = new Keyboard(window);
const pad = new Gamepad();
const presenter = new Presenter();

export interface Game {
  world: World;
  prev: Map<number, { x: number; y: number }>;
  paused: boolean; // dev hook stops real-time stepping so scripted steps are exact
  override: number | null; // scripted input mask (dev only)
  presenter: Presenter;
}

const game: Game = { world: createWorld(1), prev: new Map(), paused: false, override: null, presenter };

export function simStep(g: Game, held: number): void {
  g.prev.clear();
  for (const f of [g.world.player, ...g.world.foes]) g.prev.set(f.id, { x: f.x, y: f.y });
  step(g.world, held);
  g.presenter.consume(g.world);
}

export function render(g: Game, alpha: number): void {
  g.presenter.draw(ctx, g.world, g.prev, alpha);
}

let acc = 0;
let last = performance.now();
function frame(): void {
  // wall clock, not the rAF timestamp: the timestamp is the frame's vsync time and can drift from real elapsed time
  const now = performance.now();
  acc += Math.min(now - last, 250);
  last = now;
  if (!game.paused) {
    while (acc >= STEP_MS) {
      simStep(game, game.override ?? (keyboard.held() | pad.held()));
      acc -= STEP_MS;
    }
  } else acc = 0;
  render(game, game.paused ? 1 : acc / STEP_MS);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

if (import.meta.env.DEV) {
  import("./dev.ts").then((m) => m.installDevHook(game));
}
