import { boardIn } from "./sim/props.ts";
import { HEALTH } from "./data/combat.ts";
import { createWorld, beginBoarding } from "./sim/world.ts";
import { A, type ActionName } from "./sim/actions.ts";
import { SCENARIOS, type Scenario } from "./data/scenarios.ts";
import { attackLength } from "./data/attacks.ts";
import { enemyType } from "./data/enemies.ts";
import { startFoeAttack } from "./sim/foe.ts";
import { generateShip, shipCrew } from "./sim/shipgen.ts";
import type { ShipType } from "./data/modules.ts";
import { createBot, botInput, type Bot, type Policy } from "./sim/bot.ts";
import { simStep, render, menuStep, runStep, liveStep, type Game } from "./main.ts";
import { tickPreview } from "./render/preview.ts";
import { startRun, balticFlagship, skerriesFlagship, straitFlagship } from "./ui/runflow.ts";
import { openPort } from "./ui/port.ts";
import { loadVoyage } from "./ui/save.ts";
import { openReward } from "./ui/reward.ts";
import { createHub } from "./sim/hub.ts";
import { recordDeeds } from "./ui/journal.ts";
import type { TrophyId } from "./data/trophies.ts";
import { startStorm } from "./sim/storm.ts";
import { MODS, grantMod } from "./data/modifiers.ts";
import { menuInput } from "../scripts/voyage.ts";
import { CAPTURES } from "../scripts/capture-scripts.mjs";

