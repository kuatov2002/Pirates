// Modifiers as data: each record names the hooks it answers (src/sim/mods.ts), with its Russian name, tags, rarity,
// archetype, stacking rule and the scenario that shows it. G4 brings the talisman system with one talisman per tag;
// the full ~100 (G6) are added here in the same shape. Every talisman that fires says so in the world: a chime and a
// gold glint at the hero ("talisman" event), on top of its own effect.
import type { ModHooks, HookCtx } from "../sim/mods.ts";
import type { Foe, World } from "../sim/types.ts";
import { setState, addPosture } from "../sim/body.ts";
import { ignite } from "../sim/props.ts";
import { POSTURE } from "./combat.ts";
import type { Slot } from "./chain.ts";
import type { TrophyId } from "./trophies.ts";
import type { World as W } from "../sim/types.ts";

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
  testScenario: string; // a capture in scripts/capture-scripts.mjs that shows it at work (its GIF; ?sandbox=<id> plays it)
  slot?: Slot; // a chain technique or chain modifier: what goes into a slot of the row
  trophy?: TrophyId; // a trophy technique: the captain's blow it is
  readBySim?: string; // a charm the hook bus cannot carry (it acts inside a step: a ball's or a hook's flight): the sim file that reads it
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
  "fuse-teeth": {
    id: "fuse-teeth", name_ru: "Фитиль в зубах", kind: "talisman", tags: ["Добивание", "Порох"], rarity: "rare", archetype: "powder",
    desc_ru: "Добивание поджигает ближайшую бочку.", stacking: "none", testScenario: "talisman-fuse",
    hooks: {
      onFinisher: (c) => {
        const w = c.w, b = w.barrels.filter((r) => r.alive && r.fuse === 0 && Math.abs(r.x - w.player.x) < 140).sort((a, r) => Math.abs(a.x - w.player.x) - Math.abs(r.x - w.player.x))[0];
        if (!b) return;
        ignite(b, 40); // long enough to step clear: the blast is the hero's to aim, not to eat
        fired(c, "fuse-teeth");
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
  "rusty-measure": {
    id: "rusty-measure", name_ru: "Ржавая мера", kind: "talisman", tags: ["Парирование", "Пистоль"], rarity: "rare", archetype: "pistol",
    desc_ru: "Идеальное парирование отбрасывает пулю обратно в стрелка.", stacking: "none", testScenario: "mod-rusty-measure",
    hooks: {}, readBySim: "src/sim/combat.ts", // where a ball meets the hero
  },
  "cat-paw": {
    id: "cat-paw", name_ru: "Кошачья лапа", kind: "talisman", tags: ["Канат"], rarity: "common", archetype: "rigging",
    desc_ru: "Крюк притягивает не только врага, но и бочку: она катится к ногам героя.", stacking: "none", testScenario: "mod-cat-paw",
    hooks: {}, readBySim: "src/sim/player.ts", // where the hook meets a barrel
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
  // the chain's techniques and the captains' blows, as records: what they are, where they go and the scene that shows
  // them; their working is the attack data (src/data/attacks.ts) the sim already swings
  lunge: {
    id: "lunge", name_ru: "Выпад", kind: "chain-technique", tags: [], rarity: "common", archetype: "blade", slot: "lunge",
    desc_ru: "Быстрый дальний укол с шагом вперёд.", stacking: "none", testScenario: "mod-lunge", hooks: {},
  },
  sweep: {
    id: "sweep", name_ru: "Подсечка", kind: "chain-technique", tags: [], rarity: "common", archetype: "blade", slot: "sweep",
    desc_ru: "Низкий удар, валит врага на палубу.", stacking: "none", testScenario: "mod-sweep", hooks: {},
  },
  chop: {
    id: "chop", name_ru: "Рубящий", kind: "chain-technique", tags: [], rarity: "common", archetype: "blade", slot: "chop",
    desc_ru: "Широкий рубящий удар сверху, сильнее по равновесию.", stacking: "none", testScenario: "mod-chop", hooks: {},
  },
  "guard-bash": {
    id: "guard-bash", name_ru: "Удар гардой", kind: "chain-technique", tags: [], rarity: "common", archetype: "blade", slot: "pommel",
    desc_ru: "Короткий удар гардой, ломает блок.", stacking: "none", testScenario: "mod-guard-bash", hooks: {},
  },
  // chain modifiers: each reshapes the blow after it in the row (src/data/chain.ts CHAIN_MODS)
  "heavy-hand": {
    id: "heavy-hand", name_ru: "Тяжёлая рука", kind: "chain-modifier", tags: [], rarity: "common", archetype: "blade", slot: "heavy-hand",
    desc_ru: "Следующий приём отбрасывает вдвое дальше.", stacking: "none", testScenario: "mod-heavy-hand", hooks: {},
  },
  "salt-edge": {
    id: "salt-edge", name_ru: "Солёное лезвие", kind: "chain-modifier", tags: [], rarity: "common", archetype: "blade", slot: "salt-edge",
    desc_ru: "Следующий приём бьёт по равновесию вдвое.", stacking: "none", testScenario: "mod-salt-edge", hooks: {},
  },
  "burning-blade": {
    id: "burning-blade", name_ru: "Горящий клинок", kind: "chain-modifier", tags: ["Порох"], rarity: "rare", archetype: "powder", slot: "burning-blade",
    desc_ru: "Следующий приём поджигает врага и бочку в досягаемости.", stacking: "none", testScenario: "mod-burning-blade", hooks: {},
  },
  twin: {
    id: "twin", name_ru: "Двойник", kind: "chain-modifier", tags: [], rarity: "rare", archetype: "blade", slot: "twin",
    desc_ru: "Следующий приём повторяется.", stacking: "none", testScenario: "mod-twin", hooks: {},
  },
  recoil: {
    id: "recoil", name_ru: "Отдача", kind: "chain-modifier", tags: ["Пистоль"], rarity: "common", archetype: "pistol", slot: "recoil",
    desc_ru: "Следующий приём после выстрела отбрасывает втрое сильнее.", stacking: "none", testScenario: "mod-recoil", hooks: {},
  },
  "anchor-throw": {
    id: "anchor-throw", name_ru: "Якорный бросок", kind: "trophy-technique", tags: [], rarity: "epic", archetype: "trophy", trophy: "anchor",
    desc_ru: "Бросок якоря сверху: валит с ног и пробивает палубу над трюмом.", stacking: "none", testScenario: "mod-anchor-throw", hooks: {},
  },
  "bosun-squall": {
    id: "bosun-squall", name_ru: "Шквал боцмана", kind: "trophy-technique", tags: [], rarity: "epic", archetype: "trophy", trophy: "bosun",
    desc_ru: "Пять ударов подряд, которые не отвести гардой.", stacking: "none", testScenario: "mod-bosun-squall", hooks: {},
  },
};

/** Hand a modifier to the hero, by kind: a charm onto his belt, a blow or a chain modifier into the first free slot
 * of his row (none free: the last), a captain's blow into a trophy slot (both full: the first is pushed out). */
export function grantMod(h: { build: W["build"]; mods: W["mods"] }, id: string): void {
  const m = MODS[id];
  if (!m) throw new Error(`no modifier ${id}`);
  if (m.slot) { const chain = h.build.chain, i = chain.indexOf(null); chain[i >= 0 ? i : chain.length - 1] = m.slot; return; }
  if (m.trophy) {
    const t = h.build.trophies;
    if (!t.includes(m.trophy)) { if (t.length >= 2) t.shift(); t.push(m.trophy); }
    h.build.charged[t.indexOf(m.trophy)] = true;
    return;
  }
  const held = h.mods.find((x) => x.id === id);
  if (held) held.stacks++; else h.mods.push({ id, stacks: 1 });
}

/** The talismans alone: what the charm seller and a strongroom may hold. */
export const TALISMANS = Object.keys(MODS).filter((k) => MODS[k]!.kind === "talisman" || MODS[k]!.kind === "cursed");
