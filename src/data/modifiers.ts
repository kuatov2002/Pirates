// Modifiers as data: each record names the hooks it answers (src/sim/mods.ts), with its Russian name, tags, rarity,
// archetype, stacking rule and the scenario that shows it. G4 brings the talisman system with one talisman per tag;
// the full ~100 (G6) are added here in the same shape. Every talisman that fires says so in the world: a chime and a
// gold glint at the hero ("talisman" event), on top of its own effect.
import type { ModHooks, HookCtx } from "../sim/mods.ts";
import type { Foe, World } from "../sim/types.ts";
import { setState, addPosture } from "../sim/body.ts";
import { ignite } from "../sim/props.ts";
import { next, int } from "../sim/rng.ts";
import { POSTURE, HEALTH, HEART } from "./combat.ts";
import type { Slot, TattooId } from "./chain.ts";
import type { TrophyId } from "./trophies.ts";
import type { World as W } from "../sim/types.ts";

const BELL_STUN = 18; // frames a ring stuns the foes near: 30 left a crowd open for a free blow each (D091)
const BELL_QUIET = 300; // frames the ship's bell hums before it rings again: a ring on every perfect parry made a crowd helpless (D091)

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
  ink?: TattooId; // a tattoo: the kind of ink the tattooist puts on a slot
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
  "brass-earring": {
    id: "brass-earring", name_ru: "Медная серьга", kind: "talisman", tags: ["Парирование"], rarity: "rare", archetype: "parry",
    desc_ru: "Каждое третье идеальное парирование в бою возвращает сердце.", stacking: "none", testScenario: "mod-brass-earring",
    hooks: {
      onParryPerfect: (c) => {
        const w = c.w, n = (w.charms["brass-earring"] = (w.charms["brass-earring"] ?? 0) + 1);
        if (n % 3 !== 0 || w.player.hp >= (w.player.maxHp ?? HEALTH.player)) return; // (every perfect parry healing made the parry a fountain)
        w.player.hp = Math.min(w.player.maxHp ?? HEALTH.player, w.player.hp + HEART);
        fired(c, "brass-earring");
      },
    },
  },
  "bosun-pipe": {
    id: "bosun-pipe", name_ru: "Боцманская дудка", kind: "talisman", tags: ["Добивание"], rarity: "rare", archetype: "finisher",
    desc_ru: "Добивание оглушает врагов рядом.", stacking: "none", testScenario: "mod-bosun-pipe",
    hooks: {
      onFinisher: (c) => {
        const w = c.w, p = w.player;
        let any = false;
        for (const f of w.foes) if (f.state !== "dead" && f.state !== "stagger" && !f.over && Math.abs(f.x - p.x) < 90 && Math.abs(f.y - p.y) < 30) { setState(f, "parried", 40); f.brain.cooldown = Math.max(f.brain.cooldown, 40); any = true; }
        if (any) fired(c, "bosun-pipe");
      },
    },
  },
  "salt-pinch": {
    id: "salt-pinch", name_ru: "Горсть соли", kind: "talisman", tags: ["Добивание"], rarity: "common", archetype: "finisher",
    desc_ru: "Добивание возвращает герою равновесие.", stacking: "none", testScenario: "mod-salt-pinch",
    hooks: {
      onFinisher: (c) => { const p = c.w.player; if (p.posture === 0) return; p.posture = 0; fired(c, "salt-pinch"); },
    },
  },
  "ship-bell": {
    id: "ship-bell", name_ru: "Корабельный колокольчик", kind: "talisman", tags: ["Парирование"], rarity: "rare", archetype: "parry",
    desc_ru: "Идеальное парирование звенит и оглушает врагов рядом.", stacking: "none", testScenario: "mod-ship-bell",
    hooks: {
      onParryPerfect: (c) => {
        const w = c.w, p = w.player, last = w.charms["ship-bell"] ?? -BELL_QUIET;
        if (w.tick - last < BELL_QUIET) { w.events.push({ t: "bellHum", x: p.x, y: p.y - 40 }); return; } // still humming from the last ring: no stun yet (D091)
        w.charms["ship-bell"] = w.tick;
        let any = false;
        for (const f of w.foes) if (f.state !== "dead" && f.state !== "parried" && f.state !== "stagger" && !f.over && Math.abs(f.x - p.x) < 70 && Math.abs(f.y - p.y) < 30) { setState(f, "parried", BELL_STUN); any = true; }
        w.events.push({ t: "shipBell", x: p.x, y: p.y - 40 });
        if (any) fired(c, "ship-bell");
      },
    },
  },
  "lucky-coin": {
    id: "lucky-coin", name_ru: "Счастливая монета", kind: "talisman", tags: [], rarity: "rare", archetype: "luck",
    desc_ru: "Иногда удар не стоит сердца. Ещё монета — шанс выше, но никогда наверняка.", stacking: "hyperbolic", testScenario: "mod-lucky-coin",
    hooks: {
      onHurt: (c) => {
        const w = c.w, e = c.e as { damage?: number };
        if (!e.damage || w.player.state === "dead" || !c.roll(0.25)) return; // 20% with one coin, 33% with two, 43% with three
        w.player.hp = Math.min(w.player.maxHp ?? HEALTH.player, w.player.hp + e.damage);
        w.events.push({ t: "coin", x: w.player.x, y: w.player.y - 30 });
        fired(c, "lucky-coin");
      },
    },
  },
  "rope-knife": {
    id: "rope-knife", name_ru: "Канатный нож", kind: "talisman", tags: ["Канат"], rarity: "common", archetype: "rigging",
    desc_ru: "Перерубленный канат заряжает пистоль.", stacking: "none", testScenario: "mod-rope-knife",
    hooks: {
      onRopeCut: (c) => { const p = c.w.player; if (p.loaded) return; p.loaded = true; c.w.events.push({ t: "reloaded", x: p.x, y: p.y }); fired(c, "rope-knife"); },
    },
  },
  snuffbox: {
    id: "snuffbox", name_ru: "Табакерка", kind: "talisman", tags: ["Пистоль"], rarity: "common", archetype: "pistol",
    desc_ru: "Каждое идеальное парирование заряжает пустой пистоль на треть.", stacking: "none", testScenario: "mod-snuffbox",
    hooks: {
      onParryPerfect: (c) => {
        const w = c.w, p = w.player;
        if (p.loaded) return;
        const n = (w.charms.snuffbox = (w.charms.snuffbox ?? 0) + 1);
        fired(c, "snuffbox");
        if (n % 3 === 0) { p.loaded = true; w.events.push({ t: "reloaded", x: p.x, y: p.y }); }
      },
    },
  },
  "shark-tooth": {
    id: "shark-tooth", name_ru: "Зуб акулы", kind: "talisman", tags: ["За бортом"], rarity: "common", archetype: "rail",
    desc_ru: "Враг, ушедший за борт, роняет на палубу монеты.", stacking: "none", testScenario: "mod-shark-tooth",
    hooks: {
      onOverboard: (c) => {
        // (they spring up on the hero's own planks, a stride to the side he threw him over: seen, and his to pick up)
        const w = c.w, e = c.e as { x: number }, p = w.player, side = Math.sign(e.x - p.x) || p.facing;
        for (let i = 0; i < 2; i++) w.coins.push({ x: p.x + side * (18 + i * 10), y: p.y - 6, vx: side * next(w.rng) * 0.4, vy: -2.2 - next(w.rng), taken: false, t: 0, spin: int(w.rng, 0, 3) });
        fired(c, "shark-tooth");
      },
    },
  },
  "bullet-charm": {
    id: "bullet-charm", name_ru: "Пуля на шнурке", kind: "talisman", tags: ["Пистоль"], rarity: "rare", archetype: "pistol",
    desc_ru: "Первый выстрел в бою не разряжает пистоль.", stacking: "none", testScenario: "mod-bullet-charm",
    hooks: {
      onShot: (c) => {
        const w = c.w;
        if (w.charms["bullet-charm"]) return;
        w.charms["bullet-charm"] = 1;
        w.player.loaded = true;
        w.events.push({ t: "reloaded", x: w.player.x, y: w.player.y });
        fired(c, "bullet-charm");
      },
    },
  },
  "captain-pipe": {
    id: "captain-pipe", name_ru: "Трубка капитана", kind: "talisman", tags: ["Порох"], rarity: "epic", archetype: "powder",
    desc_ru: "Взрывы не ранят героя.", stacking: "none", testScenario: "mod-captain-pipe",
    hooks: {}, readBySim: "src/sim/props.ts", // where a blast reaches the hero
  },
  "monk-beads": {
    id: "monk-beads", name_ru: "Монастырские чётки", kind: "talisman", tags: ["Парирование"], rarity: "rare", archetype: "parry",
    desc_ru: "Окно идеального парирования не сжимается от частых нажатий.", stacking: "none", testScenario: "mod-monk-beads",
    hooks: {}, readBySim: "src/sim/player.ts", // where a parry press sets the window
  },
  "whalebone": {
    id: "whalebone", name_ru: "Китовый ус", kind: "talisman", tags: [], rarity: "common", archetype: "parry",
    desc_ru: "Блок стоит вдвое меньше равновесия.", stacking: "none", testScenario: "mod-whalebone",
    hooks: {}, readBySim: "src/sim/combat.ts", // where a blow meets the hero's guard
  },
  "anchor-chain": {
    id: "anchor-chain", name_ru: "Якорная цепь", kind: "talisman", tags: ["За бортом"], rarity: "rare", archetype: "rail",
    desc_ru: "Раз за бой герой не падает за борт: цепь держит у фальшборта.", stacking: "none", testScenario: "mod-anchor-chain",
    hooks: {}, readBySim: "src/sim/body.ts", // where a thrown body would go over the rail
  },
  "glass-float": {
    id: "glass-float", name_ru: "Стеклянный поплавок", kind: "talisman", tags: ["За бортом"], rarity: "common", archetype: "rail",
    desc_ru: "Падение за борт не стоит сердца.", stacking: "none", testScenario: "mod-glass-float",
    hooks: {}, readBySim: "src/sim/world.ts", // where the hero is hauled back aboard
  },
  "albatross-feather": {
    id: "albatross-feather", name_ru: "Перо альбатроса", kind: "talisman", tags: [], rarity: "rare", archetype: "mobility",
    desc_ru: "Ещё один прыжок в воздухе.", stacking: "none", testScenario: "mod-albatross-feather",
    hooks: {}, readBySim: "src/sim/player.ts", // where a jump is pressed
  },
  "hourglass": {
    id: "hourglass", name_ru: "Песочные часы", kind: "talisman", tags: ["Добивание"], rarity: "common", archetype: "finisher",
    desc_ru: "Замедление после добивания вдвое дольше.", stacking: "none", testScenario: "mod-hourglass",
    hooks: {}, readBySim: "src/sim/world.ts", // where the slow beat starts
  },
  "fish-scale": {
    id: "fish-scale", name_ru: "Рыбья чешуя", kind: "talisman", tags: [], rarity: "common", archetype: "mobility",
    desc_ru: "Вода в затопленном трюме не замедляет.", stacking: "none", testScenario: "mod-fish-scale",
    hooks: {}, readBySim: "src/sim/player.ts", // where the water slows his run
  },
  "tar-glove": {
    id: "tar-glove", name_ru: "Смоляная перчатка", kind: "talisman", tags: ["Канат"], rarity: "common", archetype: "rigging",
    desc_ru: "Ванты быстрее, крюк летит дальше.", stacking: "none", testScenario: "mod-tar-glove",
    hooks: {}, readBySim: "src/sim/player.ts", // where he climbs and where the hook flies
  },
  "storm-eye": {
    id: "storm-eye", name_ru: "Глаз шторма", kind: "talisman", tags: [], rarity: "rare", archetype: "storm",
    desc_ru: "В шторм приёмы начинаются быстрее.", stacking: "none", testScenario: "mod-storm-eye",
    hooks: {}, readBySim: "src/sim/player.ts", // where a blow starts
  },
  "dry-fuse": {
    id: "dry-fuse", name_ru: "Сухой фитиль", kind: "talisman", tags: ["Порох"], rarity: "common", archetype: "powder",
    desc_ru: "Отбитая граната с мокрым порохом всё равно взрывается.", stacking: "none", testScenario: "mod-dry-fuse",
    hooks: {}, readBySim: "src/sim/player.ts", // where a blade bats a grenade away
  },
  "powder-horn": {
    id: "powder-horn", name_ru: "Пороховой рог", kind: "talisman", tags: ["Порох", "Пистоль"], rarity: "rare", archetype: "powder",
    desc_ru: "Выстрел в бочку даёт двойной взрыв.", stacking: "none", testScenario: "mod-powder-horn",
    hooks: {}, readBySim: "src/sim/combat.ts", // where the hero's ball meets a barrel
  },
  "sailmaker-needle": {
    id: "sailmaker-needle", name_ru: "Иголка парусника", kind: "talisman", tags: ["Канат"], rarity: "common", archetype: "rigging",
    desc_ru: "Перерубленный канат падает на врагов под ним и сбивает их с ног.", stacking: "none", testScenario: "mod-sailmaker-needle",
    hooks: {
      onRopeCut: (c) => {
        const w = c.w, e = c.e as { x: number };
        let any = false;
        for (const f of w.foes) if (f.state !== "dead" && f.state !== "stagger" && !f.over && f.onGround && Math.abs(f.x - e.x) < 50) {
          setState(f, "hurt", 46); f.brain.tripped = true; f.vy = -1.2; f.onGround = false; any = true; // the line's coils about his legs: down for a count
          w.events.push({ t: "trip", x: f.x, y: f.y });
        }
        if (any) fired(c, "sailmaker-needle");
      },
    },
  },
  "moray-fang": {
    id: "moray-fang", name_ru: "Клык мурены", kind: "talisman", tags: [], rarity: "rare", archetype: "blade",
    desc_ru: "Удары по оглушённому врагу оставляют кровоточащую рану.", stacking: "none", testScenario: "mod-moray-fang",
    hooks: {}, readBySim: "src/sim/combat.ts", // where a blade lands: the hook comes after he is already in his hurt pose
  },
  spyglass: {
    id: "spyglass", name_ru: "Подзорная труба", kind: "talisman", tags: ["Пистоль"], rarity: "rare", archetype: "pistol",
    desc_ru: "Пистоль бьёт дальше, а пуля издалека находит голову: вдвое по здоровью и равновесию.", stacking: "none", testScenario: "mod-spyglass",
    hooks: {}, readBySim: "src/sim/combat.ts", // where the hero's ball meets a foe (and player.ts, where it is fired)
  },
  "pilot-lantern": {
    id: "pilot-lantern", name_ru: "Лоцманский фонарь", kind: "talisman", tags: [], rarity: "common", archetype: "fog",
    desc_ru: "Туман за спиной героя освещён: из него никто не выходит сзади.", stacking: "none", testScenario: "mod-pilot-lantern",
    hooks: {}, readBySim: "src/sim/foe.ts", // where a shade comes out of the fog
  },
  // cursed charms (D086): a curse, and what it gives for it
  "wet-powder": {
    id: "wet-powder", name_ru: "Мокрый порох", kind: "cursed", tags: ["Пистоль", "Порох"], rarity: "rare", archetype: "pistol",
    desc_ru: "Пистоль иногда даёт осечку; удар клинком после осечки вдвое сильнее.", stacking: "none", testScenario: "mod-wet-powder",
    hooks: {}, readBySim: "src/sim/player.ts", // where the pistol fires
  },
  "black-spot": {
    id: "black-spot", name_ru: "Чёрная метка", kind: "cursed", tags: [], rarity: "rare", archetype: "trophy",
    desc_ru: "Элиты охотятся за героем и бьют чаще; зато любое идеальное парирование элиты читает его удар.", stacking: "none", testScenario: "mod-black-spot",
    hooks: {}, readBySim: "src/sim/combat.ts", // where a perfect parry reads (and foe.ts, where an elite's pause is set)
  },
  "rusty-hook": {
    id: "rusty-hook", name_ru: "Ржавый крюк", kind: "cursed", tags: ["Канат"], rarity: "common", archetype: "rigging",
    desc_ru: "Крюк иногда срывается с врага; зато, вцепившись, тянет сильнее.", stacking: "none", testScenario: "mod-rusty-hook",
    hooks: {}, readBySim: "src/sim/player.ts", // where the hook meets a man
  },
  seasickness: {
    id: "seasickness", name_ru: "Морская болезнь", kind: "cursed", tags: [], rarity: "common", archetype: "storm",
    desc_ru: "Крен тянет героя вдвое сильнее; зато на крене удары бьют сильнее.", stacking: "none", testScenario: "mod-seasickness",
    hooks: {}, readBySim: "src/sim/combat.ts", // where a blow lands (and player.ts, where the heel drags him)
  },
  "cursed-doll": {
    id: "cursed-doll", name_ru: "Проклятая кукла", kind: "cursed", tags: ["Парирование"], rarity: "rare", archetype: "parry",
    desc_ru: "Каждое парирование, что не вышло идеальным, стоит сердца; каждое идеальное возвращает сердце.", stacking: "none", testScenario: "mod-cursed-doll",
    hooks: {
      onParryPerfect: (c) => { const p = c.w.player; c.w.charms.dollPress = 0; if (p.hp >= (p.maxHp ?? HEALTH.player)) return; p.hp = Math.min(p.maxHp ?? HEALTH.player, p.hp + HEART); fired(c, "cursed-doll"); },
    },
    readBySim: "src/sim/world.ts", // where a parry stance runs out without a perfect parry: it costs a heart (D091)
  },
  "needleless-compass": {
    id: "needleless-compass", name_ru: "Компас без стрелки", kind: "talisman", tags: [], rarity: "common", archetype: "map",
    desc_ru: "На карте блестят переходы по ветру.", stacking: "none", testScenario: "mod-needleless-compass",
    hooks: {}, readBySim: "src/render/chart.ts", // a charm of the voyage, not the fight
  },
  "hansa-medal": {
    id: "hansa-medal", name_ru: "Медаль ганзы", kind: "talisman", tags: [], rarity: "common", archetype: "port",
    desc_ru: "В портовых лавках всё на монету дешевле.", stacking: "none", testScenario: "mod-hansa-medal",
    hooks: {}, readBySim: "src/ui/port.ts", // a charm of the voyage, not the fight
  },
  "shoal-chart": {
    id: "shoal-chart", name_ru: "Карта мели", kind: "talisman", tags: [], rarity: "common", archetype: "map",
    desc_ru: "Переход против ветра стоит не больше провизии, чем по ветру.", stacking: "none", testScenario: "mod-shoal-chart",
    hooks: {}, readBySim: "src/sim/run.ts", // a charm of the voyage, not the fight
  },
  "rum-bottle": {
    id: "rum-bottle", name_ru: "Бутылка рома", kind: "talisman", tags: [], rarity: "common", archetype: "voyage",
    desc_ru: "После взятого корабля сердце возвращается, но на следующий герой поднимается шатаясь.", stacking: "none", testScenario: "mod-rum-bottle",
    hooks: {}, readBySim: "src/ui/runflow.ts", // a charm of the voyage, not the fight
  },
  "leaky-flask": {
    id: "leaky-flask", name_ru: "Пробитая фляга", kind: "cursed", tags: [], rarity: "rare", archetype: "voyage",
    desc_ru: "Хирург в порту не примет; зато с каждого корабля в полтора раза больше монет.", stacking: "none", testScenario: "mod-leaky-flask",
    hooks: {}, readBySim: "src/ui/runflow.ts", // a charm of the voyage, not the fight
  },
  "hansa-debt": {
    id: "hansa-debt", name_ru: "Долг ганзе", kind: "cursed", tags: [], rarity: "rare", archetype: "voyage",
    desc_ru: "Сразу восемь монет; но купеческая команда бьёт без промедления, едва герой на борту.", stacking: "none", testScenario: "mod-hansa-debt",
    hooks: {}, readBySim: "src/ui/runflow.ts", // a charm of the voyage, not the fight
  },
  "broken-compass": {
    id: "broken-compass", name_ru: "Сломанный компас", kind: "cursed", tags: [], rarity: "rare", archetype: "map",
    desc_ru: "Ветер меняется куда угодно; моря впереди длиннее на колонку.", stacking: "none", testScenario: "mod-broken-compass",
    hooks: {}, readBySim: "src/sim/run.ts", // a charm of the voyage, not the fight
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
  "rising-cut": {
    id: "rising-cut", name_ru: "Восходящий рез", kind: "chain-technique", tags: [], rarity: "common", archetype: "blade", slot: "risecut",
    desc_ru: "Рез снизу вверх подбрасывает врага.", stacking: "none", testScenario: "mod-rising-cut", hooks: {},
  },
  "double-thrust": {
    id: "double-thrust", name_ru: "Двойной укол", kind: "chain-technique", tags: [], rarity: "common", archetype: "blade", slot: "dthrust",
    desc_ru: "Два быстрых укола одним нажатием.", stacking: "none", testScenario: "mod-double-thrust", hooks: {},
  },
  "spin-cut": {
    id: "spin-cut", name_ru: "Разворотный рез", kind: "chain-technique", tags: [], rarity: "rare", archetype: "blade", slot: "spincut",
    desc_ru: "Рез кругом: и спереди, и сзади.", stacking: "none", testScenario: "mod-spin-cut", hooks: {},
  },
  "boot-kick": {
    id: "boot-kick", name_ru: "Пинок сапогом", kind: "chain-technique", tags: ["За бортом"], rarity: "common", archetype: "blade", slot: "bootkick",
    desc_ru: "Отталкивает врага; у низкого борта сбрасывает за борт.", stacking: "none", testScenario: "mod-boot-kick", hooks: {},
  },
  "pommel-strike": {
    id: "pommel-strike", name_ru: "Удар рукоятью", kind: "chain-technique", tags: [], rarity: "common", archetype: "blade", slot: "hiltstrike",
    desc_ru: "Короткий удар в лицо: враг шатается и опускает оружие.", stacking: "none", testScenario: "mod-pommel-strike", hooks: {},
  },
  "corkscrew": {
    id: "corkscrew", name_ru: "Штопор", kind: "chain-technique", tags: [], rarity: "rare", archetype: "blade", slot: "corkscrew",
    desc_ru: "Пробивающий укол проходит сквозь всех врагов на линии.", stacking: "none", testScenario: "mod-corkscrew", hooks: {},
  },
  "falling-cut": {
    id: "falling-cut", name_ru: "Нисходящий рез", kind: "chain-technique", tags: [], rarity: "rare", archetype: "blade", slot: "fallcut",
    desc_ru: "Удар в прыжке вниз; над трюмом пробивает доски.", stacking: "none", testScenario: "mod-falling-cut", hooks: {},
  },
  "dirk-throw": {
    id: "dirk-throw", name_ru: "Бросок кортика", kind: "chain-technique", tags: ["Канат"], rarity: "common", archetype: "blade", slot: "dirk",
    desc_ru: "Кортик летит с левой руки и режет канат на пути.", stacking: "none", testScenario: "mod-dirk-throw", hooks: {},
  },
  "disarm-hook": {
    id: "disarm-hook", name_ru: "Зацеп гардой", kind: "chain-technique", tags: [], rarity: "rare", archetype: "blade", slot: "disarm",
    desc_ru: "Выбивает оружие у врага: он не бьёт какое-то время.", stacking: "none", testScenario: "mod-disarm-hook", hooks: {},
  },
  "shoulder-ram": {
    id: "shoulder-ram", name_ru: "Толчок плечом", kind: "chain-technique", tags: [], rarity: "common", archetype: "blade", slot: "ram",
    desc_ru: "Рывок плечом сквозь врага.", stacking: "none", testScenario: "mod-shoulder-ram", hooks: {},
  },
  "whirl": {
    id: "whirl", name_ru: "Вертушка", kind: "chain-technique", tags: [], rarity: "rare", archetype: "blade", slot: "whirlspin",
    desc_ru: "Серия вращений, шаг за шагом вперёд.", stacking: "none", testScenario: "mod-whirl", hooks: {},
  },
  "deck-slash": {
    id: "deck-slash", name_ru: "Палубный срез", kind: "chain-technique", tags: ["Порох"], rarity: "common", archetype: "blade", slot: "deckslash",
    desc_ru: "Рез по палубе: летит щепа, бочка рядом раскалывается и загорается.", stacking: "none", testScenario: "mod-deck-slash", hooks: {},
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
  "long-reach": {
    id: "long-reach", name_ru: "Длинная рука", kind: "chain-modifier", tags: [], rarity: "common", archetype: "blade", slot: "long-reach",
    desc_ru: "Следующий приём достаёт дальше.", stacking: "none", testScenario: "mod-long-reach", hooks: {},
  },
  "quickdraw": {
    id: "quickdraw", name_ru: "Быстрый замах", kind: "chain-modifier", tags: [], rarity: "common", archetype: "blade", slot: "quickdraw",
    desc_ru: "Следующий приём начинается быстрее.", stacking: "none", testScenario: "mod-quickdraw", hooks: {},
  },
  "breach": {
    id: "breach", name_ru: "Пробой", kind: "chain-modifier", tags: [], rarity: "rare", archetype: "blade", slot: "breach",
    desc_ru: "Следующий приём проходит сквозь блок и щит.", stacking: "none", testScenario: "mod-breach", hooks: {},
  },
  "overboard-push": {
    id: "overboard-push", name_ru: "За борт", kind: "chain-modifier", tags: ["За бортом"], rarity: "rare", archetype: "rail", slot: "overboard-push",
    desc_ru: "Следующий приём отбрасывает так, что у низкого борта враг летит за борт.", stacking: "none", testScenario: "mod-overboard-push", hooks: {},
  },
  "uplift": {
    id: "uplift", name_ru: "Подъём", kind: "chain-modifier", tags: [], rarity: "common", archetype: "blade", slot: "uplift",
    desc_ru: "Следующий приём подбрасывает врага.", stacking: "none", testScenario: "mod-uplift", hooks: {},
  },
  "hooked-blade": {
    id: "hooked-blade", name_ru: "Крюк в клинке", kind: "chain-modifier", tags: [], rarity: "common", archetype: "rigging", slot: "hooked-blade",
    desc_ru: "Следующий приём подтягивает врага к герою.", stacking: "none", testScenario: "mod-hooked-blade", hooks: {},
  },
  "bosun-pause": {
    id: "bosun-pause", name_ru: "Пауза боцмана", kind: "chain-modifier", tags: [], rarity: "rare", archetype: "blade", slot: "bosun-pause",
    desc_ru: "Следующий приём держит долгую паузу и бьёт по равновесию наверняка.", stacking: "none", testScenario: "mod-bosun-pause", hooks: {},
  },
  "refund": {
    id: "refund", name_ru: "Возврат", kind: "chain-modifier", tags: ["Пистоль"], rarity: "common", archetype: "pistol", slot: "refund",
    desc_ru: "Следующий приём при попадании заряжает пустой пистоль.", stacking: "none", testScenario: "mod-refund", hooks: {},
  },
  "chain-hit": {
    id: "chain-hit", name_ru: "Цепной", kind: "chain-modifier", tags: [], rarity: "rare", archetype: "blade", slot: "chain-hit",
    desc_ru: "Следующий приём перескакивает на второго врага рядом.", stacking: "none", testScenario: "mod-chain-hit", hooks: {},
  },
  "mirror": {
    id: "mirror", name_ru: "Зеркало", kind: "chain-modifier", tags: [], rarity: "rare", archetype: "blade", slot: "mirror",
    desc_ru: "Следующий приём бьёт и вперёд, и назад.", stacking: "none", testScenario: "mod-mirror", hooks: {},
  },
  "echo": {
    id: "echo", name_ru: "Эхо", kind: "chain-modifier", tags: [], rarity: "rare", archetype: "blade", slot: "echo",
    desc_ru: "Следующий приём пускает по палубе звенящую волну.", stacking: "none", testScenario: "mod-echo", hooks: {},
  },
  "rope-cutter": {
    id: "rope-cutter", name_ru: "Режь канат", kind: "chain-modifier", tags: ["Канат"], rarity: "common", archetype: "rigging", slot: "rope-cutter",
    desc_ru: "Следующий приём режет канаты над головой.", stacking: "none", testScenario: "mod-rope-cutter", hooks: {},
  },
  "powder-charge": {
    id: "powder-charge", name_ru: "Пороховой заряд", kind: "chain-modifier", tags: ["Порох"], rarity: "rare", archetype: "powder", slot: "powder-charge",
    desc_ru: "Следующий приём взрывается на враге; герою заряд не вредит.", stacking: "none", testScenario: "mod-powder-charge", hooks: {},
  },
  "deflector": {
    id: "deflector", name_ru: "Отражатель", kind: "chain-modifier", tags: ["Пистоль"], rarity: "rare", archetype: "pistol", slot: "deflector",
    desc_ru: "Следующий приём отбивает пулю обратно.", stacking: "none", testScenario: "mod-deflector", hooks: {},
  },
  "drench": {
    id: "drench", name_ru: "Мокрый", kind: "chain-modifier", tags: ["Порох"], rarity: "common", archetype: "powder", slot: "drench",
    desc_ru: "Следующий приём тушит огонь и мочит порох в досягаемости.", stacking: "none", testScenario: "mod-drench", hooks: {},
  },
  "windward": {
    id: "windward", name_ru: "По ветру", kind: "chain-modifier", tags: [], rarity: "common", archetype: "rail", slot: "windward",
    desc_ru: "Следующий приём по ветру отбрасывает дальше.", stacking: "none", testScenario: "mod-windward", hooks: {},
  },
  rust: {
    id: "rust", name_ru: "Ржавчина", kind: "chain-modifier", tags: [], rarity: "common", archetype: "blade", slot: "rust",
    desc_ru: "Следующий приём оставляет кровоточащую рану.", stacking: "none", testScenario: "mod-rust", hooks: {},
  },
  recoil: {
    id: "recoil", name_ru: "Отдача", kind: "chain-modifier", tags: ["Пистоль"], rarity: "common", archetype: "pistol", slot: "recoil",
    desc_ru: "Следующий приём после выстрела отбрасывает втрое сильнее.", stacking: "none", testScenario: "mod-recoil", hooks: {},
  },
  "monk-bell": {
    id: "monk-bell", name_ru: "Колокольный звон", kind: "trophy-technique", tags: [], rarity: "rare", archetype: "trophy", trophy: "toll",
    desc_ru: "Удар колокола гонит по палубе волны: кто стоит на досках, того сбивает.", stacking: "none", testScenario: "mod-monk-bell", hooks: {},
  },
  "witch-gust": {
    id: "witch-gust", name_ru: "Ведьмин порыв", kind: "trophy-technique", tags: ["За бортом"], rarity: "rare", archetype: "trophy", trophy: "gust",
    desc_ru: "Порыв ветра отбрасывает всех впереди; у низкого борта — за борт.", stacking: "none", testScenario: "mod-witch-gust", hooks: {},
  },
  "boarding-axe": {
    id: "boarding-axe", name_ru: "Абордажный топор", kind: "trophy-technique", tags: [], rarity: "epic", archetype: "trophy", trophy: "axe",
    desc_ru: "Тяжёлый удар; щит он раскалывает и проходит дальше.", stacking: "none", testScenario: "mod-boarding-axe", hooks: {},
  },
  "halberd-sweep": {
    id: "halberd-sweep", name_ru: "Алебардный мах", kind: "trophy-technique", tags: [], rarity: "rare", archetype: "trophy", trophy: "halberd",
    desc_ru: "Широкий низкий мах в обе стороны сбивает с ног.", stacking: "none", testScenario: "mod-halberd-sweep", hooks: {},
  },
  "ghost-step": {
    id: "ghost-step", name_ru: "Призрачный шаг", kind: "trophy-technique", tags: [], rarity: "epic", archetype: "trophy", trophy: "ghost",
    desc_ru: "Герой исчезает и выходит за спиной ближайшего врага с ударом.", stacking: "none", testScenario: "mod-ghost-step", hooks: {},
  },
  "harpoon": {
    id: "harpoon", name_ru: "Гарпун", kind: "trophy-technique", tags: ["Канат"], rarity: "rare", archetype: "trophy", trophy: "harpoon",
    desc_ru: "Гарпун на лине тянет врага через палубу к герою.", stacking: "none", testScenario: "mod-harpoon", hooks: {},
  },
  "musket-volley": {
    id: "musket-volley", name_ru: "Мушкетный залп", kind: "trophy-technique", tags: ["Пистоль"], rarity: "rare", archetype: "trophy", trophy: "volley",
    desc_ru: "Веер из трёх выстрелов.", stacking: "none", testScenario: "mod-musket-volley", hooks: {},
  },
  "chainshot": {
    id: "chainshot", name_ru: "Книппель", kind: "trophy-technique", tags: ["Канат"], rarity: "rare", archetype: "trophy", trophy: "chain",
    desc_ru: "Два ядра на цепи летят по палубе: рвут каждый канат на линии и ранят встречного.", stacking: "none", testScenario: "mod-chainshot", hooks: {},
  },
  "fireship-torch": {
    id: "fireship-torch", name_ru: "Брандерный факел", kind: "trophy-technique", tags: ["Порох"], rarity: "rare", archetype: "trophy", trophy: "torch",
    desc_ru: "Огонь дорожкой по доскам перед героем: кто встанет — загорится, бочка — вспыхнет.", stacking: "none", testScenario: "mod-fireship-torch", hooks: {},
  },
  "fisher-net": {
    id: "fisher-net", name_ru: "Рыбацкая сеть", kind: "trophy-technique", tags: [], rarity: "rare", archetype: "trophy", trophy: "net",
    desc_ru: "Сеть на первого впереди: он не шагнёт и не ударит, пока не выпутается.", stacking: "none", testScenario: "mod-fisher-net", hooks: {},
  },
  "cannon-lunge": {
    id: "cannon-lunge", name_ru: "Пушечный выпад", kind: "trophy-technique", tags: ["Пистоль"], rarity: "epic", archetype: "trophy", trophy: "cannon",
    desc_ru: "Выпад и выстрел в упор.", stacking: "none", testScenario: "mod-cannon-lunge", hooks: {},
  },
  "storm-vortex": {
    id: "storm-vortex", name_ru: "Штормовой вихрь", kind: "trophy-technique", tags: [], rarity: "epic", archetype: "trophy", trophy: "vortex",
    desc_ru: "Вихрь стягивает врагов вокруг к острию клинка.", stacking: "none", testScenario: "mod-storm-vortex", hooks: {},
  },
  "swallow": {
    id: "swallow", name_ru: "Ласточка", kind: "tattoo", tags: [], rarity: "common", archetype: "tattoo", ink: "swallow",
    desc_ru: "Приём из наколотого слота начинается быстрее.", stacking: "none", testScenario: "mod-swallow", hooks: {},
  },
  "anchor": {
    id: "anchor", name_ru: "Якорь", kind: "tattoo", tags: [], rarity: "rare", archetype: "tattoo", ink: "anchor",
    desc_ru: "Приём из наколотого слота не прерывается ударом: герой принимает рану, а клинок идёт дальше.", stacking: "none", testScenario: "mod-anchor", hooks: {},
  },
  "wind-rose": {
    id: "wind-rose", name_ru: "Роза ветров", kind: "tattoo", tags: [], rarity: "common", archetype: "tattoo", ink: "wind-rose",
    desc_ru: "Приём из наколотого слота по ветру отбрасывает дальше.", stacking: "none", testScenario: "mod-wind-rose", hooks: {},
  },
  "whale": {
    id: "whale", name_ru: "Кит", kind: "tattoo", tags: [], rarity: "common", archetype: "tattoo", ink: "whale",
    desc_ru: "Приём из наколотого слота бьёт по равновесию сильнее.", stacking: "none", testScenario: "mod-whale", hooks: {},
  },
  "sea-serpent": {
    id: "sea-serpent", name_ru: "Морской змей", kind: "tattoo", tags: [], rarity: "common", archetype: "tattoo", ink: "sea-serpent",
    desc_ru: "Приём из наколотого слота достаёт дальше.", stacking: "none", testScenario: "mod-sea-serpent", hooks: {},
  },
  "lighthouse": {
    id: "lighthouse", name_ru: "Маяк", kind: "tattoo", tags: [], rarity: "rare", archetype: "tattoo", ink: "lighthouse",
    desc_ru: "Приём из наколотого слота вспыхивает: враги чуть дальше клинка, глядящие на героя, ослеплены и шатаются.", stacking: "none", testScenario: "mod-lighthouse", hooks: {},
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
  if (m.ink) { // the first slot not yet inked takes it
    const b = h.build, slot = [...b.chain.keys()].find((i) => !b.tattoos.includes(i)) ?? 0;
    b.inks = [...(b.inks ?? []), ...Array(Math.max(0, b.tattoos.length - (b.inks?.length ?? 0))).fill("whale")];
    if (!b.tattoos.includes(slot)) { b.tattoos.push(slot); b.inks.push(m.ink); }
    return;
  }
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
