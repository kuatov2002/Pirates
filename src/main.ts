import { createWorld, step, type World } from "./sim/world.ts";
import { HEART } from "./data/combat.ts";
import { Keyboard } from "./input/keyboard.ts";
import { Gamepad } from "./input/gamepad.ts";
import { Presenter } from "./render/presenter.ts";
import { fitCanvas } from "./render/screen.ts";
import { A } from "./sim/actions.ts";
import { openMenu, stepMenu, type ChainMenu } from "./ui/chainmenu.ts";
import { drawChainMenu } from "./render/chainui.ts";
import { startRun, stepFlow, lastFight, musicFor, AFTER_WIN, END, DEATH_END, MEND_FRAMES, type RunFlow } from "./ui/runflow.ts";
import { C } from "./render/scene.ts";
import { W, H } from "./render/screen.ts";
import { drawChart } from "./render/chart.ts";
import { drawPort, setPreview } from "./render/port.ts";
import { drawPreview, tickPreview } from "./render/preview.ts";
import { loadVoyage, saveVoyage, voyageKey, SAVE_KEY } from "./ui/save.ts";
import { drawReward } from "./render/reward.ts";
import { createHub } from "./sim/hub.ts";
import { loadJournal, saveJournal, lockedBy, recordDeeds, JOURNAL_KEY, type Journal } from "./ui/journal.ts";
import { drawJournal, drawEntry } from "./render/journal.ts";
import { drawLeg } from "./render/leg.ts";
import { drawHulk } from "./render/hulk.ts";
import { drawHearts, HEART_STEP } from "./render/hearts.ts";
import { ENTRIES } from "./data/journal.ts";
import { heirloomWares, apply, type Ware } from "./ui/port.ts";
import type { Reward } from "./ui/reward.ts";
import { loadPrefs, savePrefs, openArticles, stepArticles, PREFS_KEY, HEARTS, HEARTS_ROW, type Prefs, type Articles } from "./ui/settings.ts";
import { drawSettings } from "./render/settings.ts";


const STEP_MS = 1000 / 60;
const canvas = document.getElementById("screen") as HTMLCanvasElement;
const ctx = canvas.getContext("2d", { alpha: false })!;
ctx.imageSmoothingEnabled = false;
fitCanvas(canvas);
addEventListener("resize", () => fitCanvas(canvas));

setPreview(drawPreview); // (a ware under the cursor on the quay or in a strongroom plays its own short fight)
const keyboard = new Keyboard(window);
const pad = new Gamepad();
const presenter = new Presenter();
/** The ship's articles put to work: the keys and buttons on the inputs, the levels on the presenter and its sound. */
function applyPrefs(p: Prefs): void {
  keyboard.rebind(p.keys); pad.rebind(p.pad);
  presenter.settings.shake = p.shake; presenter.settings.flash = p.flash; presenter.sfx.mixer.levels(p.music, p.sfx);
}

export interface Game {
  world: World;
  prev: Map<number, { x: number; y: number }>;
  paused: boolean; // dev hook stops real-time stepping so scripted steps are exact
  override: number | null; // scripted input mask (dev only)
  presenter: Presenter;
  menu: ChainMenu | null; // the chain at rest: the sim does not step while it is open
  lastHeld: number;
  flow: RunFlow | null; // a voyage: the chart and the ships of a run (the practice duel when null)
  journal: Journal; // the ship's log (meta, kept between sessions)
  heirlooms: Reward | null; // the old chest in the hold, open: its heirlooms laid out to choose from
  heirloom: Ware | null; // the one taken, for the next new voyage
  prefs: Prefs; // the ship's articles: the player's settings, kept between sessions
  articles: Articles | null; // the articles open (from the chain at rest, up): they take the keys
  padLast: boolean; // the last input came from the pad
  bookOpen: boolean; // the log open at its lectern
  chestIn: number; // frames until the burst chest's heirlooms are laid out
  quiet?: boolean; // (dev: the frame is not drawn, so a benchmark times only what it names)
}

