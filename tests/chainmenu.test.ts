import { describe, it, expect } from "vitest";
import { A } from "../src/sim/actions.ts";
import { openMenu, stepMenu } from "../src/ui/chainmenu.ts";
import type { Slot } from "../src/data/chain.ts";

describe("the chain at rest (g4.chain-ui)", () => {
  it("left and right move round the row; light takes a slot up, carries it, sets it down", () => {
    const chain: Slot[] = ["light1", "light2", "lunge", "keen"], m = openMenu();
    expect(stepMenu(m, chain, A.left)).toBe("uiMove");
    expect(m.cursor).toBe(3);
    stepMenu(m, chain, A.left);
    expect(stepMenu(m, chain, A.light)).toBe("uiPick");
    stepMenu(m, chain, A.left); stepMenu(m, chain, A.left);
    expect(chain).toEqual(["lunge", "light1", "light2", "keen"]);
    expect(stepMenu(m, chain, A.light)).toBe("uiDrop");
    stepMenu(m, chain, A.right);
    expect(chain).toEqual(["lunge", "light1", "light2", "keen"]); // set down: moving no longer carries
  });
  it("an empty slot cannot be taken up", () => {
    const chain: Slot[] = [null, "light1", "light2", "light3"], m = openMenu();
    expect(stepMenu(m, chain, A.light)).toBe(null);
    expect(m.carrying).toBe(false);
  });
});
