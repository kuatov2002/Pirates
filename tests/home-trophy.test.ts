// G10 (sakurai S1): the game's headline, reading a man's signature with a perfect parry and taking it with the
// finisher, is learned at home in the first minute. The sparring dummy is marked; his slow practice stroke reads as the
// merchant guard's cleave; finished, it is in a slot on his own deck. A voyage sets out with its own (empty) slots.
import { describe, it, expect } from "vitest";
import { createHub } from "../src/sim/hub.ts";
import { step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { ENEMIES } from "../src/data/enemies.ts";
import { POSTURE } from "../src/data/combat.ts";
import { startRun } from "../src/ui/runflow.ts";

describe("the trophy taught at home", () => {
  it("the dummy is marked; a perfect parry of his practice stroke reads the cleave; the finisher takes it into a slot", () => {
    const w = createHub(), d = w.foes[0]!;
    expect(d.elite).toBe(true);
    w.player.x = d.x - 30; w.player.facing = 1; d.brain.cooldown = 1e9; step(w, 0);
    const st = ENEMIES.dummy!.attacks.pell!.startup;
    startFoeAttack(w, d, "pell");
    let read: string | null = null;
    for (let i = 1; i <= st + 20 && !read; i++) { step(w, i === st - 6 ? A.parry : 0); read = (w.events.find((e) => e.t === "read") as { trophy?: string } | undefined)?.trophy ?? null; }
    expect(read).toBe("cleave");
    d.posture = POSTURE.enemyMax - 1; d.brain.cooldown = 1e9;
    for (let i = 0; i < 60 && d.state !== "stagger"; i++) step(w, i % 30 === 0 ? A.heavy : 0);
    for (let i = 0; i < 90 && d.state !== "dead"; i++) step(w, i % 6 === 0 ? A.light : 0);
    expect(w.build.trophies).toContain("cleave");
    expect(startRun(5).build.trophies).toEqual([]); // (what is taken at home stays at home)
  });
});
