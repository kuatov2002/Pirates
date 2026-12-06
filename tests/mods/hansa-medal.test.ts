// mod.hansa-medal: «Медаль ганзы», a talisman: discounts in the port's shops.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { price, PORT } from "../../src/ui/port.ts";

describe("Медаль ганзы (mod.hansa-medal)", () => {
  it("along the stalls every price that is more than a coin is a coin less", () => {
    const fl = playScene("mod-hansa-medal").fl!;
    for (const w of fl.port!.wares) if (w) expect(price(w, fl)).toBe(PORT.price[w.kind] > 1 ? PORT.price[w.kind] - 1 : PORT.price[w.kind]);
    expect(fl.port!.wares.some((w) => w && PORT.price[w.kind] > 1)).toBe(true);
  });
});
