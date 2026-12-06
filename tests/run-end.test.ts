// g7.run-end: the end of a won voyage plays its beats (each captain with his own voice, his own blows with a bell a
// fifth up, the harbour bell as his ship comes in) and a press takes him home only once she is in (VOYAGE_WON).
import { describe, it, expect } from "vitest";
import { startRun, stepFlow, END, VOYAGE_WON } from "../src/ui/runflow.ts";
import { shipAt } from "../src/render/voyageend.ts";
import { A } from "../src/sim/actions.ts";

function play(trophies: string[]) {
  const fl = startRun(3); fl.run.state = "won"; fl.pause = VOYAGE_WON; fl.build.trophies = trophies as never;
  const sounds: [number, string][] = []; let home = -1;
  for (let t = 0; t < VOYAGE_WON + 40 && home < 0; t++) {
    const s = stepFlow(fl, t % 10 === 0 ? A.light : 0); // (pressing all the while)
    if (s === "home") home = t; else if (s) sounds.push([t, s]);
  }
  return { sounds, home };
}

describe("the end of a won voyage", () => {
  it("each captain in his own voice on his cue, his blows with their bell, the harbour's as she comes in, then home", () => {
    const { sounds, home } = play(["anchor", "stance"]);
    expect(sounds).toEqual([[END.captain, "horn"], [END.captain + END.gap, "greatToll"], [END.captain + 2 * END.gap, "farStrike"], [END.carried, "taken"], [END.ship + END.sail, "bell"]]);
    expect(home).toBeGreaterThanOrEqual(VOYAGE_WON);
  });
  it("a winner who took no captain's blow hears no reward for nothing", () => {
    expect(play([]).sounds.some(([, s]) => s === "taken")).toBe(false);
  });
  it("his ship is in sight well before a press can take him home, and in under the light by then", () => {
    expect(shipAt(END.ship + 20)!).toBeGreaterThan(-20); // her bow over the edge within a third of a second
    expect(shipAt(VOYAGE_WON - 20)).toBe(shipAt(END.ship + END.sail + 100)); // arrived, and still
  });
});
