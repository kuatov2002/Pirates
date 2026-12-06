// mod.seasickness: «Морская болезнь», cursed: the heel drags the hero more; blows on a heeling deck hit harder.
import { describe, it, expect } from "vitest";
import { playScene } from "./scene.ts";
import { without } from "./without.ts";
import { CURSED } from "../../src/data/combat.ts";
import { PLAYER_ATTACKS } from "../../src/data/attacks.ts";

describe("Морская болезнь (mod.seasickness)", () => {
  it("on the heeling deck the cut bites half again as deep; the heel drags him harder", () => {
    const hit = (r: ReturnType<typeof playScene>) => r.events.find((e) => e.t === "hit")!;
    const sick = hit(playScene("mod-seasickness")), well = hit(without("mod-seasickness"));
    expect(sick.t === "hit" && sick.damage).toBe(PLAYER_ATTACKS.light1.damage * CURSED.heelBlow);
    expect(well.t === "hit" && well.damage).toBe(PLAYER_ATTACKS.light1.damage);
    const drift = (r: ReturnType<typeof playScene>) => r.w.player.x - 200;
    expect(Math.abs(drift(playScene("mod-seasickness", 10)))).toBeGreaterThan(Math.abs(drift(without("mod-seasickness", 10))) * 1.3); // (twice the pull; his acceleration lets 1.5x of it through in ten frames)
  });
});
