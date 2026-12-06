// The ship's articles: the player's settings. The keys and pad buttons each action is on (rebound here), and four
// levels: music, sound, screen shake, flash. Kept between sessions in localStorage; read once at start. Pure state
// and steps: the presenter draws it (render/settings.ts), main.ts applies it to the inputs and the presenter.
import { A, type ActionName } from "../sim/actions.ts";
import { DEFAULT_KEYS } from "../input/keyboard.ts";
import { DEFAULT_PAD } from "../input/gamepad.ts";

// hearts: his hearts at most on a new voyage, 4 (as made), 5 or 6: an easier sea for whoever wants it, offered as
// plainly as the sound's level (sakurai #211: never shame the player for taking it)
export interface Prefs { keys: Record<ActionName, string[]>; pad: Record<ActionName, number[]>; music: number; sfx: number; shake: number; flash: number; hearts: number }
export const HEARTS = [4, 6] as const; // (the fewest and the most)
export const PREFS_KEY = "salt-steel.prefs";
export const LEVELS = ["music", "sfx", "shake", "flash"] as const;
export type Level = (typeof LEVELS)[number];
// the actions that can be rebound, in the order the page lists them (pause stays on Esc/P and Start: the way back here)
export const BOUND: readonly ActionName[] = ["left", "right", "up", "down", "jump", "light", "heavy", "parry", "shoot", "hook"];
export const ROWS = BOUND.length + LEVELS.length + 1; // (the last line: his hearts)
export const HEARTS_ROW = BOUND.length + LEVELS.length;

export const defaultPrefs = (): Prefs => ({ keys: structuredClone(DEFAULT_KEYS), pad: structuredClone(DEFAULT_PAD), music: 0.7, sfx: 1, shake: 1, flash: 1, hearts: 4 });

export interface KeyValue { getItem(k: string): string | null; setItem(k: string, v: string): void }
export function loadPrefs(store: KeyValue): Prefs {
  const d = defaultPrefs();
  try {
    const raw = store.getItem(PREFS_KEY);
    if (!raw) return d;
    const p = JSON.parse(raw) as Partial<Prefs>;
    const level = (v: unknown, def: number) => (typeof v === "number" && v >= 0 && v <= 1 ? v : def);
    // each line checked on its own: a line that is not a list of keys (or buttons), or is empty, is the ship's own
    const keys = (v: unknown, def: string[]) => (Array.isArray(v) && v.length && v.every((c) => typeof c === "string") ? (v as string[]) : def);
    const btns = (v: unknown, def: number[]) => (Array.isArray(v) && v.length && v.every((b) => Number.isInteger(b) && b >= 0 && b < 32) ? (v as number[]) : def);
    for (const a of Object.keys(d.keys) as ActionName[]) { d.keys[a] = keys(p.keys?.[a], d.keys[a]); d.pad[a] = btns(p.pad?.[a], d.pad[a]); }
    return { keys: d.keys, pad: d.pad, music: level(p.music, d.music), sfx: level(p.sfx, d.sfx), shake: level(p.shake, d.shake), flash: level(p.flash, d.flash), hearts: Number.isInteger(p.hearts) && p.hearts! >= HEARTS[0] && p.hearts! <= HEARTS[1] ? p.hearts! : d.hearts };
  } catch (e) { console.warn("settings could not be read; the defaults are used", e); return d; } // (a page that cannot be read: the ship's own defaults, not a broken game)
}
export const savePrefs = (store: KeyValue, p: Prefs) => store.setItem(PREFS_KEY, JSON.stringify(p));

/** The most keys (or buttons) a line holds. */
const LINE = 4;
/** Put `code` on `action`'s line, in its first place (its second, an alternate, stays). Taken from the line that had
 * it; if that left the line with nothing, it gets this line's old first one (a swap). Returns the line that lost it. */
function bind<T>(lines: Record<ActionName, T[]>, action: ActionName, code: T): ActionName | null {
  if (lines[action][0] === code) return null;
  if (lines[action].includes(code)) { lines[action] = [code, ...lines[action].filter((c) => c !== code)].slice(0, LINE); return null; }
  const from = BOUND.find((a) => a !== action && lines[a].includes(code)) ?? null, replaced = lines[action][0];
  for (const a of BOUND) lines[a] = lines[a].filter((c) => c !== code);
  lines[action] = [code, ...lines[action].slice(1)].slice(0, LINE);
  if (from && !lines[from].length && replaced !== undefined) lines[from] = [replaced];
  return from;
}
/** A line back to the ship's own: each of its own keys (or buttons) taken back the same way, a line left with nothing
 * getting one this line gives up; never a key on two lines, never a line with none. Returns a line that changed. */