// ?run=<seed> sets out on a fresh voyage; otherwise a voyage kept from the last session carries on where it stood
const query = new URLSearchParams(location.search);
// otherwise the hero is aboard his own ship (the hub): the voyage, kept or new, starts at its bell
// (?first on the dev server: a newcomer's start, the log and a kept voyage cleared first, so a playtest in a browser
// that has played before still sees what a first-time player sees)
if (import.meta.env.DEV && query.has("first")) { localStorage.removeItem(JOURNAL_KEY); localStorage.removeItem(SAVE_KEY); localStorage.removeItem(PREFS_KEY); }
const journal = loadJournal(localStorage);
/** A voyage kept from an earlier session, still to be sailed on (the chest stays shut: an heirloom is for a new one). */
const keptVoyage = (g: { journal: Journal }) => loadVoyage(localStorage, lockedBy(g.journal)) !== null;
const game: Game = { world: query.has("run") ? createWorld(1) : createHub(false, keptVoyage({ journal })), prev: new Map(), paused: false, override: null, presenter, menu: null, lastHeld: 0, flow: query.has("run") ? startRun(Number(query.get("run")) || 1, lockedBy(journal), loadPrefs(localStorage).hearts * HEART) : null, journal, heirlooms: null, heirloom: null, prefs: loadPrefs(localStorage), articles: null, padLast: false, bookOpen: false, chestIn: 0 };
// the very first launch (no articles kept yet): the ship's articles open once over his deck, so the keys are seen
// before the first press; any key, button or click closes them. Kept at once, so it is only ever the first time.
// (not for a browser driven by a script: the checks and captures start on the game itself)
// (?first: as a first launch even under a script: a playtest sees what a newcomer sees)
const firstLaunch = (localStorage.getItem(PREFS_KEY) === null && !navigator.webdriver) || query.has("first");
if (firstLaunch) { game.articles = openArticles(0, true); savePrefs(localStorage, game.prefs); }
// until his first ship is taken, a launch is a voyage already begun: the chart, its first course under the cursor, not
// his own ship at anchor (a newcomer left on the home ship found no way off it in four tries: D128)
if ((firstLaunch || !navigator.webdriver) && !journal.deeds.length && !query.has("run") && !keptVoyage({ journal })) game.flow = startRun((Date.now() >>> 3) & 0xffffff, lockedBy(journal), game.prefs.hearts * HEART, journal.rival ?? null);
applyPrefs(game.prefs);
let keptAs = "";

/** One step of a voyage: the chart and its legs, or the ship being fought on. */
export function runStep(g: Game, held: number): void {
  const fl = g.flow!;
  const s = stepFlow(fl, held);
  if (s) g.presenter.flowSound(s, g.flow?.run.state === "won");
  if (fl.mendT === MEND_FRAMES - 8) g.presenter.flowSound("mend"); // (the hearts a strongroom gave back, filling)
  // deeds done write themselves into the ship's log at once
  if (recordDeeds(g.journal, fl.deeds, fl.keepsake)) saveJournal(localStorage, g.journal);
  // the voyage over (dead or won) and the press to go on: home to the hero's own ship
  // (after a death he comes home stood by the bell: one swing and he sets out again)
  // (the press that took him home is still held: the new deck takes it as held, not as a fresh swing at the bell)
  if (s === "home") {
    const lost = fl.run.state === "dead";
    // the rival: the man who ended this voyage waits on the next; beaten, or the voyage won, he is forgotten
    const rival = lost && fl.slain ? fl.slain : fl.avenged || !lost ? null : g.journal.rival ?? null;
    if (JSON.stringify(rival) !== JSON.stringify(g.journal.rival ?? null)) { g.journal.rival = rival; saveJournal(localStorage, g.journal); }
    g.flow = null; g.world = createHub(lost, keptVoyage(g)); g.world.prevHeld = held; g.prev.clear();
    if (lost) g.presenter.fadeIn(); // (stood by the bell, one swing from the next voyage; the chest is still his, below in the hold)
    return;
  }
  const key = voyageKey(fl);
  if (key !== keptAs) { keptAs = key; saveVoyage(localStorage, fl); } // written only when the voyage moves on
  if (fl.world) {
    if (g.world !== fl.world) { g.world = fl.world; g.prev.clear(); }
    simStep(g, fl.world.phase === "dead" ? 0 : held); // (his fall is not to be pressed through: the world's own restart is for the practice deck)
  }
}

