// Every modifier record (D073): its data whole, the scene that shows it (its GIF, its ?sandbox=), what it links to in
// the sim, an animation for the blow it swings and a sound for everything its scene raises.
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { MODS, TALISMANS, grantMod } from "../../src/data/modifiers.ts";
import { TECHNIQUES, CHAIN_MODS, isTech } from "../../src/data/chain.ts";
import { TROPHIES } from "../../src/data/trophies.ts";
import { ENEMIES } from "../../src/data/enemies.ts";
import { EVENT_SOUND } from "../../src/data/sfx.ts";
import { TALISMAN_ICONS } from "../../src/render/icons.ts";
import { createWorld } from "../../src/sim/world.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";
import { playScene } from "./scene.ts";

const playerTags = new Set((JSON.parse(readFileSync("assets/actors/player.sprite.json", "utf8")).tags as { name: string }[]).map((t) => t.name));

describe("modifier records", () => {
  for (const [id, m] of Object.entries(MODS)) it(id, () => {
    expect(m.id).toBe(id);
    expect(m.name_ru.length && m.desc_ru.length).toBeTruthy();
    expect(CAPTURES[m.testScenario], `${id}: scene ${m.testScenario}`).toBeDefined();
    expect(existsSync(`docs/mods/${id}.gif`), `${id}: docs/mods/${id}.gif`).toBe(true);
    if (m.slot) expect(isTech(m.slot) ? !!TECHNIQUES[m.slot] : m.slot in CHAIN_MODS).toBe(true);
    if (m.trophy) expect(TROPHIES[m.trophy]).toBeDefined();
    // a charm is seen on the belt and on the stall: its own 9x9 icon
    if (m.kind === "talisman" || m.kind === "cursed") expect(TALISMAN_ICONS[id]?.length, `${id}: icon`).toBe(9);
    // the blow it swings has its own animation
    if (m.slot && isTech(m.slot)) expect(playerTags.has(TECHNIQUES[m.slot].attack.id), `${id}: player tag ${TECHNIQUES[m.slot].attack.id}`).toBe(true);
    if (m.trophy) expect(playerTags.has(TROPHIES[m.trophy].attack), `${id}: player tag ${TROPHIES[m.trophy].attack}`).toBe(true);
    // everything its scene raises is heard
    for (const e of playScene(m.testScenario).events) expect(EVENT_SOUND[e.t as keyof typeof EVENT_SOUND], `${id}: sound for ${e.t}`).toBeDefined();
  });

  it("granting puts each kind where it goes: a charm on the belt, a blow into the row, a captain's blow into a trophy slot", () => {
    for (const [id, m] of Object.entries(MODS)) {
      const w = createWorld(1);
      grantMod(w, id);
      if (m.slot) expect(w.build.chain).toContain(m.slot);
      else if (m.trophy) expect(w.build.trophies).toContain(m.trophy);
      else if (m.ink) expect(w.build.inks).toContain(m.ink);
      else expect(w.mods.map((x) => x.id)).toContain(id);
    }
  });

  it("every captain's blow is taken from a blow his enemy really throws (read on the elite, taken at the finish)", () => {
    for (const [id, t] of Object.entries(TROPHIES)) expect(ENEMIES[t.from.type]?.attacks[t.from.attack], `${id} from ${t.from.type}.${t.from.attack}`).toBeDefined();
  });

  it("every modifier of the feature list has its record, its scene and its GIF (g6.gifs)", () => {
    const list = JSON.parse(readFileSync("feature_list.json", "utf8")) as { id: string }[] | { features: { id: string }[] };
    const ids = (Array.isArray(list) ? list : list.features).filter((x) => x.id.startsWith("mod.")).map((x) => x.id.slice(4));
    expect(ids.length).toBe(100);
    for (const id of ids) { expect(MODS[id], id).toBeDefined(); expect(existsSync(`docs/mods/${id}.gif`), `${id}.gif`).toBe(true); }
  });

  it("only charms are sold as charms", () => {
    for (const id of TALISMANS) expect(["talisman", "cursed"]).toContain(MODS[id]!.kind);
  });
});
