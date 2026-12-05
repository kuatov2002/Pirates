// G4 order gate (scripts/order-gate.ts): two orders of the same pieces fight differently against both foes.
import { describe, it, expect } from "vitest";
import { ORDERS, FOES, measureOrder, gateHolds, isRotation } from "../scripts/order-gate.ts";

describe("blade chain order gate", () => {
  it("the two orders are not one loop read from another slot", () => {
    expect(isRotation(ORDERS.A, ORDERS.B)).toBe(false);
    expect([...ORDERS.A].sort()).toEqual([...ORDERS.B].sort());
    expect(isRotation(["a", "b", "c"] as never, ["c", "a", "b"] as never)).toBe(true);
  });
  for (const foe of FOES) it(`against the ${foe}: opens from further off and trips more in one order`, () => {
    const a = measureOrder(ORDERS.A, foe, 40), b = measureOrder(ORDERS.B, foe, 40);
    expect(a.win).toBeGreaterThan(0.7); expect(b.win).toBeGreaterThan(0.7); // both orders are playable
    expect(gateHolds(a, b)).toBe(true);
  }, 60000);
});
