// G4 order gate (scripts/order-gate.ts): two orders of the same pieces fight differently against both foes.
import { describe, it, expect } from "vitest";
import { ORDERS, FOES, measureOrder, gateHolds, isRotation } from "../scripts/order-gate.ts";

describe("blade chain order gate", () => {
  it("the two orders are not one loop read from another slot", () => {
    expect(isRotation(ORDERS.A, ORDERS.B)).toBe(false);
    expect([...ORDERS.A].sort()).toEqual([...ORDERS.B].sort());
    expect(isRotation(["a", "b", "c"] as never, ["c", "a", "b"] as never)).toBe(true);
  });
  for (const policy of ["plain", "reads"] as const) for (const foe of FOES) it(`${policy} bot against the ${foe}: the sweep trips in A and cracks the guard in B`, () => {
    const a = measureOrder(ORDERS.A, foe, 40, policy), b = measureOrder(ORDERS.B, foe, 40, policy);
    expect(a.win).toBeGreaterThan(0.7); expect(b.win).toBeGreaterThan(0.7); // both orders are playable
    expect(gateHolds(a, b)).toBe(true);
  }, 60000);
});
