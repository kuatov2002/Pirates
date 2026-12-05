// Modifiers as data: each record names the hooks it answers (src/sim/mods.ts), with its Russian name, tags, rarity,
// archetype, stacking rule and the scenario that shows it. G4 brings the talisman system with one talisman per tag;
// the full ~100 (G6) are added here in the same shape. Every talisman that fires says so in the world: a chime and a
// gold glint at the hero ("talisman" event), on top of its own effect.
import type { ModHooks, HookCtx } from "../sim/mods.ts";
import type { Foe, World } from "../sim/types.ts";
import { setState, addPosture } from "../sim/body.ts";
import { ignite } from "../sim/props.ts";
import { POSTURE } from "./combat.ts";

export type Tag = "Парирование" | "Добивание" | "За бортом" | "Порох" | "Канат" | "Пистоль";
export type Kind = "chain-technique" | "chain-modifier" | "trophy-technique" | "talisman" | "cursed" | "tattoo";

export interface ModRecord extends ModHooks {
  name_ru: string;
  kind: Kind;
  tags: Tag[];
  rarity: "common" | "rare" | "epic";
  archetype: string;
  desc_ru: string;
  stacking: "linear" | "hyperbolic" | "none";
  testScenario: string;
}

const fired = (c: HookCtx, id: string) => c.w.events.push({ t: "talisman", id, x: c.w.player.x, y: c.w.player.y - 44 });
const nearestFoe = (w: World, x: number, y: number, max: number, ok: (f: Foe) => boolean = () => true) =>
  w.foes.filter((f) => f.state !== "dead" && !f.over && ok(f) && Math.hypot(f.x - x, f.y - y) < max).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];

/** Throw a foe back hard and helpless: at a low rail he goes over (the sim's overboard rule does the rest). */
function throwBack(w: World, f: Foe, dir: number, push: number) {
  f.vx = dir * push; f.vy = -1.6; f.onGround = false; setState(f, "hurt", 22);
}

export const MODS: Record<string, ModRecord> = {
  "salt-compass": {
    id: "salt-compass", name_ru: "Солёный компас", kind: "talisman", tags: ["Парирование", "За бортом"], rarity: "rare", archetype: "rail",
    desc_ru: "Идеальное парирование у борта сбрасывает врага за борт.", stacking: "none", testScenario: "talisman-compass",
    hooks: {
      onParryPerfect: (c) => {
        const w = c.w, e = c.e as { x: number; y: number };
        const f = nearestFoe(w, e.x, e.y, 50, (o) => o.state === "parried" || o.state === "stagger");
        if (!f) return;
        const dir = Math.sign(f.x - w.player.x) || 1, rail = dir > 0 ? w.level.right : w.level.left;
        if (Math.abs(rail - f.x) > 70) return; // only at the rail: elsewhere the parry is a parry
        throwBack(w, f, dir, 6.5);
        fired(c, "salt-compass");
      },
    },
  },
  "fuse-in-teeth": {
    id: "fuse-in-teeth", name_ru: "Фитиль в зубах", kind: "talisman", tags: ["Добивание", "Порох"], rarity: "rare", archetype: "powder",
    desc_ru: "Добивание поджигает ближайшую бочку.", stacking: "none", testScenario: "talisman-fuse",
    hooks: {
      onFinisher: (c) => {
        const w = c.w, b = w.barrels.filter((r) => r.alive && r.fuse === 0 && Math.abs(r.x - w.player.x) < 140).sort((a, r) => Math.abs(a.x - w.player.x) - Math.abs(r.x - w.player.x))[0];
        if (!b) return;
        ignite(b, 40); // long enough to step clear: the blast is the hero's to aim, not to eat
        fired(c, "fuse-in-teeth");
      },
    },
  },
  "witch-knot": {
    id: "witch-knot", name_ru: "Ведьмин узел", kind: "talisman", tags: ["Канат"], rarity: "rare", archetype: "rigging",
    desc_ru: "Перерубленный канат даёт порыв ветра, отбрасывающий врагов.", stacking: "none", testScenario: "talisman-knot",
    hooks: {
      onRopeCut: (c) => {
        const w = c.w, e = c.e as { x: number };
        let any = false;
        for (const f of w.foes) if (f.state !== "dead" && !f.over && Math.abs(f.x - e.x) < 90 && Math.abs(f.y - w.player.y) < 30) { throwBack(w, f, Math.sign(f.x - e.x) || 1, 4.5); any = true; }
        w.events.push({ t: "gust", x: e.x, y: w.player.y - 24, dir: Math.sign(w.player.facing) });
        if (any) fired(c, "witch-knot");
      },
    },
  },
  recoil: {
    id: "recoil", name_ru: "Отдача", kind: "talisman", tags: ["Пистоль"], rarity: "common", archetype: "pistol",
    desc_ru: "Следующий приём после выстрела отбрасывает втрое сильнее.", stacking: "linear", testScenario: "talisman-recoil",
    hooks: {
      onShot: (c) => { c.w.player.recoilUntil = c.w.tick + 150; fired(c, "recoil"); },
    },
  },
  "scorched-palms": {
    id: "scorched-palms", name_ru: "Обожжённые ладони", kind: "talisman", tags: ["Порох", "Пистоль"], rarity: "common", archetype: "powder",
    desc_ru: "Взрыв рядом заряжает пистоль.", stacking: "none", testScenario: "talisman-palms",
    hooks: {
      onExplosion: (c) => {
        const w = c.w, e = c.e as { x: number; y: number }, p = w.player;
        if (p.loaded || Math.hypot(p.x - e.x, p.y - 20 - e.y) > 110) return;
        p.loaded = true;
        w.events.push({ t: "reloaded", x: p.x, y: p.y });
        fired(c, "scorched-palms");
      },
    },
  },
  "sea-salt": {
    id: "sea-salt", name_ru: "Морская соль", kind: "talisman", tags: ["За бортом"], rarity: "common", archetype: "rail",
    desc_ru: "Каждый враг за бортом возвращает герою равновесие.", stacking: "none", testScenario: "talisman-salt",
    hooks: {
      onOverboard: (c) => {
        const p = c.w.player;
        if (p.posture === 0) return;
        addPosture(p, -POSTURE.playerMax, POSTURE.playerMax);
        p.posture = 0;
        fired(c, "sea-salt");
      },
    },
  },
};
