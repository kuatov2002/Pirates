// The ship's articles: the player's settings. The keys and pad buttons each action is on (rebound here), and four
// levels: music, sound, screen shake, flash. Kept between sessions in localStorage; read once at start. Pure state
// and steps: the presenter draws it (render/settings.ts), main.ts applies it to the inputs and the presenter.
import { A, type ActionName } from "../sim/actions.ts";
import { DEFAULT_KEYS } from "../input/keyboard.ts";
import { DEFAULT_PAD } from "../input/gamepad.ts";

export interface Prefs { keys: Record<ActionName, string[]>; pad: Record<ActionName, number[]>; music: number; sfx: number; shake: number; flash: number }
export const PREFS_KEY = "salt-steel.prefs";
export const LEVELS = ["music", "sfx", "shake", "flash"] as const;
export type Level = (typeof LEVELS)[number];
// the actions that can be rebound, in the order the page lists them (pause stays on Esc/P and Start: the way back here)
export const BOUND: readonly ActionName[] = ["left", "right", "up", "down", "jump", "light", "heavy", "parry", "shoot", "hook"];
export const ROWS = BOUND.length + LEVELS.length;

export const defaultPrefs = (): Prefs => ({ keys: structuredClone(DEFAULT_KEYS), pad: structuredClone(DEFAULT_PAD), music: 0.7, sfx: 1, shake: 1, flash: 1 });

export interface KeyValue { getItem(k: string): string | null; setItem(k: string, v: string): void }
export function loadPrefs(store: KeyValue): Prefs {
  const d = defaultPrefs();
  try {
    const raw = store.getItem(PREFS_KEY);
    if (!raw) return d;
    const p = JSON.parse(raw) as Partial<Prefs>;
    const level = (v: unknown, def: number) => (typeof v === "number" && v >= 0 && v <= 1 ? v : def);
    return { keys: { ...d.keys, ...(p.keys ?? {}) }, pad: { ...d.pad, ...(p.pad ?? {}) }, music: level(p.music, d.music), sfx: level(p.sfx, d.sfx), shake: level(p.shake, d.shake), flash: level(p.flash, d.flash) };
  } catch (e) { console.warn("settings could not be read; the defaults are used", e); return d; } // (a page that cannot be read: the ship's own defaults, not a broken game)
}
export const savePrefs = (store: KeyValue, p: Prefs) => store.setItem(PREFS_KEY, JSON.stringify(p));

// row: the line the cursor is on; col: on an action's line, 0 its key, 1 its pad button; waiting: for the key or button
// that line is to be given (the next one pressed)
export interface Articles { row: number; col: 0 | 1; waiting: boolean }
export const openArticles = (): Articles => ({ row: 0, col: 0, waiting: false });
export type ArticlesSound = "uiMove" | "uiPick" | "uiDrop" | "close";
const STEP = 0.1;

/** One step of the page. `pressed`: actions newly pressed; `key`, `button`: a raw key code or pad button newly
 * pressed this step (for rebinding). Returns the sound, or "close" to leave the page. */
export function stepArticles(m: Articles, p: Prefs, pressed: number, key: string | null, button: number | null): ArticlesSound | null {
  if (m.waiting) {
    // Esc (or Start) leaves the line as it was; anything else is the new binding, taken from wherever it was before
    // (the pause keys and button are never given away: they are the way back here)
    if ((key && p.keys.pause.includes(key)) || (button !== null && p.pad.pause.includes(button))) { m.waiting = false; return "uiDrop"; }
    const action = BOUND[m.row]!;
    // (a key or button taken from another line: that line gets this one's old one, if that left it with none)
    if (m.col === 0 && key) {
      const from = BOUND.find((a) => a !== action && p.keys[a].includes(key)), old = p.keys[action].filter((c) => c !== key);
      for (const a of BOUND) p.keys[a] = p.keys[a].filter((c) => c !== key);
      if (from && !p.keys[from].length && old.length) { p.keys[from] = [old[0]!]; old.shift(); }
      p.keys[action] = [key, ...old].slice(0, 2); m.waiting = false; return "uiPick";
    }
    if (m.col === 1 && button !== null) {
      const from = BOUND.find((a) => a !== action && p.pad[a].includes(button)), old = p.pad[action].filter((b) => b !== button);
      for (const a of BOUND) p.pad[a] = p.pad[a].filter((b) => b !== button);
      if (from && !p.pad[from].length) p.pad[from] = old;
      p.pad[action] = [button]; m.waiting = false; return "uiPick";
    }
    return null;
  }
  if (pressed & A.pause) return "close";
  const dy = (pressed & A.down ? 1 : 0) - (pressed & A.up ? 1 : 0), dx = (pressed & A.right ? 1 : 0) - (pressed & A.left ? 1 : 0);
  if (dy) { m.row = (m.row + dy + ROWS) % ROWS; return "uiMove"; }
  if (m.row < BOUND.length) {
    if (dx) { m.col = m.col ? 0 : 1; return "uiMove"; }
    if (pressed & (A.light | A.jump)) { m.waiting = true; return "uiPick"; }
    if (pressed & A.heavy) { const a = BOUND[m.row]!, d = defaultPrefs(); if (m.col === 0) p.keys[a] = d.keys[a]; else p.pad[a] = d.pad[a]; return "uiDrop"; } // (heavy: this line back to the ship's own)
    return null;
  }
  const lv = LEVELS[m.row - BOUND.length]!;
  if (dx) { p[lv] = Math.round(Math.max(0, Math.min(1, p[lv] + dx * STEP)) * 10) / 10; return "uiMove"; }
  return null;
}
