// g9.settings-*: the ship's articles. Lines are rebound from the next key or pad button pressed (taken from any line
// that had it; the pause keys never given away), heavy puts a line back, the levels move in tenths and stay in 0..1,
// and everything is kept between sessions (a page that cannot be read gives the defaults, not a broken game).
import { describe, it, expect, vi } from "vitest";
import { openArticles, stepArticles, defaultPrefs, loadPrefs, savePrefs, BOUND, LEVELS, PREFS_KEY, RESET_HOLD, ROWS, HEARTS_ROW } from "../src/ui/settings.ts";
import { A } from "../src/sim/actions.ts";

const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
const row = (a: string) => BOUND.indexOf(a as never);
/** Heavy held on the line until it is put back (RESET_HOLD frames); the last step's sound. */
const holdHeavy = (m: ReturnType<typeof openArticles>, p: ReturnType<typeof defaultPrefs>) => { let s = null; for (let i = 0; i < RESET_HOLD; i++) s = stepArticles(m, p, i ? 0 : A.heavy, null, null, A.heavy); stepArticles(m, p, 0, null, null, 0); return s; };

describe("the ship's articles", () => {
  it("a key line takes the next key pressed, and takes it from the line that had it", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = row("light");
    expect(stepArticles(m, p, A.light, "KeyJ", null)).toBe("uiPick"); expect(m.waiting).toBe(true);
    expect(stepArticles(m, p, 0, "KeyK", null)).toBe("uiBind"); // K was heavy's
    expect(p.keys.light[0]).toBe("KeyK"); expect(p.keys.heavy).not.toContain("KeyK"); expect(m.waiting).toBe(false);
  });
  it("a line left with nothing by a rebinding gets the rebound line's old key or button: a swap", () => {
    const p = defaultPrefs(), m = openArticles(), d = defaultPrefs(); m.row = row("jump"); m.col = 1;
    stepArticles(m, p, A.light, null, null); stepArticles(m, p, 0, null, d.pad.heavy[0]!);
    expect(p.pad.jump).toEqual(d.pad.heavy); expect(p.pad.heavy).toEqual(d.pad.jump);
    m.row = row("shoot"); m.col = 0; stepArticles(m, p, A.light, null, null); stepArticles(m, p, 0, "Space", null); // (jump's only key)
    expect(p.keys.shoot[0]).toBe("Space"); expect(p.keys.jump).toEqual([d.keys.shoot[0]]);
  });
  it("a pad line takes the next button, and the pause key or button leaves the line as it was", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = row("parry"); m.col = 1;
    stepArticles(m, p, A.light, null, null);
    expect(stepArticles(m, p, 0, null, 2)).toBe("uiBind"); expect(p.pad.parry).toEqual([2, 6]); // (its first place; its alternate stays)
    for (const a of BOUND) if (a !== "parry") expect(p.pad[a]).not.toContain(2);
    const before = structuredClone(p); stepArticles(m, p, A.light, null, null);
    expect(stepArticles(m, p, 0, "Escape", null)).toBe("uiDrop"); expect(stepArticles(m, p, 0, null, null)).toBe(null);
    stepArticles(m, p, A.light, null, null); expect(stepArticles(m, p, 0, null, p.pad.pause[0]!)).toBe("uiDrop");
    stepArticles(m, p, A.light, null, null); expect(stepArticles(m, p, 0, "KeyP", null)).toBe("uiDrop");
    expect(p).toEqual(before);
  });
  it("heavy puts a line back to the ship's own; pause closes the page", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = row("jump");
    stepArticles(m, p, A.light, null, null); stepArticles(m, p, 0, "KeyX", null);
    stepArticles(m, p, A.heavy, null, null, A.heavy); stepArticles(m, p, 0, null, null, 0); // a tap does nothing
    expect(p.keys.jump).toEqual(["KeyX"]);
    expect(holdHeavy(m, p)).toBe("uiDrop"); expect(p.keys.jump).toEqual(defaultPrefs().keys.jump);
    expect(stepArticles(m, p, A.pause, null, null)).toBe("close");
  });
  it("the levels move in tenths, left and right, and stay between 0 and 1", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = BOUND.length + LEVELS.indexOf("shake");
    for (let i = 0; i < 15; i++) stepArticles(m, p, A.left, null, null);
    expect(p.shake).toBe(0);
    for (let i = 0; i < 3; i++) stepArticles(m, p, A.right, null, null);
    expect(p.shake).toBe(0.3);
    m.row = BOUND.length + LEVELS.indexOf("sfx"); for (let i = 0; i < 5; i++) stepArticles(m, p, A.right, null, null);
    expect(p.sfx).toBe(1);
  });
  it("the cursor runs over every line and round", () => {
    const m = openArticles(), p = defaultPrefs();
    for (let i = 0; i < ROWS; i++) stepArticles(m, p, A.down, null, null);
    expect(m.row).toBe(0);
  });
  it("the key just given, still held, does nothing until it is let go (held, it would read as a press of what it now does)", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = row("jump");
    stepArticles(m, p, A.light, null, null, A.light); stepArticles(m, p, 0, "KeyS", null, 0); // (S was down's)
    expect(p.keys.jump[0]).toBe("KeyS");
    for (let i = 0; i < 6; i++) expect(stepArticles(m, p, i ? 0 : A.jump | A.down, null, null, A.jump | A.down)).toBe(null); // S held: jump and down by the new map
    expect(m.row).toBe(row("jump")); expect(m.waiting).toBe(false);
    expect(stepArticles(m, p, 0, null, null, 0)).toBe(null); // let go
    expect(stepArticles(m, p, A.down, null, null, A.down)).toBe("uiMove"); expect(m.row).toBe(row("jump") + 1);
  });
  it("a second key on a line replaces its first, never pushes its alternate out", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = row("left");
    const alt = p.keys.left[1];
    stepArticles(m, p, A.light, null, null); stepArticles(m, p, 0, "KeyZ", null);
    stepArticles(m, p, A.light, null, null); stepArticles(m, p, 0, "KeyX", null);
    expect(p.keys.left).toEqual(["KeyX", alt]);
  });
  it("the line that lost a key is lit for a moment", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = row("light");
    stepArticles(m, p, A.light, null, null); stepArticles(m, p, 0, p.keys.heavy[0]!, null);
    expect(m.changed).toEqual({ row: row("heavy"), col: 0, t: 0 });
  });
  it("the browser's own keys are refused while a line waits", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = row("jump"); stepArticles(m, p, A.light, null, null);
    for (const k of ["F5", "Tab", "MetaLeft", "AltLeft", "ControlLeft"]) expect(stepArticles(m, p, 0, k, null)).toBe(null);
    expect(m.waiting).toBe(true); expect(p.keys.jump).toEqual(defaultPrefs().keys.jump);
  });
  it("whatever is bound and reset, in any order: every line keeps a key and a button, and no key or button is on two lines", () => {
    let seed = 7; const rnd = (n: number) => ((seed = (seed * 1103515245 + 12345) >>> 0) % n);
    const keys = ["KeyA", "KeyD", "KeyW", "KeyS", "Space", "KeyJ", "KeyK", "KeyL", "KeyI", "KeyO", "KeyQ", "KeyE", "KeyR", "ArrowUp", "ShiftLeft"];
    const p = defaultPrefs(), m = openArticles();
    for (let i = 0; i < 2000; i++) {
      m.row = rnd(BOUND.length); m.col = rnd(2) as 0 | 1; m.waiting = false; m.mute = false;
      if (rnd(4) === 0) holdHeavy(m, p);
      else { stepArticles(m, p, A.light, null, null); stepArticles(m, p, 0, m.col === 0 ? keys[rnd(keys.length)]! : null, m.col === 1 ? rnd(16) : null); }
      for (const a of BOUND) { expect(p.keys[a].length, `${i} ${a} keys`).toBeGreaterThan(0); expect(p.pad[a].length, `${i} ${a} pad`).toBeGreaterThan(0); }
      const ks = BOUND.flatMap((a) => p.keys[a]), bs = BOUND.flatMap((a) => p.pad[a]);
      expect(new Set(ks).size, `${i} keys`).toBe(ks.length); expect(new Set(bs).size, `${i} pad`).toBe(bs.length);
    }
  });
  it("a kept line that is not a list of keys (or is empty) is the ship's own; the rest is kept", () => {
    const s = store(); s.setItem(PREFS_KEY, JSON.stringify({ keys: { jump: [], light: "Space", heavy: ["KeyQ"] }, pad: { left: ["x"], parry: [1] } }));
    const p = loadPrefs(s), d = defaultPrefs();
    expect(p.keys.jump).toEqual(d.keys.jump); expect(p.keys.light).toEqual(d.keys.light); expect(p.keys.heavy).toEqual(["KeyQ"]);
    expect(p.pad.left).toEqual(d.pad.left); expect(p.pad.parry).toEqual([1]);
  });
  it("the keys a browser player tries first answer by default: Z X C V E, Enter, the mouse's buttons", () => {
    const d = defaultPrefs().keys;
    expect(d.light).toEqual(expect.arrayContaining(["KeyZ", "Enter", "Mouse0"])); expect(d.heavy).toContain("KeyX");
    expect(d.parry).toEqual(expect.arrayContaining(["KeyC", "Mouse2"])); expect(d.shoot).toContain("KeyV"); expect(d.hook).toContain("KeyE");
  });
  it("opened by itself on the first launch, the page closes on any key, button or click, and changes nothing", () => {
    for (const [pressed, key, button] of [[0, "KeyF", null], [0, null, 3], [A.light, "Mouse0", null]] as const) {
      const p = defaultPrefs(), m = openArticles(0, true);
      expect(stepArticles(m, p, 0, null, null)).toBe(null);
      expect(stepArticles(m, p, pressed, key, button)).toBe("close"); expect(p).toEqual(defaultPrefs());
    }
  });
  it("his hearts on a new voyage: 4 as made, 5 or 6 for an easier sea, moved like a level and kept", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = HEARTS_ROW;
    expect(p.hearts).toBe(4);
    expect(stepArticles(m, p, A.left, null, null)).toBe(null); expect(p.hearts).toBe(4); // (never fewer than made)
    for (let i = 0; i < 5; i++) stepArticles(m, p, A.right, null, null);
    expect(p.hearts).toBe(6);
    const s = store(); savePrefs(s, p); expect(loadPrefs(s).hearts).toBe(6);
    s.setItem(PREFS_KEY, JSON.stringify({ hearts: 9 })); expect(loadPrefs(s).hearts).toBe(4);
  });
  it("kept between sessions; a page that cannot be read gives the defaults", () => {
    const s = store(), p = defaultPrefs(); p.keys.light = ["KeyQ"]; p.flash = 0.2; savePrefs(s, p);
    expect(loadPrefs(s)).toEqual(p);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    s.setItem(PREFS_KEY, "{not json"); expect(loadPrefs(s)).toEqual(defaultPrefs()); expect(warn).toHaveBeenCalled();
    s.setItem(PREFS_KEY, JSON.stringify({ shake: 7, music: -1 })); expect(loadPrefs(s)).toEqual(defaultPrefs()); // (out of range: the default)
    warn.mockRestore();
  });
});
