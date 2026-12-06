// g9.settings-*: the ship's articles. Lines are rebound from the next key or pad button pressed (taken from any line
// that had it; the pause keys never given away), heavy puts a line back, the levels move in tenths and stay in 0..1,
// and everything is kept between sessions (a page that cannot be read gives the defaults, not a broken game).
import { describe, it, expect, vi } from "vitest";
import { openArticles, stepArticles, defaultPrefs, loadPrefs, savePrefs, BOUND, LEVELS, PREFS_KEY } from "../src/ui/settings.ts";
import { A } from "../src/sim/actions.ts";

const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
const row = (a: string) => BOUND.indexOf(a as never);

describe("the ship's articles", () => {
  it("a key line takes the next key pressed, and takes it from the line that had it", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = row("light");
    expect(stepArticles(m, p, A.light, "KeyJ", null)).toBe("uiPick"); expect(m.waiting).toBe(true);
    expect(stepArticles(m, p, 0, "KeyK", null)).toBe("uiPick"); // K was heavy's
    expect(p.keys.light[0]).toBe("KeyK"); expect(p.keys.heavy).not.toContain("KeyK"); expect(m.waiting).toBe(false);
  });
  it("a line left with nothing by a rebinding gets the rebound line's old key or button: a swap", () => {
    const p = defaultPrefs(), m = openArticles(), d = defaultPrefs(); m.row = row("jump"); m.col = 1;
    stepArticles(m, p, A.light, null, null); stepArticles(m, p, 0, null, d.pad.heavy[0]!);
    expect(p.pad.jump).toEqual(d.pad.heavy); expect(p.pad.heavy).toEqual(d.pad.jump);
    m.row = row("shoot"); m.col = 0; stepArticles(m, p, A.light, null, null); stepArticles(m, p, 0, d.keys.hook[0]!, null);
    expect(p.keys.shoot[0]).toBe(d.keys.hook[0]); expect(p.keys.hook).toEqual([d.keys.shoot[0]]);
  });
  it("a pad line takes the next button, and the pause key or button leaves the line as it was", () => {
    const p = defaultPrefs(), m = openArticles(); m.row = row("parry"); m.col = 1;
    stepArticles(m, p, A.light, null, null);
    expect(stepArticles(m, p, 0, null, 2)).toBe("uiPick"); expect(p.pad.parry).toEqual([2]);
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
    expect(stepArticles(m, p, A.heavy, null, null)).toBe("uiDrop"); expect(p.keys.jump).toEqual(defaultPrefs().keys.jump);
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
    for (let i = 0; i < BOUND.length + LEVELS.length; i++) stepArticles(m, p, A.down, null, null);
    expect(m.row).toBe(0);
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