/** Outside the sim: pause toggles the chain at rest; while it is open its keys work the chain instead of the hero, and
 * up opens the ship's articles over it (the settings; pause closes them again, back to the chain). The open heirloom
 * chest takes the keys the same way: left and right look, light or jump takes one. `key`, `button`: the raw key or
 * pad button newly pressed this step, for the articles' rebinding (taken every step, so none is left over). */
export function menuStep(g: Game, held: number, key = keyboard.takeKey(), button = pad.takeButton()): boolean {
  const pressed = held & ~g.lastHeld;
  g.lastHeld = held;
  if (g.articles) {
    const s = stepArticles(g.articles, g.prefs, pressed, key, button, held);
    if (s) { applyPrefs(g.prefs); savePrefs(localStorage, g.prefs); } // (first: a level's own sound is heard at the new level)
    if (s === "close") { g.articles = null; g.presenter.uiSound("uiDrop"); g.world.prevHeld = held; } // (the press that closed them is not also a swing)
    else if (s) g.presenter.uiSound(s);
    keyboard.capture = !!g.articles?.waiting; // (a line waiting: every key is the game's, even the browser's own)
    return true;
  }
  // (on the death chart, up opens the articles at the hearts line, when they are offered there)
  if (pressed & A.up && offerHearts(g)) { g.articles = openArticles(); g.articles.row = HEARTS_ROW; g.presenter.uiSound("uiPick"); return true; }
  if (g.heirlooms) {
    const rw = g.heirlooms, dir = (pressed & A.right ? 1 : 0) - (pressed & A.left ? 1 : 0);
    if (dir) { rw.cursor = (rw.cursor + dir + rw.wares.length) % rw.wares.length; g.presenter.uiSound("uiMove"); }
    else if (pressed & (A.light | A.jump)) { g.heirloom = rw.wares[rw.cursor]!; g.heirlooms = null; g.presenter.flowSound("loot"); g.world.prevHeld = held; } // (the press that chose is not also a swing)
    return true;
  }
  // (on the chart there is no deck and no chain at rest to take up: pause there opens nothing)
  if (pressed & A.pause && g.world.phase !== "board" && !(g.flow && !g.flow.world)) { g.menu = g.menu ? null : openMenu(); g.presenter.uiSound(g.menu ? "uiPick" : "uiDrop"); return true; }
  if (!g.menu) return false;
  if (pressed & A.up && !g.menu.carrying) { g.articles = openArticles(g.padLast ? 1 : 0); g.presenter.uiSound("uiPick"); return true; }
  const s = stepMenu(g.menu, g.world.build.chain, pressed);
  if (s) g.presenter.uiSound(s);
  return true;
}

/** The death chart offers more hearts: lost in the first sea, on the hearts he was made with. */
const offerHearts = (g: Game) => !!g.flow && g.flow.run.state === "dead" && g.flow.run.sea === 0 && g.flow.endT >= DEATH_END.open && g.prefs.hearts === HEARTS[0];
/** Stood at the lectern on his own ship (and not choosing from the chest): the log is open. */
const atBook = (g: Game) => { const b = g.world.hub?.book, p = g.world.player; return !!b && !g.heirlooms && Math.abs(p.x - b.x) < 18 && Math.abs(p.y - b.y) < 4; };

