import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ENEMIES } from "../src/data/enemies.ts";
import { PLAYER_ATTACKS } from "../src/data/attacks.ts";

const tags = (name: string) => new Set((JSON.parse(readFileSync(`assets/actors/${name}.sprite.json`, "utf8")).tags as { name: string }[]).map((t) => t.name));
// the tags the presenter asks of a foe sprite for each state it can be in (presenter.foeTag)
const FOE_STATES = ["idle", "walk", "guard", "guardhit", "parried", "clash", "clashhigh", "hurt", "hurtheavy", "stagger", "death", "dodge", "hop", "climb", "fallen"];
const PLAYER_STATES = ["idle", "run", "jump", "fall", "land", "parry", "deflect", "block", "blockhit", "guardbreak", "hurt", "death", "shoot", "reload", "hook", "zip", "climb"];

describe("every state has its animation (a missing tag freezes the game)", () => {
  for (const T of Object.values(ENEMIES)) it(T.id, () => {
    const has = tags(T.id);
    for (const t of [...FOE_STATES, ...Object.keys(T.attacks)]) expect(has.has(t), `${T.id} lacks ${t}`).toBe(true);
  });
  it("player", () => {
    const has = tags("player");
    for (const t of [...PLAYER_STATES, ...Object.keys(PLAYER_ATTACKS)]) expect(has.has(t), `player lacks ${t}`).toBe(true);
  });
});