function reset<T>(lines: Record<ActionName, T[]>, own: Record<ActionName, T[]>, action: ActionName): ActionName | null {
  let changed: ActionName | null = null;
  for (const code of own[action]) {
    const from = BOUND.find((a) => a !== action && lines[a].includes(code));
    if (!from) continue;
    lines[from] = lines[from].filter((c) => c !== code); changed = from;
    if (!lines[from].length) { const give = lines[action].find((c) => !own[action].includes(c)); if (give !== undefined) { lines[from] = [give]; lines[action] = lines[action].filter((c) => c !== give); } }
  }
  lines[action] = [...own[action]];
  return changed;
}

// row: the line the cursor is on; col: on an action's line, 0 its key, 1 its pad button; waiting: for the key or button
// that line is to be given (the next one pressed); mute: a key or button just given, still held (nothing counts until
// all is let go: held, it would read as a press of what it now does); changed: a line that just lost or got a key, lit
// a moment; preview: a level just moved, shown on the page (the shake shakes it, the flash flashes it)
// resetT: heavy held on a line, charging to put it back to the ship's own (a tap does nothing: a binding is not undone
// by a slip of the finger)
// first: opened by itself on the game's very first launch, so the keys are seen once; any key, button or click closes it
export interface Articles { row: number; col: 0 | 1; waiting: boolean; mute: boolean; changed: { row: number; col: 0 | 1; t: number } | null; preview: { level: Level; t: number } | null; resetT: number; first?: boolean }
export const openArticles = (col: 0 | 1 = 0, first = false): Articles => ({ row: 0, col, waiting: false, mute: false, changed: null, preview: null, resetT: 0, first });
/** Frames heavy is held on a line to put it back to the ship's own. */
export const RESET_HOLD = 30;
export type ArticlesSound = "uiMove" | "uiPick" | "uiDrop" | "uiBind" | "close";
const STEP = 0.1;
// keys that are the browser's or the system's, never the game's: refused while a line waits
const NOT_OURS = /^(F\d+|Tab|Meta|OS|Alt|Control|ContextMenu|CapsLock|NumLock|ScrollLock|PrintScreen)/;

/** One step of the page. `pressed`: actions newly pressed; `held`: all held; `key`, `button`: a raw key code or pad
 * button newly pressed this step (for rebinding). Returns the sound, or "close" to leave the page. */
export function stepArticles(m: Articles, p: Prefs, pressed: number, key: string | null, button: number | null, held = 0): ArticlesSound | null {
  if (m.changed && ++m.changed.t > 24) m.changed = null;
  if (m.preview && ++m.preview.t > 24) m.preview = null;
  if (m.first) return pressed || key !== null || button !== null ? "close" : null;
  if (m.mute) { if (held) return null; m.mute = false; }
  if (m.waiting) {
    // Esc (or Start) leaves the line as it was; anything else is the new binding, taken from wherever it was before
    // (the pause keys and button are never given away: they are the way back here)
    if ((key && p.keys.pause.includes(key)) || (button !== null && p.pad.pause.includes(button))) { m.waiting = false; return "uiDrop"; }
    const action = BOUND[m.row]!;
    let lost: ActionName | null | undefined;
    if (m.col === 0 && key && !NOT_OURS.test(key)) lost = bind(p.keys, action, key);
    if (m.col === 1 && button !== null) lost = bind(p.pad, action, button);
    if (lost === undefined) return null;
    m.waiting = false; m.mute = true;
    m.changed = lost ? { row: BOUND.indexOf(lost), col: m.col, t: 0 } : null;
    return "uiBind";
  }
  if (pressed & A.pause) return "close";
  const dy = (pressed & A.down ? 1 : 0) - (pressed & A.up ? 1 : 0), dx = (pressed & A.right ? 1 : 0) - (pressed & A.left ? 1 : 0);
  if (dy) { m.row = (m.row + dy + ROWS) % ROWS; return "uiMove"; }
  if (m.row < BOUND.length) {
    if (dx) { m.col = m.col ? 0 : 1; return "uiMove"; }
    if (pressed & (A.light | A.jump)) { m.waiting = true; return "uiPick"; }
    if (held & A.heavy) { // (heavy held: this line back to the ship's own)
      if (++m.resetT < RESET_HOLD) return m.resetT === 1 ? "uiMove" : null;
      const a = BOUND[m.row]!, d = defaultPrefs(), lost = m.col === 0 ? reset(p.keys, d.keys, a) : reset(p.pad, d.pad, a);
      m.changed = lost ? { row: BOUND.indexOf(lost), col: m.col, t: 0 } : null; m.mute = true; m.resetT = 0;
      return "uiDrop";
    }
    m.resetT = 0;
    return null;
  }
  if (m.row === HEARTS_ROW) { if (!dx) return null; const h = Math.max(HEARTS[0], Math.min(HEARTS[1], p.hearts + dx)); if (h === p.hearts) return null; p.hearts = h; return "uiMove"; }
  const lv = LEVELS[m.row - BOUND.length]!;
  if (dx) { p[lv] = Math.round(Math.max(0, Math.min(1, p[lv] + dx * STEP)) * 10) / 10; m.preview = { level: lv, t: 0 }; return "uiMove"; }
  return null;
}
