// g7.sea-skerries (D095): the second sea is the Fog Skerries: monastery cogs and ghost ships, crews of monks,
// novices, witches and drowned shades; every ship boarded there, storms too, knows her sea (its fog, its islets,
// its far bell are drawn from it).
import { describe, it, expect } from "vitest";
import { startRun, boardingWorld } from "../src/ui/runflow.ts";
import { enemyType } from "../src/data/enemies.ts";
import { SEAS } from "../src/data/seas.ts";

function crews(sea: number, seeds = 30) {
  const out: { kind: string; ship?: string; sea?: string; foes: string[] }[] = [];
  for (let seed = 1; seed <= seeds; seed++) {
    const fl = startRun(seed); fl.run.sea = sea;
    for (const n of fl.run.seas[sea]!.nodes) if (n.kind !== "port" && n.kind !== "hulk") { /* (a derelict is not boarded: D140) */ const w = boardingWorld(fl, n); out.push({ kind: n.kind, ship: n.ship, sea: w.sea, foes: w.foes.map((f) => enemyType(f.type).sea) }); }
  }
  return out;
}

describe("the Fog Skerries", () => {
  const sk = crews(1);
  it("every ship boarded in the second sea, storm and flagship too, is a Skerries ship", () => {
    for (const c of sk) expect(c.sea).toBe("skerries");
    for (const c of sk.filter((c) => c.kind !== "flagship")) expect(["cog", "ghost"]).toContain(c.ship);
    expect(sk.some((c) => c.kind === "storm")).toBe(true);
  });
  it("her crews are the Skerries' own men, a Baltic hand now and then on a ghost ship", () => {
    const all = sk.flatMap((c) => c.foes), share = all.filter((s) => s === "skerries").length / all.length;
    expect(share).toBeGreaterThan(0.8);
    for (const k of ["monk-bell", "novice-flail", "storm-witch", "fog-shade"]) expect(enemyType(k).sea).toBe("skerries");
  });
  it("the first and third seas know theirs; a storm takes one of her own sea's ships", () => {
    expect(crews(0, 10).every((c) => c.sea === "baltic")).toBe(true);
    const st = crews(2, 10);
    expect(st.every((c) => c.sea === "strait")).toBe(true);
    for (const c of st.filter((c) => c.kind === "storm")) expect(SEAS[2]!.ships).toContain(c.ship);
  });
});