export function simStep(g: Game, held: number): void {
  g.prev.clear();
  for (const f of [g.world.player, ...g.world.foes]) g.prev.set(f.id, { x: f.x, y: f.y });
  step(g.world, held);
  g.presenter.consume(g.world);
  // the log opens as he steps up to the lectern and closes as he steps away, each with the page's sound
  const open = atBook(g);
  if (open !== g.bookOpen) { g.bookOpen = open; const b = g.world.hub?.book; if (b) g.presenter.soundAt("page", b.x); } // (a page turned, at the lectern; none if the deck itself is gone)
  // the old chest struck open: its heirlooms are laid out (the sim keeps still while the hero chooses)
  // (the table waits a beat after the lid bursts: the hit, its hitstop and its spark land first, then the reward)
  if (g.world.hub?.chest.open && !g.heirlooms && !g.heirloom && g.world.events.some((e) => e.t === "chestOpen")) g.chestIn = 14;
  if (g.chestIn > 0 && --g.chestIn === 0) {
    const wares = heirloomWares(lockedBy(g.journal), g.journal.keepsake);
    if (wares.length) { g.heirlooms = { wares, cursor: 0 }; g.lastHeld = held; } // (a press still held is not a choice)
  }
  // the bell rung and heard out: the kept voyage goes on, or a new one sets out (its seed from the clock: outside the
  // sim) with the heirloom taken from the chest
  if (g.world.hub?.sail && !g.flow) {
    const locked = lockedBy(g.journal), kept = loadVoyage(localStorage, locked);
    g.flow = kept ?? startRun((Date.now() >>> 3) & 0xffffff, locked, g.prefs.hearts * HEART, g.journal.rival ?? null);
    if (!kept && g.heirloom) apply(g.flow, g.heirloom);
    g.heirloom = null;
    g.presenter.flowSound("sail");
  }
}

