// g7.run-end: the end of a won voyage plays its beats (each captain with his own voice, his own blows with a bell a
// fifth up as each lands, the sail as his ship comes in, the harbour bell when she is in, the log's sound as each thing
// the voyage opened lands) and a press takes him home only once she is in and all has landed (wonHold). Each beat's
// picture is on screen, whole, on the frame its sound plays.
import { describe, it, expect } from "vitest";
import { startRun, stepFlow, END, VOYAGE_WON, endUnlocks, wonHold, unlockLands, lastFight, type RunFlow } from "../src/ui/runflow.ts";
import { shipAt, drawVoyageEnd, captainBox, carriedBox, unlockBox } from "../src/render/voyageend.ts";
import { A } from "../src/sim/actions.ts";

function setUp(trophies: string[], deeds: string[] = [], locked: string[] = []) {
  const fl = startRun(3, new Set(locked)); fl.run.state = "won"; fl.build.trophies = trophies as never; fl.deeds = deeds; fl.pause = wonHold(fl);
  return fl;
}
function play(trophies: string[], deeds: string[] = [], locked: string[] = []) {
  const fl = setUp(trophies, deeds, locked);
  const sounds: [number, string][] = []; let home = -1;
  for (let t = 0; t < wonHold(fl) + 40 && home < 0; t++) {
    const s = stepFlow(fl, t % 10 === 0 ? A.light : 0); // (pressing all the while)
    if (s === "home") home = t; else if (s) sounds.push([t, s]);
  }
  return { sounds, home, fl };
}
/** The scene drawn at end-frame t into a recorder: every filled rect in screen pixels, with the alpha it was drawn at. */
function shot(fl: RunFlow, t: number) {
  const rects: { x: number; y: number; w: number; h: number; a: number }[] = [];
  let m = [1, 0, 0, 1, 0, 0];
  const ctx = { fillStyle: "", globalAlpha: 1, setTransform: (...v: number[]) => { m = v; }, fillRect(x: number, y: number, w: number, h: number) { rects.push({ x: m[4]! + x * m[0]!, y: m[5]! + y * m[3]!, w: w * m[0]!, h: h * m[3]!, a: this.globalAlpha }); } };
  fl.endT = t; drawVoyageEnd(ctx as unknown as CanvasRenderingContext2D, fl, 0);
  return rects;
}
/** Inside the box, on that frame, the picture is drawn whole: many solid rects, none translucent. */
function whole(rects: ReturnType<typeof shot>, b: { x: number; y: number; size: number }) {
  const inside = rects.filter((r) => r.x >= b.x && r.y >= b.y && r.x + r.w <= b.x + b.size && r.y + r.h <= b.y + b.size && r.w < b.size);
  return { solid: inside.filter((r) => r.a === 1).length, faint: inside.filter((r) => r.a > 0 && r.a < 1).length };
}

describe("the end of a won voyage", () => {
  it("each captain in his own voice on his cue, his blows' bell as the glint lands, the sail, the harbour's as she comes in, then home", () => {
    const { sounds, home } = play(["anchor", "stance"]);
    expect(sounds).toEqual([[END.captain, "horn"], [END.captain + END.gap, "greatToll"], [END.captain + 2 * END.gap, "lightning"], [END.carried + END.glint, "taken"], [END.ship, "sail"], [END.ship + END.sail, "bell"]]);
    expect(home).toBeGreaterThanOrEqual(VOYAGE_WON);
  });
  it("the commodore's voice is his own lightning, never the storm's far thunder", () => {
    expect(play([]).sounds.map(([, s]) => s)).not.toContain("farStrike");
  });
  it("a blow not taken from a flagship captain lands at once, with no glint to wait for", () => {
    expect(play(["thrust"]).sounds).toContainEqual([END.carried, "taken"]);
  });
  it("a winner who took no captain's blow hears no reward for nothing", () => {
    expect(play([]).sounds.some(([, s]) => s === "taken")).toBe(false);
  });
  it("each thing the voyage opened lands with the log's own sound, and the end holds until all have landed", () => {
    const { sounds, home, fl } = play([], ["skerries", "voyage", "first-ship"], ["talisman:pilot-lantern", "tech:corkscrew"]);
    expect(endUnlocks(fl).map((e) => e.unlock.id)).toEqual(["pilot-lantern", "corkscrew"]); // (first-ship was opened on an earlier voyage)
    expect(sounds.filter(([, s]) => s === "logEntry")).toEqual([[unlockLands(0), "logEntry"], [unlockLands(1), "logEntry"]]);
    expect(sounds.map(([, s]) => s)).not.toContain("ink"); // (the tattooist's needle is not the log's)
    expect(home).toBeGreaterThan(unlockLands(1) + 20);
  });
  it("nothing new opened: no log sound, no longer hold", () => {
    const { sounds, fl } = play([], ["voyage"], []);
    expect(endUnlocks(fl)).toEqual([]);
    expect(sounds.some(([, s]) => s === "logEntry")).toBe(false);
    expect(wonHold(fl)).toBe(VOYAGE_WON);
  });
  it("every beat's picture is on screen, whole, on the frame its sound plays (never a sound on an empty or fading frame)", () => {
    const fl = setUp(["censer", "thrust"], ["skerries", "voyage"], ["talisman:pilot-lantern", "tech:corkscrew"]);
    const beats: [number, { x: number; y: number; size: number }][] = [
      [END.captain, captainBox(0)], [END.captain + END.gap, captainBox(1)], [END.captain + 2 * END.gap, captainBox(2)],
      [END.carried, carriedBox(1)], [END.carried + END.glint, carriedBox(0)], [unlockLands(0), unlockBox(0, 2)], [unlockLands(1), unlockBox(1, 2)],
    ];
    for (const [t, box] of beats) {
      const before = whole(shot(fl, t - 1), box), on = whole(shot(fl, t + 2), box); // (t + 2: past the landing's flash of light)
      expect(on.faint, `t ${t}`).toBe(0);
      expect(on.solid, `t ${t}`).toBeGreaterThan(before.solid + 10); // the picture came in on its beat, not before it
    }
  });
  it("only the last sea's flagship fades out to the voyage's end; an ordinary ship, or the first flagship, does not", () => {
    const fl = startRun(3), flag = (sea: number) => fl.run.seas[sea]!.nodes.findIndex((n) => n.kind === "flagship");
    expect(lastFight(fl)).toBe(false); // (not yet on the chart)
    fl.run.at = flag(0); expect(lastFight(fl)).toBe(false); // (all three seas are charted from the start)
    fl.run.sea = fl.run.seas.length - 1; fl.run.at = flag(fl.run.sea); expect(lastFight(fl)).toBe(true);
    fl.run.at = 0; expect(lastFight(fl)).toBe(false);
  });
  it("his ship is in sight well before a press can take him home, and in under the light by then", () => {
    expect(shipAt(END.ship + 20)! + 18).toBeGreaterThan(40); // her bow 40 px over the edge within a third of a second
    expect(shipAt(VOYAGE_WON - 20)).toBe(shipAt(END.ship + END.sail + 100)); // arrived, and still
  });
});
