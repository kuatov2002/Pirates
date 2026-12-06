// G10 (sakurai S3, S5, S6, S7): the first sea is gentle and its own. A voyage can be set out with more hearts (the
// articles' hearts line: the voyage, the fight, the surgeon and the HUD all count to it); a flagship's strongroom
// gives two hearts back; a cog met in the Baltic carries Baltic men; the very first ship always carries a man whose
// blows can be parried; up close the deckhand mostly pokes (parryable) rather than sweeps.
import { describe, it, expect } from "vitest";
import { HEART } from "../src/data/combat.ts";
import { startRun, boardingWorld, stepFlow, AFTER_WIN, MEND_FRAMES, crewOnChart } from "../src/ui/runflow.ts";
import { A } from "../src/sim/actions.ts";
import { saveVoyage, loadVoyage, SAVE_KEY } from "../src/ui/save.ts";
import { RUN } from "../src/data/seas.ts";
import { ENEMIES } from "../src/data/enemies.ts";
import { SHIP_TYPES } from "../src/data/modules.ts";

const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };

describe("the first sea", () => {
  it("a voyage set out with six hearts has six, aboard too; one saved before hearts were kept loads with four", () => {
    const fl = startRun(3, new Set(), 6 * HEART);
    expect(fl.run.hp).toBe(6 * HEART); expect(fl.run.maxHp).toBe(6 * HEART);
    const node = fl.run.seas[0]!.nodes.find((n) => n.kind === "boarding")!, w = boardingWorld(fl, node);
    expect(w.player.hp).toBe(6 * HEART); expect(w.player.maxHp).toBe(6 * HEART);
    const s = store(); saveVoyage(s, fl);
    expect(loadVoyage(s)!.run.maxHp).toBe(6 * HEART);
    const raw = JSON.parse(s.getItem(SAVE_KEY)!); delete raw.run.maxHp; s.setItem(SAVE_KEY, JSON.stringify(raw));
    expect(loadVoyage(s)!.run.maxHp).toBe(4 * HEART);
  });
  it("a cog met in the Baltic is crewed by Baltic men", () => {
    const fl = startRun(11), baltic = new Set(SHIP_TYPES.merchant.foes as readonly string[]);
    let cogs = 0;
    for (let seed = 1; seed < 400 && cogs < 20; seed++) {
      const node = { ...fl.run.seas[0]!.nodes.find((n) => n.kind === "boarding")!, ship: "cog" as const, seed, col: 2 };
      const w = boardingWorld(fl, node as never); cogs++;
      for (const f of w.foes) expect(baltic.has(f.type), `${seed}: ${f.type}`).toBe(true);
    }
    expect(cogs).toBe(20);
  });
  it("the very first ship always carries a man whose blows can be parried", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const fl = startRun(seed), node = fl.run.seas[0]!.nodes.find((n) => n.col === 0 && n.kind === "boarding");
      if (!node) continue;
      expect(boardingWorld(fl, node).foes.some((f) => RUN.parryable.includes(f.type)), `seed ${seed}`).toBe(true);
    }
  });
  it("the chart shows each ship's crew as he will meet it", () => {
    for (const seed of [3, 7, 21]) {
      const fl = startRun(seed);
      for (const [sea, nodes] of fl.run.seas.entries()) { fl.run.sea = sea; for (const n of nodes.nodes.filter((x) => x.kind === "boarding").slice(0, 6)) expect(crewOnChart(fl, n), `${seed}/${sea}/${n.id}`).toBe(boardingWorld(fl, n).foes.length); }
    }
  });
  it("up close the deckhand mostly pokes (parryable) rather than sweeps", () => {
    const wt = ENEMIES.deckhand!.ai.weights as Record<string, { near: number }>;
    expect(wt.poke!.near).toBeGreaterThan(wt.sweep!.near);
    expect(wt.poke!.near / (wt.poke!.near + wt.sweep!.near)).toBeGreaterThanOrEqual(0.65);
  });
  it("a flagship's strongroom gives two hearts back (no more than his most)", () => {
    for (const [left, most, after] of [[1, 4, 3], [3, 4, 4], [3, 6, 5]] as const) {
      const fl = startRun(4, new Set(), most * HEART), run = fl.run;
      run.at = run.seas[0]!.nodes.findIndex((n) => n.kind === "flagship");
      const w = boardingWorld(fl, run.seas[0]!.nodes[run.at]!);
      fl.world = w; w.phase = "won"; w.phaseT = AFTER_WIN; w.player.hp = left * HEART;
      stepFlow(fl, 0);
      expect(run.hp, `${left} of ${most}`).toBe(after * HEART);
      expect(fl.mended).toBe((after - left) * HEART);
      for (let i = 0; i < 200 && fl.reward; i++) stepFlow(fl, i % 2 ? 0 : A.light); // (the strongroom chosen from)
      if (after > left) expect(fl.mendT).toBeGreaterThan(MEND_FRAMES - 3); // (and the hearts it gave back fill on the chart)
    }
  });
});