export function render(g: Game, alpha: number): void {
  if (g.quiet) return;
  const [song, fighting, captain] = musicFor(g.flow, g.world), sfx = g.presenter.sfx;
  sfx.music.set(song, fighting, captain);
  sfx.mixer.menu(!!g.menu || !!g.articles); // (the music and the effects step back while a menu is open; the dip under hits is the presenter's)
  if (g.flow?.port) { drawPort(ctx, g.flow, g.flow.port, g.presenter.ticks()); return; }
  if (g.flow?.reward) { const t = g.presenter.ticks(); drawChart(ctx, g.flow, t); drawReward(ctx, g.flow.reward, t); return; }
  if (g.flow?.hulk) { drawHulk(ctx, g.flow, g.presenter.ticks()); if (g.articles) drawSettings(ctx, g.prefs, g.articles, g.presenter.ticks()); return; } // (alongside a derelict, D140)
  if (g.flow?.sailing && !g.flow.world) { drawLeg(ctx, g.flow, g.presenter.ticks()); if (g.articles) drawSettings(ctx, g.prefs, g.articles, g.presenter.ticks()); return; } // (a leg: the sea itself, D135)
  if (g.flow && !g.flow.world) {
    drawChart(ctx, g.flow, g.presenter.ticks());
    // a lost voyage: under his sinking boat, the next deed the log is waiting for, glinting a moment (the next goal
    // in view at the moment of loss)
    const fl = g.flow, next = fl.run.state === "dead" && fl.endT >= DEATH_END.open ? ENTRIES.find((e) => !g.journal.deeds.includes(e.id)) : undefined;
    if (next) {
      const x = W / 2 - 9, y = H - 44, t = fl.endT - DEATH_END.open;
      drawEntry(ctx, next, false, g.journal.keepsake, x, y);
      if (t < 40 && (t >> 2) % 2 === 0) { ctx.fillStyle = C.gold3; ctx.fillRect(x - 1, y - 1, 20, 1); ctx.fillRect(x - 1, y + 30, 20, 1); ctx.fillRect(x - 1, y, 1, 30); ctx.fillRect(x + 18, y, 1, 30); }
    }
    // the man whose blow it was, stood on the planks under the red pennant his ship will fly on the next voyage's chart
    // (what killed him seen, and that it is remembered: second stage, research/audit/critic-stage2.md, blocker 2)
    if (fl.run.state === "dead" && fl.slain && fl.endT >= DEATH_END.open) {
      const kx = W / 2 - 50, ky = H - 12, t = g.presenter.ticks();
      ctx.fillStyle = C.ink; ctx.fillRect(kx - 14, ky, 28, 3); ctx.fillStyle = C.wood2; ctx.fillRect(kx - 13, ky, 26, 1);
      g.presenter.drawStill(ctx, fl.slain.type, kx, ky, 1, t);
      const py = ky - 62, fl2 = (t >> 4) % 2; ctx.fillStyle = C.ink; ctx.fillRect(kx - 12, py, 1, 20); ctx.fillRect(kx - 11, py - 1, 10, 7); ctx.fillStyle = C.red2; ctx.fillRect(kx - 11, py, 9, 5 - fl2); ctx.fillStyle = C.steel3; ctx.fillRect(kx - 8, py + 1, 2, 2);
    }
    // lost in the first sea on the hearts he was made with: beside it, six hearts with four lit and a gold arrow up:
    // up opens the articles at the hearts line (an easier sea offered where the stuck player is, without shame)
    if (offerHearts(g)) {
      const hx = W / 2 + 20, hy = H - 30;
      ctx.fillStyle = C.wood0; ctx.fillRect(hx - 8, hy - 8, HEARTS[1] * HEART_STEP + 4, 17); ctx.fillStyle = C.steel1; ctx.fillRect(hx - 7, hy - 7, HEARTS[1] * HEART_STEP + 2, 15);
      drawHearts(ctx, g.prefs.hearts * HEART, HEARTS[1] * HEART, hx, hy); // (the game's own hearts, not diamonds of their own)
      const ax = hx + g.prefs.hearts * HEART_STEP, cy = hy - 14 - (((g.presenter.ticks() >> 4) % 2)); ctx.fillStyle = C.gold2; ctx.fillRect(ax, cy, 1, 1); ctx.fillRect(ax - 1, cy + 1, 3, 1); ctx.fillRect(ax - 2, cy + 2, 2, 1); ctx.fillRect(ax + 1, cy + 2, 2, 1);
    }
    if (g.articles) drawSettings(ctx, g.prefs, g.articles, g.presenter.ticks()); // (opened from here, over the chart)
    return;
  }
  g.presenter.draw(ctx, g.world, g.prev, alpha);
  // the last flagship taken: the fight fades out to the voyage's end, which comes up out of the same dark
  // (his death in a voyage: the dark round him closes to black over the beat's last frames, and the chart opens out of it)
  const fw = g.flow?.world, out = fw?.phase === "won" && lastFight(g.flow!) ? (fw.phaseT - AFTER_WIN) / END.out : fw?.phase === "dead" ? (fw.phaseT - (DEATH_END.beat - DEATH_END.dark)) / DEATH_END.dark : 0;
  if (out > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.min(1, out); ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (g.heirlooms) drawReward(ctx, g.heirlooms, g.presenter.ticks());
  // stood at the lectern on his own ship, the hero has the log open
  if (atBook(g)) drawJournal(ctx, g.journal, g.presenter.ticks());
  if (g.articles) { drawSettings(ctx, g.prefs, g.articles, g.presenter.ticks()); return; }
  if (g.menu) drawChainMenu(ctx, g.world.build.chain, g.menu, g.world.player.state === "attack" || g.world.player.comboGrace > 0 ? g.world.player.chainIx : 0, performance.now() / 16.7 | 0, { talismans: g.world.mods.map((m) => m.id), trophies: g.world.build.trophies, tattoos: g.world.build.tattoos, inks: g.world.build.inks });
}

/** One step of the game as it is played: the keyboard and the pad read, the menus first, then the voyage or the deck. */
export function liveStep(g: Game): void {
  const kb = keyboard.held(), pd = pad.held(), held = g.override ?? (kb | pd);
  if (pd) g.padLast = true; else if (kb) g.padLast = false; // (the articles open on the pad's column for a pad player)
  if (!menuStep(g, held)) { if (g.flow) runStep(g, held & ~A.pause); else simStep(g, held & ~A.pause); }
  tickPreview(); // (a ware's preview runs on the game's own step)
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
    while (acc >= STEP_MS) { liveStep(game); acc -= STEP_MS; }
  } else acc = 0;
  render(game, game.paused || game.menu ? 1 : acc / STEP_MS);
}
requestAnimationFrame(frame);

if (import.meta.env.DEV) {
  import("./dev.ts").then((m) => {
    m.installDevHook(game);
    // ?sandbox=<modifier id>: straight into that modifier's scene, to play it by hand
    const id = query.get("sandbox");
    if (id) (window as unknown as { __salt: { sandbox: (id: string) => string } }).__salt.sandbox(id);
  });
}
