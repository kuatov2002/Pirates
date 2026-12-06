// G10 (sakurai S10): a ware is tried on the spot by playing its modifier's own scene (the one its test asserts on).
// For every modifier sold or offered: the ware maps to it, it has its scene, and that scene played with it differs from
// the same scene without it (the effect is on screen, not a generic fight). Stores, a surgeon, coins, a slot or a needle
// are not modifiers: no preview.
import { describe, it, expect } from "vitest";
import { MODS } from "../src/data/modifiers.ts";
import { isChainMod } from "../src/data/chain.ts";
import { modOfWare, type Ware } from "../src/ui/port.ts";
import { startScene, stepScene, type SceneDef } from "../src/ui/scene.ts";
import { CAPTURES } from "../scripts/capture-scripts.mjs";

const wareOf = (m: (typeof MODS)[string]): Ware | null =>
  m.slot ? ({ kind: isChainMod(m.slot) ? "chainMod" : "tech", id: m.slot } as Ware) : m.trophy ? ({ kind: "trophy", id: m.trophy } as Ware) : m.ink ? null : ({ kind: "talisman", id: m.id } as Ware);

/** What a scene comes to: every event (with its frame), the hero's and each foe's state, the voyage's purse and stores. */
function outcome(def: SceneDef, without: string[] = []): string {
  const s = startScene(def, false, without);
  for (let f = 0; f < def.frames; f++) stepScene(s);
  const w = s.fl ? s.fl.world : s.w;
  return JSON.stringify({ e: s.events.map((e) => `${e.f}:${e.t}`), p: w && [Math.round(w.player.x), w.player.hp, w.player.state], f: w?.foes.map((f) => [Math.round(f.x), f.hp, f.state, Math.round(f.posture)]), r: s.fl && [s.fl.run.gold, s.fl.run.provisions, s.fl.run.hp, s.fl.mods.length] });
}

describe("a ware tried on the spot", () => {
  it("every modifier sold or offered has its own scene, and with it fitted the scene comes out differently than without", () => {
    const same: string[] = [];
    let n = 0;
    for (const m of Object.values(MODS)) {
      const w = wareOf(m);
      if (!w) continue;
      const id = modOfWare(w), def = (CAPTURES as Record<string, SceneDef>)[MODS[id!]!.testScenario];
      expect(def, m.id).toBeDefined();
      const its = [id!, m.id, MODS[id!]!.slot, MODS[id!]!.trophy].filter((x): x is string => !!x);
      if (outcome(def!) === outcome(def!, its)) same.push(m.id);
      n++;
    }
    expect(n).toBeGreaterThan(80);
    expect(same).toEqual([]);
  }, 120000);
  it("stores, a surgeon, coins, a slot: no preview", () => {
    for (const w of [{ kind: "stores" }, { kind: "surgeon" }, { kind: "coins" }, { kind: "slot" }] as Ware[]) expect(modOfWare(w)).toBe(null);
  });
});
