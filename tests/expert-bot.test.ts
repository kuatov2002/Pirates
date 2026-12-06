// g7.expert-bot: the expert bot beats each flagship with its own four hearts, no wound undone (the recordings
// expert-boss1..3 are these fights). Its win rate from full health is low (D108): a measure of the bot and of the
// health economy, which a human playtest decides; these seeds pin that each boss can be beaten at all.
import { describe, it, expect } from "vitest";
import { balticFlagship, skerriesFlagship, straitFlagship } from "../src/ui/runflow.ts";
import { step } from "../src/sim/world.ts";
import { createBot, botInput } from "../src/sim/bot.ts";

describe("the expert bot beats each flagship, wounds and all", () => {
  for (const [name, make, seed] of [["the Baltic", balticFlagship, 11], ["the Skerries", skerriesFlagship, 1], ["the Strait", straitFlagship, 5]] as const) {
    it(`${name} flagship (seed ${seed})`, () => {
      const w = make(seed), b = createBot("expert", seed);
      for (let t = 0; t < 60 * 60 * 4 && w.phase === "fight"; t++) step(w, botInput(b, w));
      expect(w.phase).toBe("won");
      expect(w.player.hp).toBeGreaterThan(0);
      expect(w.build.trophies.length + (w.build.offer ? 1 : 0)).toBeGreaterThan(0); // (and took a captain's blow with him)
    }, 60000);
  }
});
