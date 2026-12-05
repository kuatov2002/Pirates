// g5.journal / g5.inheritance: the ship's log opens kinds of things into the pools (never numbers), and the old
// chest in the hold lets the next voyage start with one heirloom.
import { describe, it, expect, vi } from "vitest";
import { A } from "../src/sim/actions.ts";
import { step } from "../src/sim/world.ts";
import { createRun } from "../src/sim/run.ts";
import { startRun, stepFlow, SAIL_FRAMES, AFTER_WIN } from "../src/ui/runflow.ts";
import { openPort, heirloomWares, apply, type Ware } from "../src/ui/port.ts";
import { openReward } from "../src/ui/reward.ts";
import { ENTRIES, LOCKABLE, HEIRLOOM } from "../src/data/journal.ts";
import { freshJournal, loadJournal, saveJournal, lockedBy, recordDeeds, JOURNAL_KEY } from "../src/ui/journal.ts";
import { createHub } from "../src/sim/hub.ts";

class Mem { m = new Map<string, string>(); getItem(k: string) { return this.m.get(k) ?? null; } setItem(k: string, v: string) { this.m.set(k, v); } removeItem(k: string) { this.m.delete(k); } }

describe("the ship's log (g5.journal)", () => {
  it("starts with everything its entries open locked; each deed opens its own, and the log keeps", () => {
    const j = freshJournal();
    expect(lockedBy(j)).toEqual(LOCKABLE);
    expect(recordDeeds(j, ["storm", "deep"], null)).toBe(true);
    expect(recordDeeds(j, ["storm"], null)).toBe(false);
    const locked = lockedBy(j);
    expect(locked.has("talisman:witch-knot")).toBe(false);
    expect(locked.has("ship:ghost")).toBe(false);
    expect(locked.has("chainMod:recoil")).toBe(true);
    const store = new Mem(); saveJournal(store, j);
    expect(loadJournal(store).deeds).toEqual(["storm", "deep"]);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    store.setItem(JOURNAL_KEY, "{broken"); expect(loadJournal(store).deeds).toEqual([]);
    store.setItem(JOURNAL_KEY, JSON.stringify({ v: 9, deeds: ["storm"] })); expect(loadJournal(store).deeds).toEqual([]);
    expect(warn).toHaveBeenCalledTimes(2); warn.mockRestore();
  });

  it("opens kinds of things only: locked ships are never met, locked charms and blows are never sold or offered", () => {
    const locked = lockedBy(freshJournal());
    for (let seed = 1; seed <= 20; seed++) for (const sea of createRun(seed, locked).seas) for (const n of sea.nodes) expect(n.ship).not.toBe("ghost");
    for (let seed = 1; seed <= 20; seed++) {
      const fl = startRun(seed, locked);
      for (const w of [...openPort(fl).wares, ...openReward(fl).wares]) {
        if (w?.kind === "talisman") expect(locked.has(`talisman:${w.id}`)).toBe(false);
        if (w?.kind === "tech") expect(locked.has(`tech:${w.id}`)).toBe(false);
        if (w?.kind === "chainMod") expect(locked.has(`chainMod:${w.id}`)).toBe(false);
      }
    }
    // every entry opens a kind, never a number
    for (const e of ENTRIES) expect(["talisman", "tech", "chainMod", "ship", "heirloom"]).toContain(e.unlock.kind);
  });

  it("deeds are recorded as they happen on a voyage: a ship taken, a blow taken (kept as a keepsake), a chest, a yard", () => {
    const fl = startRun(3);
    stepFlow(fl, A.light); stepFlow(fl, 0);
    for (let i = 0; i < SAIL_FRAMES + 2 && !fl.world; i++) stepFlow(fl, 0);
    const w = fl.world!;
    for (let i = 0; i < 20; i++) step(w, 0);
    step(w, A.jump);
    w.events.push({ t: "trophy", x: 0, y: 0, trophy: "toll" }, { t: "chestOpen", x: 0, y: 0 }, { t: "yardCut", x: 0, y: 0, x0: 0, x1: 0 });
    stepFlow(fl, 0);
    for (const f of w.foes) { f.hp = 0; f.state = "dead"; }
    for (let i = 0; i < AFTER_WIN + 4; i++) { step(w, 0); stepFlow(fl, 0); }
    expect(fl.deeds).toEqual(expect.arrayContaining(["first-trophy", "chest", "yard", "first-ship"]));
    expect(fl.keepsake).toBe("toll");
  });
});

describe("the inheritance (g5.inheritance)", () => {
  it("the old chest holds what the log has opened, up to three; the keepsake is the last blow taken", () => {
    const fresh = heirloomWares(lockedBy(freshJournal()), null);
    expect(fresh.map((w) => w.kind).sort()).toEqual(["chainMod", "stores"]);
    const j = freshJournal(); recordDeeds(j, ["first-trophy", "chest", "flagship"], "cleave");
    const all = heirloomWares(lockedBy(j), j.keepsake);
    expect(all).toHaveLength(3);
    expect(all).toContainEqual({ kind: "trophy", id: "cleave" });
  });

  it("taken, it is there when the voyage sets out", () => {
    const a = startRun(5), gold = a.run.gold;
    apply(a, { kind: "coins" } as Ware); expect(a.run.gold).toBe(gold + HEIRLOOM.purse);
    const b = startRun(5); apply(b, { kind: "trophy", id: "cleave" }); expect(b.build.trophies).toEqual(["cleave"]); expect(b.build.charged[0]).toBe(true);
    const c = startRun(5); apply(c, { kind: "chainMod", id: "keen" }); expect(c.build.chain).toContain("keen");
  });

  it("the chest stands in the hold of his own ship: down the hatch, one stroke bursts it open", () => {
    const w = createHub(), p = w.player, c = w.hub!.chest;
    w.foes[0]!.brain.cooldown = 1e9;
    p.x = c.x - 24; p.y = c.y; p.onGround = true; p.facing = 1;
    let opened = false;
    for (let i = 0; i < 40 && !opened; i++) { step(w, i === 0 ? A.light : 0); opened = w.events.some((e) => e.t === "chestOpen"); }
    expect(opened).toBe(true);
    expect(c.open).toBe(true);
    expect(c.y).toBe(w.level.holds![0]!.floor);
  });
});
