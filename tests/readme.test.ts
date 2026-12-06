// g9.readme: the README says what the game is and how to run it, and what it says is true of the repo: every npm
// script it names exists, its controls table matches the default bindings, the dev scenes it names are handled.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { DEFAULT_KEYS } from "../src/input/keyboard.ts";

const md = readFileSync("README.md", "utf8"), pkg = JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> };
const KEY_NAME: Record<string, string> = { KeyA: "A", KeyD: "D", KeyW: "W", KeyS: "S", Space: "Пробел", KeyJ: "J", KeyK: "K", KeyL: "L", ShiftLeft: "Shift", KeyI: "I", KeyO: "O", Escape: "Esc", KeyP: "P", KeyZ: "Z", KeyX: "X", KeyC: "C", KeyV: "V", KeyE: "E", Enter: "Enter", Mouse0: "левая кнопка мыши", Mouse2: "правая кнопка мыши" };

describe("README", () => {
  it("describes the game and how to run it", () => {
    expect(md).toMatch(/^# Солёная сталь/);
    for (const s of ["## Запуск", "## Управление", "Node 24"]) expect(md).toContain(s);
    expect(existsSync("init.sh")).toBe(true);
  });
  it("names only npm scripts that exist", () => {
    const named = [...md.matchAll(/npm run ([a-z-]+)/g)].map((m) => m[1]!);
    expect(named.length).toBeGreaterThan(4);
    for (const n of named) expect(pkg.scripts, n).toHaveProperty(n);
  });
  it("its controls table carries every default key binding", () => {
    for (const [action, codes] of Object.entries(DEFAULT_KEYS)) for (const c of codes) {
      if (c.startsWith("Arrow")) { expect(md, action).toContain("стрелки"); continue; }
      expect(md, `${action}: ${c}`).toContain(KEY_NAME[c] ?? c);
    }
  });
  it("the dev scenes it names are ones the dev hook loads", () => {
    const dev = readFileSync("src/dev.ts", "utf8");
    for (const s of ["duel:", "ship:", "boss:", "boss2:", "boss3:", "run:"]) expect(dev, s).toContain(`"${s}`);
  });
});
