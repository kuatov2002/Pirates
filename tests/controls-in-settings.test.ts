// g9.controls-in-settings: the controls are named in one place on screen, the ship's articles (render/settings.ts).
// Nothing else draws text (no fillText, no strokeText, no DOM text), nothing else uses the pixel font, and the page
// holds no words of its own: only key names on keycaps and button names on the pad's buttons.
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, sep } from "node:path";

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : p.endsWith(".ts") ? [p] : []; });
const src = files("src").map((p) => ({ p: p.split(sep).join("/"), text: readFileSync(p, "utf8") }));

describe("the controls are named only in the settings", () => {
  it("no file draws canvas text or puts text in the page", () => {
    for (const { p, text } of src) {
      expect(text, p).not.toMatch(/\.(fillText|strokeText)\(/);
      expect(text, p).not.toMatch(/\.(textContent|innerText|innerHTML)\s*=/);
    }
  });
  it("only the settings page uses the pixel font, and the purse its digits", () => {
    const users = src.filter(({ p, text }) => p !== "src/render/font.ts" && /from "(\.\/|\.\.\/render\/)font\.ts"/.test(text)).map(({ p }) => p);
    expect(users).toEqual(["src/render/port.ts", "src/render/settings.ts"]);
    // (second stage, D136: the coins and the stores counted in figures on their plate; numbers only, never a word)
    const port = src.find(({ p }) => p === "src/render/port.ts")!.text;
    const drawn = [...port.matchAll(/drawText\(ctx, (.*?), x \+/g)].map((m) => m[1]!.trim()); // (every call, whatever it writes)
    expect(drawn).toEqual(["String(Math.max(0, gold))", "String(Math.max(0, stores))"]);
    expect(port.split("drawText(").length - 1).toBe(2); // (and no call the pattern missed)
  });
  it("the settings page writes only key and button names, never words of its own", () => {
    const page = src.find(({ p }) => p === "src/render/settings.ts")!.text;
    // what it may write: a key's name (keyName), a face button's letter, a shoulder or trigger's two letters
    const drawn = [...page.matchAll(/drawText\(ctx,\s*([^,]+),/g)].map((m) => m[1]!.trim());
    expect(drawn.length).toBeGreaterThan(0);
    for (const d of drawn) expect(["name", "PAD_FACE[b]!", "n", '"+"'], "drawText argument").toContain(d); // (and "+", joining two keys held together)
    expect(page).toMatch(/const name = keyName\(code\)/);
    expect(page).toMatch(/const n = PAD_NAME\[b\] \?\? String\(b\)/);
    for (const m of page.match(/PAD_NAME[^=]*= \{([^}]*)\}/)![1]!.matchAll(/"([^"]*)"/g)) expect(m[1]).toMatch(/^[A-Z]{2}$/);
  });
});
