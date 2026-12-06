import { describe, it, expect } from "vitest";
import { HEART } from "../src/data/combat.ts";
import { A } from "../src/sim/actions.ts";
import { startRun } from "../src/ui/runflow.ts";
import { openPort, stepPort, PORT, BELL, PLANK, price } from "../src/ui/port.ts";

function quay(gold: number) {
  const fl = startRun(11);
  fl.run.gold = gold;
  return { fl, p: openPort(fl) };
}
const go = (fl: ReturnType<typeof startRun>, p: ReturnType<typeof openPort>, i: number) => { while (p.cursor !== i) stepPort(fl, p, A.right); };

describe("the port (g5.port)", () => {
  it("buying a technique takes its price and puts it in the chain's empty slot", () => {
    const { fl, p } = quay(20);
    const i = p.wares.findIndex((w) => w?.kind === "tech"), w = p.wares[i]!;
    go(fl, p, i);
    expect(stepPort(fl, p, A.light)).toBe("buy");
    expect(fl.run.gold).toBe(20 - price(w));
    expect(fl.build.chain).toContain((w as { id: string }).id);
    expect(p.wares[i]).toBe(null);
    expect(stepPort(fl, p, A.light)).toBe("refuse"); // sold: an empty crate
  });
  it("a short purse is refused, and a full chain takes no more blows until it is longer", () => {
    const { fl, p } = quay(0);
    go(fl, p, 0);
    expect(stepPort(fl, p, A.light)).toBe("refuse");
    fl.run.gold = 50; fl.build.chain = ["light1", "light2", "light3", "lunge"];
    expect(stepPort(fl, p, A.light)).toBe("refuse");
    const slot = p.wares.findIndex((w) => w?.kind === "slot");
    if (slot >= 0) { go(fl, p, slot); expect(stepPort(fl, p, A.light)).toBe("buy"); expect(fl.build.chain.length).toBe(5); }
  });
  it("the bell restocks the stalls for a coin; the charms, the stores and the surgeon do what they say", () => {
    const { fl, p } = quay(30);
    go(fl, p, BELL(p));
    expect(stepPort(fl, p, A.light)).toBe("bell");
    expect(fl.run.gold).toBe(30 - PORT.restock);
    const t = p.wares.findIndex((w) => w?.kind === "talisman");
    if (t >= 0) { const id = (p.wares[t] as { id: string }).id; go(fl, p, t); stepPort(fl, p, A.light); expect(fl.mods.map((m) => m.id)).toContain(id); }
    const s = p.wares.findIndex((w) => w?.kind === "stores"), before = fl.run.provisions;
    go(fl, p, s); stepPort(fl, p, A.light); expect(fl.run.provisions).toBe(before + PORT.stores);
    fl.run.hp = 2 * HEART;
    const h = p.wares.findIndex((w) => w?.kind === "surgeon");
    go(fl, p, h); stepPort(fl, p, A.light); expect(fl.run.hp).toBe(4 * HEART);
  });
  it("the gangplank leaves the quay", () => {
    const { fl, p } = quay(0);
    go(fl, p, PLANK(p));
    expect(stepPort(fl, p, A.light)).toBe("leave");
  });
});

describe("the tattooist (g5.tattooist)", () => {
  it("a tattoo inks the chosen slot; the blow in that slot lands 40% harder, whatever blow is put there", async () => {
    const { createWorld, step } = await import("../src/sim/world.ts");
    const { TATTOOS, TECHNIQUES } = await import("../src/data/chain.ts");
    const { attackDef } = await import("../src/sim/combat.ts");
    const { fl, p } = quay(10);
    const t = p.wares.findIndex((w) => w?.kind === "tattoo");
    go(fl, p, t);
    expect(stepPort(fl, p, A.light)).toBe("buy");
    expect(p.inking).toBe(0);
    stepPort(fl, p, A.right);
    expect(stepPort(fl, p, A.light)).toBe("ink");
    expect(fl.build.tattoos).toEqual([1]);
    const ink = fl.build.inks![0]!; // the kind the tattooist sold (D085)
    expect(TATTOOS[ink]).toBeDefined();
    // in a fight: the second slot's blow is inked
    const w = createWorld(1, "duelist");
    w.foes[0]!.x = 460; w.foes[0]!.brain.passive = true;
    w.build = fl.build;
    step(w, A.light); for (let i = 0; i < 14; i++) step(w, 0);
    step(w, A.light);
    for (let i = 0; i < 8 && w.player.attack !== "light2"; i++) step(w, 0);
    expect(attackDef(w.player)).toEqual(TATTOOS[ink].apply(TECHNIQUES.light2.attack));
    expect(w.player.chainMods).toContain("tattoo");
  });
});
