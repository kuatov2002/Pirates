import { describe, it, expect } from "vitest";
import { createWorld, step } from "../src/sim/world.ts";
import { A } from "../src/sim/actions.ts";
import { startFoeAttack } from "../src/sim/foe.ts";
import { DUELIST_ATTACKS as DA } from "../src/data/attacks.ts";
import { MODS } from "../src/data/modifiers.ts";
import { POSTURE } from "../src/data/combat.ts";

const give = (w: ReturnType<typeof createWorld>, id: string) => { w.mods.push({ id, stacks: 1 }); };
const fired = (w: ReturnType<typeof createWorld>, id: string) => w.events.some((e) => e.t === "talisman" && e.id === id);

describe("talismans (g4.talismans)", () => {
  it("every talisman is a full record: Russian name and description, tags from the six, a hook, a stacking rule, a scene", () => {
    const tags = new Set(["Парирование", "Добивание", "За бортом", "Порох", "Канат", "Пистоль"]);
    const seen = new Set<string>();
    for (const m of Object.values(MODS).filter((x) => x.kind === "talisman")) { // (the other kinds: tests/mods/records.test.ts)
      expect(m.name_ru.length).toBeGreaterThan(3);
      expect(m.desc_ru.length).toBeGreaterThan(10);
      expect(Object.keys(m.hooks).length).toBeGreaterThan(0);
      for (const t of m.tags) { expect(tags.has(t), t).toBe(true); seen.add(t); }
      expect(m.testScenario).toMatch(/^talisman-/);
    }
    expect(seen.size).toBe(6); // each tag has at least one talisman
  });

  it("Солёный компас: a perfect parry at the rail throws the foe over it; away from the rail it does not", () => {
    for (const [px, over] of [[400, true], [200, false]] as const) {
      const w = createWorld(7, "duelist"), p = w.player, f = w.foes[0]!;
      give(w, "salt-compass");
      p.x = px; p.facing = 1; f.x = px + 28; f.facing = -1; f.brain.cooldown = 1e9;
      step(w, 0);
      startFoeAttack(w, f, "slash");
      let went = false, chimed = false;
      for (let i = 1; i < DA.slash.startup + 60; i++) { step(w, i === DA.slash.startup - 6 ? A.parry : 0); went ||= w.events.some((e) => e.t === "overboard" && e.kind === "foe"); chimed ||= fired(w, "salt-compass"); }
      expect(went, `at ${px}`).toBe(over);
      expect(chimed).toBe(over);
    }
  });

  it("Фитиль в зубах: a finisher lights the nearest barrel", () => {
    const w = createWorld(7, "duelist"), p = w.player, f = w.foes[0]!;
    give(w, "fuse-teeth");
    p.x = 160; f.x = 182; f.brain.cooldown = 1e9; f.posture = POSTURE.enemyMax - 1;
    for (let i = 0; i < 40 && f.state !== "stagger"; i++) step(w, i === 0 ? A.heavy : 0);
    let lit = false;
    for (let i = 0; i < 60 && !lit; i++) { step(w, i % 6 === 0 ? A.light : 0); lit = w.barrels.some((b) => b.fuse > 0); }
    expect(lit).toBe(true);
  });

  it("Ведьмин узел: a cut rope (here the halyard at its pin) throws back the foes near it", () => {
    const w = createWorld(7, "duelist"), p = w.player, f = w.foes[0]!;
    give(w, "witch-knot");
    p.x = 150; p.facing = -1; f.x = 96; f.brain.passive = true;
    step(w, 0);
    let pushed = false;
    for (let i = 0; i < 30 && !pushed; i++) { step(w, i === 0 ? A.light : 0); pushed = fired(w, "witch-knot"); }
    expect(pushed).toBe(true);
    expect(Math.abs(f.vx)).toBeGreaterThan(2);
  });

  it("Отдача: the first blow after a shot throws the foe three times as far", () => {
    const knock = (shotFirst: boolean) => {
      const w = createWorld(7, "duelist"), p = w.player, f = w.foes[0]!;
      give(w, "recoil");
      p.x = 200; p.facing = 1; f.x = 222; f.brain.passive = true;
      step(w, 0);
      if (shotFirst) { step(w, A.shoot); for (let i = 0; i < 40; i++) step(w, 0); f.x = p.x + 22; }
      let v = 0;
      for (let i = 0; i < 20 && v === 0; i++) { step(w, i === 0 ? A.light : 0); if (f.state === "hurt") v = Math.abs(f.vx); }
      return v;
    };
    expect(knock(true)).toBeGreaterThan(knock(false) * 2.5);
  });

  it("Обожжённые ладони: a blast near the hero loads the pistol", () => {
    const w = createWorld(7, "duelist"), p = w.player;
    give(w, "scorched-palms");
    p.loaded = false; p.x = 185; w.foes[0]!.brain.passive = true;
    w.barrels[0]!.fuse = 2; // the deck barrel at x 110, 75 px off
    for (let i = 0; i < 4; i++) step(w, 0);
    expect(p.loaded).toBe(true);
    expect(w.events.some((e) => e.t === "talisman") || p.loaded).toBe(true);
  });

  it("Морская соль: a foe going over the side gives the hero his balance back", () => {
    const w = createWorld(7, "deckhand"), p = w.player, f = w.foes[0]!;
    give(w, "sea-salt");
    p.x = 428; p.facing = 1; p.posture = 60; f.x = 452; f.brain.passive = true;
    step(w, 0);
    for (let i = 0; i < 60; i++) step(w, i === 0 ? A.heavy : 0);
    expect(f.over || f.state === "dead").toBe(true);
    expect(p.posture).toBe(0);
  });
});
