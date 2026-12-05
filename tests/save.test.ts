// g5.save: a voyage is kept between sessions in a versioned record and picked up where it stood.
import { describe, it, expect, vi } from "vitest";
import { A } from "../src/sim/actions.ts";
import { step } from "../src/sim/world.ts";
import { startRun, stepFlow, SAIL_FRAMES } from "../src/ui/runflow.ts";
import { saveVoyage, loadVoyage, SAVE_KEY, SAVE_VERSION } from "../src/ui/save.ts";

class Mem { m = new Map<string, string>(); getItem(k: string) { return this.m.get(k) ?? null; } setItem(k: string, v: string) { this.m.set(k, v); } removeItem(k: string) { this.m.delete(k); } }
const press = (fl: ReturnType<typeof startRun>, a: number) => { stepFlow(fl, a); stepFlow(fl, 0); };

describe("save and continue (g5.save)", () => {
  it("on the chart: the same chart, stores, purse, build and PRNG come back", () => {
    const fl = startRun(11), store = new Mem();
    fl.run.gold = 7; fl.build.chain[3] = "keen"; fl.build.tattoos = [1]; fl.mods = [{ id: "sea-salt", stacks: 1 }];
    saveVoyage(store, fl);
    const back = loadVoyage(store)!;
    expect(back.run).toEqual(fl.run);
    expect(back.build).toEqual(fl.build);
    expect(back.mods).toEqual(fl.mods);
    expect(back.world).toBe(null);
    expect(JSON.parse(store.getItem(SAVE_KEY)!).v).toBe(SAVE_VERSION);
  });

  it("left in the middle of a boarding: back aboard the same ship from the start, the leg already paid", () => {
    const fl = startRun(3), store = new Mem();
    press(fl, A.light);
    for (let i = 0; i < SAIL_FRAMES + 2 && !fl.world; i++) stepFlow(fl, 0);
    const w = fl.world!;
    for (let i = 0; i < 20; i++) step(w, 0);
    saveVoyage(store, fl);
    const back = loadVoyage(store)!;
    expect(back.run.at).toBe(fl.run.at);
    expect(back.run.provisions).toBe(fl.run.provisions);
    expect(back.world).not.toBe(null);
    expect(back.world!.level.w).toBe(w.level.w);
    expect(back.world!.foes.map((f) => f.type)).toEqual(w.foes.map((f) => f.type));
  });

  it("a voyage that ended is forgotten; another version or a broken record is set aside, with a warning", () => {
    const fl = startRun(5), store = new Mem();
    saveVoyage(store, fl);
    fl.run.state = "dead"; saveVoyage(store, fl);
    expect(store.getItem(SAVE_KEY)).toBe(null);
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    store.setItem(SAVE_KEY, JSON.stringify({ v: SAVE_VERSION + 1, run: fl.run, build: fl.build, mods: [] }));
    expect(loadVoyage(store)).toBe(null);
    store.setItem(SAVE_KEY, "{not json");
    expect(loadVoyage(store)).toBe(null);
    expect(warn).toHaveBeenCalledTimes(2);
    expect(store.getItem(SAVE_KEY)).toBe(null);
    warn.mockRestore();
  });
});
