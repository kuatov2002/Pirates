// G5: whole voyages through the game's own flow (scripts/run-bot.ts plays them at scale), the crew growing along
// the chart, and the flagship's mortarmen coming down for a hero who hides below decks.
import { describe, it, expect } from "vitest";
import { step, beginBoarding } from "../src/sim/world.ts";
import { createBot, botInput } from "../src/sim/bot.ts";
import { A } from "../src/sim/actions.ts";
import { groundBelow } from "../src/sim/body.ts";
import { balticFlagship, boardingWorld, startRun, stepFlow } from "../src/ui/runflow.ts";
import { voyage } from "../scripts/voyage.ts";
import { BOSS } from "../src/data/combat.ts";
import { RUN } from "../src/data/seas.ts";

describe("a voyage from the first chart to the last flagship (g5.bot-run)", () => {
  it("a ship's crew grows along the voyage: two men on the first ships of the Baltic, a full crew in the strait", () => {
    const fl = startRun(7000);
    for (const [sea, base] of RUN.crewBase.entries()) {
      fl.run.sea = sea;
      for (const node of fl.run.seas[sea]!.nodes.filter((n) => n.kind === "boarding")) {
        const w = boardingWorld(fl, node), posts = w.level.spawns!.length;
        expect(w.foes.length).toBe(sea === 0 && node.col === 0 ? 1 : Math.min(posts, base + Math.floor(node.col / RUN.crewEvery[sea]!))); // (the first ship: one man, D127)
      }
    }
  });

  it("the bot sails whole voyages to the last flagship's fall without an error (wounds undone: a check of the flow)", () => {
    // (an immortal bot under a grenadier at a hatch's lip is hurt too often to climb out: a bot's limit, not a stall
    // of the flow (a mortal hero is dead there); so: no voyage errs, and nearly all are sailed to the end)
    const out = [7000, 7001, 7002, 7003, 7004].map((seed) => voyage(seed, "skilled", true, 60 * 60 * 40));
    expect(out.filter((v) => v.end === "error")).toEqual([]);
    expect(out.filter((v) => v.end === "won").length).toBeGreaterThanOrEqual(4);
  }, 600000);
});

describe("out of a flooded hold (g5.bot-run)", () => {
  it("the bot leaps out of water a hand below the deck onto the deck at the crew, where it held a jump and sank back", () => {
    // the Baltic flagship of voyage 7009: the hold flooded to 28 px under the hatch's deck, the crew up on the deck
    const w = balticFlagship(663915876), p = w.player, bot = createBot("skilled", 7009);
    beginBoarding(w);
    for (let t = 0; t < 200 && w.phase === "board"; t++) step(w, t % 2 ? 0 : A.light);
    for (const f of w.foes) { f.brain.cooldown = 1e9; f.brain.passive = 1 as never; }
    const hold = w.floods[0]!; hold.level = 228; hold.rate = 0;
    p.x = 176; p.y = 240; p.vx = 0; p.vy = 0; p.onGround = true;
    let out = -1;
    for (let t = 0; t < 60 * 20 && out < 0; t++) { step(w, botInput(bot, w)); if (p.y <= 200.5 && p.onGround) out = t; }
    expect(out).toBeGreaterThanOrEqual(0);
  });
});

describe("a shell marked beside the bot with a wall at his back (g5.bot-run)", () => {
  it("steps out from under it the other way, past it, rather than into the wall", () => {
    const w = balticFlagship(663915876), p = w.player, bot = createBot("skilled", 1);
    w.phase = "fight" as never;
    for (const f of w.foes) { f.brain.cooldown = 1e9; f.brain.passive = 1 as never; }
    p.x = 166; p.y = 240; p.vx = 0; p.vy = 0; p.onGround = true; // under the hatch, the hull's solid side at his left
    w.boss!.shells.push({ tx: p.x + 6, ty: p.y, t: 60, flight: 90 });
    expect(botInput(bot, w) & (A.left | A.right)).toBe(A.right);
  });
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
