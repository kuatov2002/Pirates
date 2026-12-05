import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { shakeOffset } from "../src/render/shake.ts";
import { SFX, EVENT_SOUND } from "../src/data/sfx.ts";
import { maskFromPad } from "../src/input/gamepad.ts";
import { A } from "../src/sim/actions.ts";
import { createWorld, step } from "../src/sim/world.ts";
import { createBot, botInput } from "../src/sim/bot.ts";

describe("shake", () => {
  it("follows maxPx * trauma^2, integer, vertical only when small", () => {
    let maxSmall = 0, maxBig = 0, xSmall = 0;
    for (let ph = 0; ph < 200; ph++) {
      const s = shakeOffset(0.3, ph, 1, 0), b = shakeOffset(1, ph, 1, 0);
      expect(Number.isInteger(s.x) && Number.isInteger(s.y)).toBe(true);
      maxSmall = Math.max(maxSmall, Math.abs(s.y)); maxBig = Math.max(maxBig, Math.abs(b.x), Math.abs(b.y)); xSmall = Math.max(xSmall, Math.abs(s.x));
    }
    expect(xSmall).toBe(0);
    expect(maxSmall).toBeLessThanOrEqual(Math.round(4 * 0.09));
    expect(maxBig).toBe(4);
    expect(shakeOffset(0, 5, 0, 3)).toEqual({ x: 0, y: 0 }); // the setting at 0 turns it off entirely
  });
});

describe("sound coverage", () => {
  it("every sim event type has a sound in the bank and the presenter handles it", () => {
    const types = readFileSync("src/sim/types.ts", "utf8").match(/\{ t: "(\w+)"/g)!.map((m) => m.slice(6, -1));
    const presenter = readFileSync("src/render/presenter.ts", "utf8");
    for (const t of types) {
      const name = EVENT_SOUND[t as keyof typeof EVENT_SOUND];
      expect(name, t).toBeDefined();
      expect(SFX[name], t).toBeDefined();
      expect(presenter.includes(`case "${t}"`), `presenter handles ${t}`).toBe(true);
    }
  });
  it("hit sounds start with a hard attack (attack parameter 0)", () => {
    for (const k of ["hit", "hitHeavy", "hurt", "block", "parry", "shot", "finisher"] as const) expect(SFX[k][3]).toBe(0);
  });
});

describe("gamepad", () => {
  it("maps standard buttons and the stick into the same action mask", () => {
    const btn = (ids: number[]) => Array.from({ length: 17 }, (_, i) => ({ pressed: ids.includes(i) }));
    expect(maskFromPad(btn([0]), [0, 0])).toBe(A.jump);
    expect(maskFromPad(btn([4]), [0, 0])).toBe(A.parry);
    expect(maskFromPad(btn([2, 7]), [0, 0])).toBe(A.light | A.shoot);
    expect(maskFromPad(btn([]), [-0.9, 0])).toBe(A.left);
    expect(maskFromPad(btn([]), [0.2, 0.2])).toBe(0); // inside the dead zone
  });
});

describe("duellist AI", () => {
  it("uses all three attacks within a minute of fighting a skilled player", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 4 && seen.size < 3; seed++) {
      const w = createWorld(seed), bot = createBot("skilled", seed);
      for (let i = 0; i < 3600; i++) { step(w, botInput(bot, w)); for (const e of w.events) if (e.t === "telegraph") seen.add(e.attack); }
    }
    expect([...seen].sort()).toEqual(["overhead", "slash", "thrust"]);
  });
});
