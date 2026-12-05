// G5: whole voyages through the game's own flow (scripts/run-bot.ts plays them at scale), the crew growing along
// the chart, and the flagship's mortarmen coming down for a hero who hides below decks.
import { describe, it, expect } from "vitest";
import { step } from "../src/sim/world.ts";
import { groundBelow } from "../src/sim/body.ts";
import { balticFlagship, boardingWorld, startRun, stepFlow } from "../src/ui/runflow.ts";
import { createBot, botInput } from "../src/sim/bot.ts";
import { A } from "../src/sim/actions.ts";
import { BOSS } from "../src/data/combat.ts";
import { RUN } from "../src/data/seas.ts";

describe("a voyage from the first chart to the last flagship (g5.bot-run)", () => {
  it("a ship's crew grows along the voyage: two men on the first ships of the Baltic, a full crew in the strait", () => {
    const fl = startRun(7000);
    for (const [sea, base] of RUN.crewBase.entries()) {
      fl.run.sea = sea;
      for (const node of fl.run.seas[sea]!.nodes.filter((n) => n.kind === "boarding")) {
        const w = boardingWorld(fl, node), posts = w.level.spawns!.length;
        expect(w.foes.length).toBe(Math.min(posts, base + Math.floor(node.col / RUN.crewEvery)));
      }
    }
  });

  it("the bot sails whole voyages to the last flagship's fall without an error (wounds undone: a check of the flow)", () => {
    for (const seed of [7000, 7001, 7002]) {
      const fl = startRun(seed), bot = createBot("skilled", seed);
      let t = 0;
      for (; t < 60 * 60 * 40 && fl.run.state !== "won"; t++) {
        const w = fl.world;
        const held = w && w.phase !== "board" ? botInput(bot, w) : t % 2 ? 0 : A.light; // aboard by the first way; the first course; the strongroom's first thing; the quay's gangplank comes with presses too
        if (fl.port) fl.port.cursor = fl.port.wares.length + 1; // straight to the gangplank
        stepFlow(fl, held);
        if (fl.world) { step(fl.world, held); fl.world.player.hp = 4; fl.run.hp = 4; }
      }
      expect(fl.run.state).toBe("won");
      expect(fl.run.sea).toBe(2);
    }
  }, 240000);
});

describe("the flagship's mortarmen (g5.boss1)", () => {
  it("come down for a hero who keeps below decks, and go back to the mortar once he has been out in the open as long", () => {
    const w = balticFlagship(12), p = w.player, b = w.boss!;
    for (const f of w.foes) f.brain.cooldown = 1e9;
    // down in the hold, under the deck, far from the mortar
    const hold = w.floods[0]!, x = (hold.x0 + hold.x1) / 2;
    const below = () => { p.x = x; p.y = hold.floor; p.vx = 0; p.vy = 0; p.onGround = true; };
    below(); step(w, 0);
    expect(groundBelow(w.level, p.x, -60)).toBeLessThan(p.y - 4);
    for (let t = 0; t < BOSS.coverLeave - 10; t++) { below(); step(w, 0); }
    expect(b.crewDown).toBe(false);
    const start = b.crew.map((id) => w.foes.find((f) => f.id === id)!.x);
    for (let t = 0; t < 240; t++) { below(); step(w, 0); }
    expect(b.crewDown).toBe(true);
    const crew = b.crew.map((id) => w.foes.find((f) => f.id === id)!);
    expect(crew.some((f, i) => Math.abs(f.x - p.x) < Math.abs(start[i]! - p.x) - 30)).toBe(true); // on their way to him
    // out on the open deck: they hold off going back till he has been out as long as he hid
    const open = w.level.solids.filter((s) => Math.abs(s.y0 - 200) < 1).sort((a, c) => a.x0 - c.x0)[0]!;
    const deck = () => { p.x = open.x0 + 20; p.y = open.y0; p.vx = 0; p.vy = 0; p.onGround = true; };
    deck(); step(w, 0);
    expect(b.crewDown).toBe(true);
    for (let t = 0; t < BOSS.coverLeave + 2 && b.crewDown; t++) { deck(); step(w, 0); }
    expect(b.crewDown).toBe(false);
    expect(crew.every((f, i) => f.brain.holdX === b.posts[i])).toBe(true);
  });
});
