import { createWorld } from "./sim/world.ts";
import { A, type ActionName } from "./sim/actions.ts";
import { SCENARIOS } from "./data/scenarios.ts";
import { simStep, type Game } from "./main.ts";

// Dev-only automation surface. Imported behind import.meta.env.DEV, so it is absent from production builds.
export function installDevHook(game: Game): void {
  const queue: number[] = [];
  const reset = (seed: number) => {
    game.world = createWorld(seed);
    game.prev = { x: game.world.player.x, y: game.world.player.y };
    queue.length = 0;
  };
  const api = {
    getState: () => JSON.parse(JSON.stringify(game.world)),
    setSeed: (seed: number) => reset(seed),
    pause: (on = true) => { game.paused = on; },
    step: (n = 1) => {
      game.paused = true;
      for (let i = 0; i < n; i++) simStep(game, queue.shift() ?? 0);
      return api.getState();
    },
    press: (action: ActionName | ActionName[], frames = 1) => {
      const mask = (Array.isArray(action) ? action : [action]).reduce((m, a) => m | A[a], 0);
      for (let i = 0; i < frames; i++) queue[i] = (queue[i] ?? 0) | mask; // overlapping presses combine
    },
    loadScenario: (id: string) => {
      const sc = SCENARIOS[id];
      if (!sc) throw new Error(`unknown scenario ${id}`);
      reset(sc.seed);
      game.world.player.x = sc.playerX;
      game.prev = { x: sc.playerX, y: game.world.player.y };
      game.paused = true;
    },
  };
  (window as unknown as { __salt: typeof api }).__salt = api;
}
