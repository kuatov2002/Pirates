// Second stage, fact 4 (D129): the man who ended a voyage waits on a ship of his sea on the next one, as her captain,
// marked on the chart; beaten, his ship pays a flagship's coin, and the log forgets him.
import { describe, it, expect } from "vitest";
import { startRun, stepFlow, boardingWorld, AFTER_WIN } from "../src/ui/runflow.ts";
import { step } from "../src/sim/world.ts";
import { HEALTH } from "../src/data/combat.ts";
import { loadJournal, saveJournal, freshJournal } from "../src/ui/journal.ts";

describe("the rival", () => {
  it("is named by the blow that kills, not by a fall", () => {
    const fl = startRun(5), node = fl.run.seas[0]!.nodes.find((n) => n.col === 1 && n.kind === "boarding")!;
    fl.run.at = node.id; fl.run.state = "node"; fl.world = boardingWorld(fl, node);
    const w = fl.world;
    for (let i = 0; i < 400 && w.phase === "board"; i++) { step(w, i % 2 ? 0 : 1 << 0); stepFlow(fl, 0); }
    const f = w.foes[0]!;
    w.player.hp = 1; w.player.invuln = 0; w.lastHurt = { by: f.type, tick: w.tick }; w.player.hp = 0; w.phase = "dead"; w.phaseT = 999;
    stepFlow(fl, 0);
    expect(fl.slain).toEqual({ type: f.type, sea: 0 });
  });
  it("waits as the captain of one ship of his sea, marked, and pays twice", () => {
    const fl = startRun(9, new Set(), HEALTH.player, { type: "musketeer", sea: 0 });
    const marked = fl.run.seas[0]!.nodes.filter((n) => n.rival);
    expect(marked.length).toBe(1);
    expect(marked[0]!.rival).toBe("musketeer");
    const w = boardingWorld(fl, marked[0]!), him = w.foes.find((f) => f.type === "musketeer" && f.elite);
    expect(him).toBeDefined();
    fl.run.at = marked[0]!.id; fl.run.state = "node"; fl.world = w;
    for (const f of w.foes) { f.hp = 0; f.state = "dead"; }
    w.phase = "won"; w.phaseT = AFTER_WIN + 1;
    stepFlow(fl, 0);
    expect(fl.avenged).toBe(true);
  });
  it("is kept in the log between sessions", () => {
    const store = new Map<string, string>(), kv = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
    const j = freshJournal(); j.rival = { type: "cook", sea: 1 }; saveJournal(kv, j);
    expect(loadJournal(kv).rival).toEqual({ type: "cook", sea: 1 });
  });
});
