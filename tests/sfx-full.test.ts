// g8.sfx-full: every sim event and every UI action has a sound, and each sound starts clearly: it reaches half
// its peak within 12 ms. The only soft starts are the swells whose softness is their meaning, named here with why.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { SFX } from "../src/data/sfx.ts";

// ZzFX builds samples with plain math; a stub AudioContext lets it load outside a browser, a fixed sequence repeats it
(globalThis as Record<string, unknown>).AudioContext = class { sampleRate = 44100; };
const zsrc = readFileSync("node_modules/zzfx/ZzFX.js", "utf8").replace(/export /g, "");
const ZZFX = new Function("Math", `${zsrc}; return ZZFX;`)({ ...Object.fromEntries(Object.getOwnPropertyNames(Math).map((k) => [k, (Math as unknown as Record<string, unknown>)[k]])), random: (() => { let s = 12345; return () => ((s = (s * 1103515245 + 12345) >>> 0) / 4294967296); })() }) as { buildSamples(...p: number[]): number[] };

const SWELLS: Record<string, string> = {
  groan: "the hull straining before a breach: the tell is the build",
  bellCreak: "the great bell drawn back on its rope: the tell is the build",
  whistle: "a shell coming down: it grows as it falls",
  horn: "a brass call, the admiral drawing his blade",
  thunderFar: "thunder far off: a roll, not a crack (the rod's own lightning is the crack)",
  gust: "wind rising across the deck",
  fogBell: "a bell far off in the fog: a swell instead of a strike",
  swingHeavy: "a heavy blade's whoosh: it builds through the swing (the hit is its own sound)",
  sail: "the sails filling as the ship gets under way",
  flood: "water rushing in through a breach",
  appear: "a shade rising out of the fog",
  incense: "a puff of incense from the censer",
  farStrike: "lightning far off in the storm: the roll, not the crack",
};

describe("the full sound set", () => {
  it("every sim event the presenter hears plays a sound", () => {
    const types = readFileSync("src/sim/types.ts", "utf8"), at = types.indexOf("export type SimEvent");
    const events = [...new Set([...types.slice(at, types.indexOf(";\n\n", at)).matchAll(/\{ t: "([^"]+)"/g)].map((m) => m[1]!))];
    const pres = readFileSync("src/render/presenter.ts", "utf8");
    expect(events.length).toBeGreaterThan(60);
    for (const e of events) {
      const k = pres.indexOf(`case "${e}"`);
      expect(k, e).toBeGreaterThan(0);
      const next = pres.indexOf("\n        case ", k + 5), seg = pres.slice(k, next > 0 ? next : k + 800);
      expect(/this\.(snd|sndScreen)\(|this\.sfx\.play\(/.test(seg), `${e} plays nothing`).toBe(true);
    }
  });
  it("every UI and voyage sound names a sound in the bank", () => {
    const names = (file: string, type: string) => [...readFileSync(file, "utf8").match(new RegExp(`export type ${type} = ([^;]+);`))![1]!.matchAll(/"([^"]+)"/g)].map((m) => m[1]!);
    const ui = [...names("src/ui/chainmenu.ts", "MenuSound"), ...names("src/ui/settings.ts", "ArticlesSound").filter((s) => s !== "close"), ...names("src/ui/runflow.ts", "FlowSound").filter((s) => s !== "home")];
    for (const s of ui) expect(Object.keys(SFX), s).toContain(s);
    expect(Object.keys(SFX)).toEqual(expect.arrayContaining(["homecoming", "restart"])); // ("home": the homecoming after a win, the restart after a death)
  });
  it("each sound starts clearly: half its peak within 12 ms, but for the named swells", () => {
    const soft: string[] = [];
    for (const [name, params] of Object.entries(SFX)) {
      const s = ZZFX.buildSamples(...(params as readonly number[] as number[]));
      let peak = 0; for (const v of s) peak = Math.max(peak, Math.abs(v));
      const ms = (s.findIndex((v) => Math.abs(v) >= peak * 0.5) / 44100) * 1000;
      if (ms > 12) soft.push(name);
    }
    expect(soft.filter((n) => !SWELLS[n])).toEqual([]);
  });
});
