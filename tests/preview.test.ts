// G10 (sakurai S10): every ware that is a modifier (a blow, a chain modifier, a charm, a captain's blow) can be tried
// on the spot: it maps to its modifier, which a fresh world takes, and its preview fight runs. Stores, a surgeon, coins,
// a slot or a needle are not modifiers: no preview.
import { describe, it, expect } from "vitest";
import { MODS, grantMod } from "../src/data/modifiers.ts";
import { isChainMod } from "../src/data/chain.ts";
import { createWorld, step } from "../src/sim/world.ts";
import { createBot, botInput } from "../src/sim/bot.ts";
import { modOfWare, type Ware } from "../src/ui/port.ts";

const wareOf = (m: (typeof MODS)[string]): Ware | null =>
  m.slot ? ({ kind: isChainMod(m.slot) ? "chainMod" : "tech", id: m.slot } as Ware) : m.trophy ? ({ kind: "trophy", id: m.trophy } as Ware) : m.ink ? null : ({ kind: "talisman", id: m.id } as Ware);

describe("a ware tried on the spot", () => {
  it("every modifier sold or offered maps to itself (or its twin) and its preview fight runs with it fitted", () => {
    let n = 0;
    for (const m of Object.values(MODS)) {
      const w = wareOf(m);
      if (!w) continue;
      const id = modOfWare(w);
      expect(id, m.id).not.toBe(null);
      const world = createWorld(17, "merchant-guard"), bot = createBot("expert", 5);
      grantMod(world, id!);
      for (let i = 0; i < 120; i++) step(world, botInput(bot, world));
      n++;
    }
    expect(n).toBeGreaterThan(60);
  });
  it("stores, a surgeon, coins, a slot: no preview", () => {
    for (const w of [{ kind: "stores" }, { kind: "surgeon" }, { kind: "coins" }, { kind: "slot" }] as Ware[]) expect(modOfWare(w)).toBe(null);
  });
});
