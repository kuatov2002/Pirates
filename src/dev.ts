import { createWorld } from "./sim/world.ts";
import { A, type ActionName } from "./sim/actions.ts";
import { SCENARIOS } from "./data/scenarios.ts";
import { DUELIST_ATTACKS, attackLength, type DuelistAttackId } from "./data/attacks.ts";
import { setState } from "./sim/body.ts";
import { simStep, render, type Game } from "./main.ts";

// Dev-only automation surface. Imported behind import.meta.env.DEV, so it is absent from production builds.
export function installDevHook(game: Game): void {
  const queue: number[] = [];
  const reset = (seed: number) => {
    game.world = createWorld(seed);
    game.prev.clear();
    queue.length = 0;
  };
  const api = {
    getState: () => JSON.parse(JSON.stringify(game.world)),
    setSeed: (seed: number) => reset(seed),
    pause: (on = true) => { game.paused = on; },
    step: (n = 1) => {
      game.paused = true;
      for (let i = 0; i < n; i++) simStep(game, queue.shift() ?? 0);
      render(game, 1);
      return api.getState();
    },
    press: (action: ActionName | ActionName[], frames = 1) => {
      const mask = (Array.isArray(action) ? action : [action]).reduce((m, a) => m | A[a], 0);
      for (let i = 0; i < frames; i++) queue[i] = (queue[i] ?? 0) | mask; // overlapping presses combine
    },
    /** Make the first foe start an attack now (scripted review scenes). */
    forceFoe: (attack: DuelistAttackId) => {
      const f = game.world.foes[0]!;
      f.attack = attack;
      f.facing = game.world.player.x >= f.x ? 1 : -1;
      setState(f, "attack", attackLength(DUELIST_ATTACKS[attack]));
      game.world.events.length = 0;
      game.world.events.push({ t: "telegraph", id: f.id, attack, x: f.x, y: f.y, unparryable: !DUELIST_ATTACKS[attack].parryable, facing: f.facing });
      game.presenter.consume(game.world);
    },
    set: (path: string, value: number) => {
      const keys = path.split(".");
      let o: Record<string, unknown> = game.world as unknown as Record<string, unknown>;
      for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>;
      o[keys[keys.length - 1]!] = value;
    },
    loadScenario: (id: string) => {
      const sc = SCENARIOS[id];
      if (!sc) throw new Error(`unknown scenario ${id}`);
      reset(sc.seed);
      game.world.player.x = sc.playerX;
      if (sc.foeX !== undefined) game.world.foes[0]!.x = sc.foeX;
      if (sc.foeIdle) game.world.foes[0]!.brain.passive = true;
      game.paused = true;
    },
  };
  (window as unknown as { __salt: typeof api }).__salt = api;
}
