import { createWorld, step, type World } from "./sim/world.ts";
import { Keyboard } from "./input/keyboard.ts";
import { Gamepad } from "./input/gamepad.ts";
import { Presenter } from "./render/presenter.ts";
import { fitCanvas } from "./render/screen.ts";
import { A } from "./sim/actions.ts";
import { openMenu, stepMenu, type ChainMenu } from "./ui/chainmenu.ts";
import { drawChainMenu } from "./render/chainui.ts";
import { startRun, stepFlow, type RunFlow } from "./ui/runflow.ts";
import { drawChart } from "./render/chart.ts";
import { drawPort } from "./render/port.ts";
import { loadVoyage, saveVoyage, voyageKey } from "./ui/save.ts";
import { drawReward } from "./render/reward.ts";
import { createHub } from "./sim/hub.ts";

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
  menu: ChainMenu | null; // the chain at rest: the sim does not step while it is open
  lastHeld: number;
  flow: RunFlow | null; // a voyage: the chart and the ships of a run (the practice duel when null)
}

// ?run=<seed> sets out on a fresh voyage; otherwise a voyage kept from the last session carries on where it stood
const query = new URLSearchParams(location.search);
// otherwise the hero is aboard his own ship (the hub): the voyage, kept or new, starts at its bell
const game: Game = { world: query.has("run") ? createWorld(1) : createHub(), prev: new Map(), paused: false, override: null, presenter, menu: null, lastHeld: 0, flow: query.has("run") ? startRun(Number(query.get("run")) || 1) : null };
let keptAs = "";

/** One step of a voyage: the chart and its legs, or the ship being fought on. */
export function runStep(g: Game, held: number): void {
  const fl = g.flow!;
  const s = stepFlow(fl, held);
  if (s) g.presenter.flowSound(s);
  // the voyage over (dead or won) and the press to go on: home to the hero's own ship
  if (s === "home") { g.flow = null; g.world = createHub(); g.prev.clear(); return; }
  const key = voyageKey(fl);
  if (key !== keptAs) { keptAs = key; saveVoyage(localStorage, fl); } // written only when the voyage moves on
  if (fl.world) {
    if (g.world !== fl.world) { g.world = fl.world; g.prev.clear(); }
    simStep(g, held);
  }
}

/** Outside the sim: pause toggles the chain at rest; while it is open its keys work the chain instead of the hero. */
export function menuStep(g: Game, held: number): boolean {
  const pressed = held & ~g.lastHeld;
  g.lastHeld = held;
  if (pressed & A.pause && g.world.phase !== "board") { g.menu = g.menu ? null : openMenu(); g.presenter.uiSound(g.menu ? "uiPick" : "uiDrop"); return true; }
  if (!g.menu) return false;
  const s = stepMenu(g.menu, g.world.build.chain, pressed);
  if (s) g.presenter.uiSound(s);
  return true;
}

export function simStep(g: Game, held: number): void {
  g.prev.clear();
  for (const f of [g.world.player, ...g.world.foes]) g.prev.set(f.id, { x: f.x, y: f.y });
  step(g.world, held);
  g.presenter.consume(g.world);
  // the bell rung and heard out: the kept voyage goes on, or a new one sets out (its seed from the clock: outside the sim)
  if (g.world.hub?.sail && !g.flow) { g.flow = loadVoyage(localStorage) ?? startRun((Date.now() >>> 3) & 0xffffff); g.presenter.flowSound("sail"); }
}

export function render(g: Game, alpha: number): void {
  if (g.flow?.port) { drawPort(ctx, g.flow, g.flow.port, g.presenter.ticks()); return; }
  if (g.flow?.reward) { const t = g.presenter.ticks(); drawChart(ctx, g.flow, t); drawReward(ctx, g.flow.reward, t); return; }
  if (g.flow && !g.flow.world) { drawChart(ctx, g.flow, g.presenter.ticks()); return; }
  g.presenter.draw(ctx, g.world, g.prev, alpha);
  if (g.menu) drawChainMenu(ctx, g.world.build.chain, g.menu, g.world.player.state === "attack" || g.world.player.comboGrace > 0 ? g.world.player.chainIx : 0, performance.now() / 16.7 | 0, { talismans: g.world.mods.map((m) => m.id), trophies: g.world.build.trophies, tattoos: g.world.build.tattoos });
}

let acc = 0;
let last = performance.now();
function frame(): void {
  // the next frame is asked for first: an error in this one is reported, and the game still runs on
  requestAnimationFrame(frame);
  // wall clock, not the rAF timestamp: the timestamp is the frame's vsync time and can drift from real elapsed time
  const now = performance.now();
  acc += Math.min(now - last, 250);
  last = now;
  if (!game.paused) {
    while (acc >= STEP_MS) {
      const held = game.override ?? (keyboard.held() | pad.held());
      if (!menuStep(game, held)) { if (game.flow) runStep(game, held & ~A.pause); else simStep(game, held & ~A.pause); }
      acc -= STEP_MS;
    }
  } else acc = 0;
  render(game, game.paused || game.menu ? 1 : acc / STEP_MS);
}
requestAnimationFrame(frame);

if (import.meta.env.DEV) {
  import("./dev.ts").then((m) => m.installDevHook(game));
}