// Dev-only automation surface. Imported behind import.meta.env.DEV, so it is absent from production builds.
export function installDevHook(game: Game): void {
  const queue: number[] = [];
  let bot: Bot | null = null;
  // a whole voyage played as scripts/voyage.ts plays it: the bot aboard, a plain shopper's sense on the chart and quay
  let sturdy = false; // a scene's hero whose wounds are undone as they come (a whole boss fight on film)
  let voyager: { t: number; tried: Set<number>; port: unknown; sturdy: boolean; screen: string; since: number } | null = null;
  const VOYAGER_LOOK = 45; // frames the voyager looks at a chart, quay or strongroom before he acts: on film, not a blink
  const voyageInput = (v: NonNullable<typeof voyager>): number => {
    const fl = game.flow!, w = fl.world;
    if (fl.port !== v.port) { v.port = fl.port; v.tried = new Set(); }
    const screen = api.phase();
    if (screen !== v.screen) { v.screen = screen; v.since = 0; }
    if (!w && v.since++ < VOYAGER_LOOK) return 0;
    const t = v.t++;
    return w && w.phase !== "board" ? botInput(bot!, w) : w ? (t % 2 ? 0 : A.light) : menuInput(fl, t, v.tried);
  };
  const reset = (seed: number, foeType?: string) => {
    game.world = createWorld(seed, foeType);
    game.prev.clear();
    queue.length = 0;
  };
  const api = {
    getState: () => JSON.parse(JSON.stringify(game.world)),
    setSeed: (seed: number) => reset(seed),
    pause: (on = true) => { game.paused = on; },
    step: (n = 1) => {
      game.paused = true;
      for (let i = 0; i < n; i++) {
        tickPreview(); // (a ware's preview runs on the game's step, as in play)
        if (game.menu) { menuStep(game, 0, null, null); continue; } // the chain at rest holds the world still (its page's own clock runs on, as in play)
        if (voyager && !game.flow) { voyager = null; bot = null; } // (the voyage over and he is home: the voyage's bot lets go, the capture films him there)
        const input = queue.shift() ?? (voyager && game.flow && bot ? voyageInput(voyager) : bot && (!game.flow || game.flow.world) ? botInput(bot, game.world) : 0);
        if (game.heirlooms) { menuStep(game, input); continue; } // the open chest takes the keys, as in play
        if (game.flow) runStep(game, input); else simStep(game, input);
        if (sturdy && !game.flow) game.world.player.hp = Math.max(game.world.player.hp, HEALTH.player); // (a long fight filmed whole: his wounds undone)
        if (voyager?.sturdy && game.flow?.world) { game.flow.world.player.hp = Math.max(game.flow.world.player.hp, HEALTH.player); game.flow.run.hp = Math.max(game.flow.run.hp, HEALTH.player); } // wounds undone: a check of the flow
      }
      render(game, 1);
      return api.getState();
    },
    /** Hand the hero a modifier (talisman) by id, as a pickup would. */
    /** Write deeds into the ship's log (captures of the log and the heirlooms); not saved. */
    log: (ids: string[], keepsake: string | null = null) => { recordDeeds(game.journal, ids, keepsake as TrophyId | null); return game.journal.deeds; },
    /** Start again from the kept voyage, as a fresh session would (the save/continue capture). */
    resume: () => { game.flow = loadVoyage(localStorage); game.prev.clear(); return !!game.flow; },
    /** Hand the hero a modifier of any kind (a charm, a blow or chain modifier into the row, a captain's blow). */
    give: (id: string) => { const h = game.flow ?? game.world; grantMod(h, id); return h.mods.map((m) => m.id); }, // (on a voyage: the voyage's, as a port's would)
    /** ?sandbox=<id>: the modifier's own scene (its testScenario capture) set up as the capture sets it up on its first
     * frame, then left to the player: the scripted presses, the foe's forced blows and later pokes are not played. */
    sandbox: (id: string) => {
      const m = MODS[id], cap = m && (CAPTURES as Record<string, { scenario: string; steps: unknown[][] }>)[m.testScenario];
      if (!cap) throw new Error(`no modifier or scene for ${id}`);
      api.loadScenario(cap.scenario);
      for (const [at, op, a, b] of cap.steps as [number, string, string, never][]) {
        if (at !== 1) continue; // the setup only: what the scene scripts later is the player's to do
        if (op === "give") api.give(a);
        if (op === "set") api.set(a, Array.isArray(b) ? [...(b as unknown[])] : b); // (a copy: the grant fills the row in place)
      }
      if (!game.world.mods.some((x) => x.id === id) && !m.slot && !m.trophy) api.give(id);
      game.paused = false;
      return m.name_ru;
    },
    /** Work the chain at rest as a player would: press these actions for one step, then release. */
    menu: (action: ActionName | ActionName[], key: string | null = null, button: number | null = null) => {
      const mask = (Array.isArray(action) ? action : [action]).reduce((m, a) => m | A[a], 0);
      menuStep(game, mask, key, button); menuStep(game, 0, null, null);
      render(game, 1);
      return { open: !!game.menu, cursor: game.menu?.cursor ?? -1, carrying: game.menu?.carrying ?? false, chain: [...game.world.build.chain], articles: game.articles ? { ...game.articles } : null, prefs: structuredClone(game.prefs) };
    },
    press: (action: ActionName | ActionName[], frames = 1) => {
      const mask = (Array.isArray(action) ? action : [action]).reduce((m, a) => m | A[a], 0);
      for (let i = 0; i < frames; i++) queue[i] = (queue[i] ?? 0) | mask; // overlapping presses combine
    },
    /** Make the first foe start an attack now (scripted review scenes). */
    forceFoe: (attack: string) => {
      const f = game.world.foes[0]!;
      f.attack = attack;
      f.facing = game.world.player.x >= f.x ? 1 : -1;
      startFoeAttack(game.world, f, attack);
      game.world.events.length = 0;
      game.world.events.length = 0;
      game.world.events.push({ t: "telegraph", id: f.id, attack, x: f.x, y: f.y, unparryable: !enemyType(f.type).attacks[attack]!.parryable, facing: f.facing });
      game.presenter.consume(game.world);
    },
    set: (path: string, value: number | string | readonly unknown[]) => {
      const keys = path.split(".");
      // "flow.<path>": the voyage's state (the chart, the purse, the quay) rather than the deck's
      let o: Record<string, unknown> = (keys[0] === "flow" ? (keys.shift(), game.flow) : game.world) as unknown as Record<string, unknown>;
      for (const k of keys.slice(0, -1)) o = o[k] as Record<string, unknown>;
      const last = keys[keys.length - 1]!;
      o[last] = o[last] instanceof Set && Array.isArray(value) ? new Set(value) : value; // (a set, such as the log's locks, from a list)
    },
    /** Let a scripted player drive (null to stop). */
    /** The hero's wounds undone as they come, for the loaded scene (not a voyage: that has its own). */
    sturdy: (on = true) => { sturdy = on; },
    /** Plays the game as a person does, with time held still between looks: these keys (KeyboardEvent codes, the mouse
     * as "Mouse0"/"Mouse2") are pressed, the game runs this many steps exactly as in play (the keyboard read, the menus
     * first), then they are let go and the frame is drawn. For a playtest without knowledge of the game's insides. */
    hold: (codes: string[], frames = 1) => {
      game.paused = true;
      const ev = (type: string, code: string) => code.startsWith("Mouse") ? window.dispatchEvent(new MouseEvent(type === "keydown" ? "mousedown" : "mouseup", { button: Number(code.slice(5)) })) : window.dispatchEvent(new KeyboardEvent(type, { code }));
      for (const c of codes) ev("keydown", c);
      for (let i = 0; i < frames; i++) liveStep(game);
      for (const c of codes) ev("keyup", c);
      render(game, 1);
      return { frames: game.world.tick };
    },
    /** The music's state: the audio context, the place wanted, the song playing, the songs rendered and asked for. */
    audio: () => game.presenter.sfx.music.state(),
    bot: (policy: Policy | null, seed = 1, readsChain = false) => { bot = policy ? createBot(policy, seed, readsChain ? { readsChain } : undefined) : null; voyager = null; },
    /** The bot sails the loaded voyage to its end, chart and quay included (sturdy: his wounds undone as they come). */
    voyage: (policy: Policy, seed = 1, sturdy = false) => { bot = createBot(policy, seed); voyager = { t: 0, tried: new Set(), port: null, sturdy, screen: "", since: 0 }; },
    /** Which screen of the run is up (for the capture's log): chart, leg, aboard, quay, strongroom, won, dead, or a
     * world outside a voyage (the hub, a scene). */
    phase: (): string => {
      const fl = game.flow;
      if (!fl) return "world";
      return fl.reward ? "strongroom" : fl.port ? "quay" : fl.world ? "aboard" : fl.sailing ? "leg" : fl.run.state;
    },
    /** Average ms per frame for VFX update + both draw passes with n live hit effects. */
    quiet: (on = true) => { game.quiet = on; },
    vfxBench: (n = 10, frames = 60) => {
      const v = game.presenter.vfx, cv = document.createElement("canvas");
      cv.width = 480; cv.height = 270;
      const c = cv.getContext("2d")!;
      for (let i = 0; i < n; i++) i % 2 ? v.hit(60 + i * 36, 190, 222, 1, true, false) : v.parry(60 + i * 36, 190, 222);
      const t0 = performance.now();
      for (let f = 0; f < frames; f++) { v.update(1 / 60); v.draw(c, "back", 0, 0); v.draw(c, "front", 0, 0); }
      return (performance.now() - t0) / frames;
    },
    /** Real-time run with a held input; returns the player x drawn on every animation frame. */
    realtimeTrace: (actions: ActionName[], ms: number) => new Promise<{ x: number[]; ticks: number; maxGap: number }>((done) => {
      game.override = actions.reduce((m, a) => m | A[a], 0);
      game.paused = false;
      const xs: number[] = [], t0 = performance.now(), tick0 = game.world.tick;
      let prev = t0, maxGap = 0;
      const grab = () => {
        const now = performance.now(); maxGap = Math.max(maxGap, now - prev); prev = now;
        xs.push(game.presenter.lastDrawnX);
        if (performance.now() - t0 < ms) requestAnimationFrame(grab);
        else { game.override = null; game.paused = true; done({ x: xs, ticks: game.world.tick - tick0, maxGap }); }
      };
      requestAnimationFrame(grab);
    }),
    /** Real time for `ms` with the loaded bot fighting (its input fed to the loop each animation frame) and at least `n`
     * particle effects kept live round the hero; returns each animation frame's gap in ms (the perf check, g9.perf). */
    stress: (n: number, ms: number) => new Promise<{ gaps: number[]; ticks: number; minLive: number }>((done) => {
      game.paused = false;
      const gaps: number[] = [], t0 = performance.now(), tick0 = game.world.tick, v = game.presenter.vfx;
      let prev = t0, minLive = Infinity, k = 0;
      const frame = () => {
        const now = performance.now(); gaps.push(now - prev); prev = now;
        if (bot) game.override = botInput(bot, game.world);
        const p = game.world.player;
        while (v.count < n) { const x = p.x - 200 + ((k * 53) % 400), y = p.y - 10 - ((k * 29) % 60); k++; if (k % 3 === 0) v.blast(x, y); else if (k % 3 === 1) v.hit(x, y, p.y, k % 2 ? 1 : -1, true, false); else v.parry(x, y, p.y); }
        if (now - t0 > 200) minLive = Math.min(minLive, v.count);
        if (now - t0 < ms) requestAnimationFrame(frame);
        else { game.override = null; game.paused = true; done({ gaps, ticks: game.world.tick - tick0, minLive }); }
      };
      requestAnimationFrame(frame);
    }),
    /** The full level as a PNG data URL (generated ships are wider than the screen). */
    snapshot: () => {
      const L = game.world.level, cv = document.createElement("canvas");
      cv.width = L.w; cv.height = L.h;
      const c = cv.getContext("2d")!;
      c.imageSmoothingEnabled = false;
      game.presenter.drawFull(c, game.world);
      return cv.toDataURL("image/png");
    },
    loadScenario: (id: string) => {
      // "run:<seed>": a voyage from its first chart
      if (id.startsWith("run:")) { game.flow = startRun(Number(id.slice(4)) || 1); game.prev.clear(); queue.length = 0; bot = null; voyager = null; sturdy = false; game.paused = true; return; }
      // "port:<seed>": a voyage stood on the quay of its first port, with coins in the purse
      if (id.startsWith("port:")) { const fl = startRun(Number(id.slice(5)) || 1); fl.run.gold = 9; fl.port = openPort(fl); game.flow = fl; game.prev.clear(); queue.length = 0; bot = null; voyager = null; sturdy = false; game.paused = true; return; }
      // "reward:<seed>": a voyage at the chart with a flagship's strongroom open
      if (id.startsWith("reward:")) { const fl = startRun(Number(id.slice(7)) || 1); fl.reward = openReward(fl); game.flow = fl; game.prev.clear(); queue.length = 0; bot = null; voyager = null; sturdy = false; game.paused = true; return; }
      game.flow = null;
      // "hub": the hero's own ship between voyages
      if (id === "hub") { game.world = createHub(); game.prev.clear(); queue.length = 0; bot = null; voyager = null; sturdy = false; game.paused = true; return; }
      // "boss:<seed>": the Baltic flagship, aboard at the bow
      if (id.startsWith("boss3:")) { game.world = straitFlagship(Number(id.slice(6)) || 1); boardIn(game.world, "strait"); game.prev.clear(); queue.length = 0; bot = null; voyager = null; sturdy = false; game.paused = true; return; }
      if (id.startsWith("boss2:")) { game.world = skerriesFlagship(Number(id.slice(6)) || 1); boardIn(game.world, "skerries"); game.prev.clear(); queue.length = 0; bot = null; voyager = null; sturdy = false; game.paused = true; return; }
      if (id.startsWith("boss:")) { game.world = balticFlagship(Number(id.slice(5)) || 1); game.prev.clear(); queue.length = 0; bot = null; voyager = null; sturdy = false; game.paused = true; return; }
      // "duel:<type>" is a duel against any enemy type, for captures and the critic
      // "ship:<type>:<seed>": a generated ship with enemies from that ship type's pool on its posts
      // "board:<type>:<seed>": the same ship, starting with the choice of a way aboard
      // "storm:<type>:<seed>": the same ship in a gale
      // a fourth part names the sea she sails (its sky and far shore): "ship:cog:5:skerries"
      if (id.startsWith("ship:") || id.startsWith("board:") || id.startsWith("storm:")) {
        const [, type, seedStr, sea] = id.split(":");
        const seed = Number(seedStr ?? 1), { level } = generateShip(seed, type as ShipType["id"]);
        const types = shipCrew(seed, type as ShipType["id"], level.spawns?.length ?? 2).join(",");
        game.world = createWorld(seed, types, level);
        if (sea === "baltic" || sea === "skerries" || sea === "strait") boardIn(game.world, sea);
        if (id.startsWith("board:")) beginBoarding(game.world);
        if (id.startsWith("storm:")) startStorm(game.world);
        game.prev.clear(); queue.length = 0; bot = null; voyager = null; game.paused = true;
        return;
      }
      const sc: Scenario | undefined = id.startsWith("duel:") ? { id, seed: 3, playerX: 150, foeX: 330, foeType: id.slice(5) } : SCENARIOS[id];
      if (!sc) throw new Error(`unknown scenario ${id}`);
      reset(sc.seed, sc.foeType);
      bot = null;
      game.world.player.x = sc.playerX;
      if (sc.foeX !== undefined) game.world.foes[0]!.x = sc.foeX;
      if (sc.foeIdle) game.world.foes[0]!.brain.passive = true;
      game.paused = true;
    },
  };
  (window as unknown as { __salt: typeof api }).__salt = api;
}
