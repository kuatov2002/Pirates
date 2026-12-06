// g9.ui-bans and g9.menu: the UI audit. No ·, —, →, ✦ or emoji anywhere the game could show them (the code that draws,
// outside its comments, and the page); the one font on screen has only what key and button names need; icons are pixel sprites (no
// canvas or DOM text: tests/controls-in-settings.test.ts). The game opens on the hero's own ship (the hub is its menu):
// no title screen, no title word, no intro addressed to the player.
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, sep } from "node:path";

const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(ts|mjs|html|json)$/.test(p) ? [p] : []; });
// the code without its comments (a comment may say "—"; the screen never does)
const code = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const BANNED = /[·—→✦]|\p{Extended_Pictographic}/u;

describe("the UI audit", () => {
  it("no banned glyph or emoji in the code that draws or the page (data prose such as desc_ru is never drawn)", () => {
    for (const p of [...files("src/render"), ...files("src/ui"), ...files("src/input"), "src/main.ts", "index.html"]) {
      const text = code(readFileSync(p, "utf8"));
      const hit = text.split("\n").findIndex((l) => BANNED.test(l));
      expect(hit, `${p.split(sep).join("/")}:${hit + 1}`).toBe(-1);
    }
  });
  it("the one font has only what key and button names need", () => {
    const font = readFileSync("src/render/font.ts", "utf8"), glyphs = font.match(/const GLYPHS[^{]*\{([\s\S]*?)\n\};/)![1]!;
    const keys = [...glyphs.matchAll(/(?:^|[\s,])("?)([^\s":,]+)\1:\s*"[01]{15}"/g)].map((m) => m[2]);
    expect(keys.length).toBeGreaterThanOrEqual(36);
    for (const k of keys) expect(k).toMatch(/^[A-Z0-9+\-/]$/);
  });
  it("the page holds the canvas and nothing to read; its tab title is the game's name, not one bombastic word", () => {
    const html = readFileSync("index.html", "utf8"), body = html.match(/<body>([\s\S]*)<\/body>/)![1]!;
    expect(body.replace(/<[^>]*>/g, "").trim()).toBe("");
    expect(html.match(/<title>([^<]*)<\/title>/)![1]!.trim().split(/\s+/).length).toBeGreaterThan(1);
  });
  it("the game opens on his own ship: no title screen, the hub is the menu (its bell, its log, its chest, the articles)", () => {
    const main = readFileSync("src/main.ts", "utf8");
    expect(main).toMatch(/world: query\.has\("run"\) \? createWorld\(1\) : createHub\(\)/);
    expect(readdirSync("src/ui").concat(readdirSync("src/render")).filter((f) => /title|intro|splash/i.test(f))).toEqual([]);
  });
});
