import { A } from "./actions.ts";
import { next } from "./rng.ts";
import { FEEL } from "../data/feel.ts";
import { ARENA } from "../data/arena.ts";
import { PLAYER_ATTACKS, attackLength, type PlayerAttackId, type AttackDef } from "../data/attacks.ts";
import { nextInChain, techniqueDef, TATTOOS, inkOn } from "../data/chain.ts";
import { TROPHIES } from "../data/trophies.ts";
import { PARRY, POSTURE, PISTOL, HOOK, GUN, FLOOD, BURN, BARREL, SPYGLASS, DIRK, TROPHY_G6, TROPHY_G7, LIGHTHOUSE, CURSED, HEALTH } from "../data/combat.ts";
import { approach, integrate, footsteps, regenPosture, setState, addPosture, groundBelow, standsAt } from "./body.ts";
import { attackDef, canFinish, playerStrikesFoe, hurtFoe } from "./combat.ts";
import { cutRope, cutYard, halyardDist, strikeChests, ignite } from "./props.ts";
import { strikeBell } from "./hub.ts";
import { DECK_Y } from "./shipgen.ts";
import { wetDepth, deckDrift, breachAt } from "./water.ts";
import { TOKENS } from "../data/enemies.ts";
import { carries, charmFired } from "./mods.ts";
import { CARGO, YARD } from "../data/combat.ts";
import type { Player, World, Hook } from "./types.ts";

const ACTION_PRIORITY = [A.parry, A.light, A.heavy, A.shoot, A.hook] as const;
const COMBO_GRACE = 24;

export function createPlayer(x: number, y: number): Player {
  return {
    id: 1, kind: "player", x, y, vx: 0, vy: 0, w: 12, h: 38, onGround: true, dropThrough: 0, facing: 1,
    hp: HEALTH.player, posture: 0, postureIdle: 0, state: "move", stateT: 0, stateLen: 0, attack: "", swingHit: false, swings: 0, blocked: false,
    freeze: 0, invuln: 0, flash: 0, walkPhase: 0, over: false, breath: FLOOD.breath, burnT: 0, bleedT: 0,
    comboGrace: 0, lastParryPress: -9999, parryWindow: PARRY.perfectWindow,
    bufferAction: 0, bufferLeft: 0, bufferDir: 0, lastDir: 0, lastDirT: 99, coyote: 0, jumpBuffer: 0, jumpHeld: false, airJumped: false, loaded: true, hook: null,
    shroud: -1, climbT: 0, climbDist: 0, recoilUntil: -1, twinLeft: 0, misfireUntil: -1, wounds: 0, vaultAt: -1, upFor: 0, downFor: 0, chainIx: 0, chainDef: null, chainMods: [], chainEnd: false,
  };
}

/** Which buffered actions the current state accepts this frame. */
function accepts(p: Player, action: number): boolean {
  switch (p.state) {
    case "move": return action !== A.shoot || p.onGround || p.loaded;
    case "block": return action !== A.hook && action !== A.shoot;
    case "blockhit": return action === A.parry;
    case "parry": return action === A.parry && p.stateT >= 3; // a re-press restarts the stance, and the window shrinks
    case "deflect": return p.stateT >= PARRY.recoverAfterPerfect && action !== A.hook;
    case "attack": {
      const d = attackDef(p), afterActive = p.stateT - d.startup - d.active;
      if (action === A.parry) return afterActive >= 0; // parry cancels recovery once the blade has swung
      if (action === A.light && (p.attack === "heavy" || !p.chainEnd)) return afterActive >= 4; // the next slot of the chain (a heavy may always follow up)
      return false;
    }
    case "shoot": return action === A.parry && p.stateT > PISTOL.startup;
    default: return false;
  }
}

function startAttack(w: World, p: Player, id: PlayerAttackId, held: number, chained: { def: AttackDef; mods: string[] } | null = null): void {
  const dir = (held & A.right ? 1 : 0) - (held & A.left ? 1 : 0);
  if (dir) p.facing = dir as 1 | -1;
  p.attack = id; p.swings++;
  p.chainDef = chained?.def ?? null;
  p.chainMods = chained?.mods ?? [];
  let d = chained?.def ?? PLAYER_ATTACKS[id];
  // «Глаз шторма»: in a gale his blows come out sooner (the startup, never the blade's live frames)
  if (w.storm && id !== "finisher" && carries(w, "storm-eye")) { d = { ...d, startup: Math.max(3, d.startup - 3) }; p.chainDef = d; }
  p.twinLeft = d.twin ? 1 : 0;
  setState(p, id === "finisher" ? "finisher" : "attack", attackLength(d));
  w.events.push({ t: "swing", id: p.id, attack: id, x: p.x, y: p.y, facing: p.facing, heavy: d.heavy, mods: p.chainMods.length ? p.chainMods : undefined });
}

function fire(w: World, p: Player, action: number, held: number): void {
  p.bufferAction = 0;
  p.bufferLeft = 0;
  if (action === A.parry) {
    const since = w.tick - p.lastParryPress;
    // («Монастырские чётки»: a steady hand counts the beads: the window does not shrink however often he presses)
    p.parryWindow = since <= PARRY.spamWindow && !carries(w, "monk-beads") ? Math.max(PARRY.minWindow, p.parryWindow - PARRY.spamShrink) : PARRY.perfectWindow;
    p.lastParryPress = w.tick;
    setState(p, "parry", (w.sea && PARRY.stanceBySea[w.sea]) || PARRY.stanceFrames);
    p.vx *= 0.3;
    w.events.push({ t: "parryPress", x: p.x, y: p.y });
    return;
  }
  if (action === A.light) {
    const target = w.foes.find((f) => canFinish(p, f));
    if (target) { p.facing = target.x >= p.x ? 1 : -1; startAttack(w, p, "finisher", 0); return; }
    // the blade chain: within a combo the next filled slot, otherwise the row from its start
    const n = nextInChain(w.build.chain, p.state === "attack" || p.comboGrace > 0 ? p.chainIx : 0);
    p.chainIx = n.next;
    p.chainEnd = n.wrapped;
    p.comboGrace = 0;
    // the ink is on the slot: whatever blow sits in a tattooed slot lands harder
    const slot = (n.next - 1 + w.build.chain.length) % w.build.chain.length, ink = inkOn(w.build, slot);
    const base = techniqueDef(n.tech, n.mods), def = ink ? TATTOOS[ink].apply(base) : base;
    startAttack(w, p, n.tech, held, { def, mods: ink ? [...n.mods, "tattoo"] : n.mods });
    return;
  }
  if (action === A.heavy) {
    p.chainIx = 0;
    // heavy with up or down: the first or the second trophy technique, if taken and charged (a perfect parry or a
    // finisher charges them again); spent, it is a plain heavy
    throwTrophy(w, p, held);
    return;
  }
  if (action === A.shoot) {
    if (p.loaded) { setState(p, "shoot", PISTOL.startup + PISTOL.recovery); return; }
    setState(p, "reload", PISTOL.reloadFrames);
    p.vx = 0;
    w.events.push({ t: "reloadStart", x: p.x, y: p.y });
    return;
  }
  if (action === A.hook) { setState(p, "hook"); return; }
}

function aimHook(w: World, p: Player, preferRigging: boolean): Hook {
  const reach = hookRange(w);
  const hx = p.x + p.facing * 6, hy = p.y - 34;
  let tx = hx + p.facing * 100, ty = hy - 10, best = Infinity;
  const anchors = () => w.level.anchors.forEach((a) => {
    const dx = a.x - hx, dy = a.y - hy, d = Math.hypot(dx, dy);
    if (d > reach || Math.sign(dx) !== p.facing && Math.abs(dx) > 24 || !inSight(w, hx, hy, a.x, a.y)) return; // (not through a deck: from the hold, only up the hatch)
    if (d < best) { best = d; tx = a.x; ty = a.y; }
  });
  const foes = () => {
    for (const f of w.foes) {
      const dx = f.x - hx, d = Math.abs(dx);
      if (f.state === "dead" || Math.sign(dx) !== p.facing || d > reach || Math.abs(f.y - p.y) > 24) continue;
      if (d < best) { best = d; tx = f.x; ty = f.y - 24; }
    }
  };
  // «Кошачья лапа»: a barrel on the planks in front is a thing to haul in as much as a man
  const catPaw = w.mods.some((m) => m.id === "cat-paw");
  const barrels = () => {
    if (!catPaw) return;
    for (const b of w.barrels) {
      const dx = b.x - hx, d = Math.abs(dx);
      if (!b.alive || Math.sign(dx) !== p.facing || d > reach || Math.abs(b.y - p.y) > 24) continue;
      if (d < best) { best = d; tx = b.x; ty = b.y - 9; }
    }
  };
  // up + hook reaches for the rigging; a plain hook goes for the nearest foe in front (or barrel), then the rigging
  if (preferRigging) { anchors(); if (best === Infinity) { foes(); barrels(); } }
  else { foes(); barrels(); if (best === Infinity) anchors(); }
  const dx = tx - hx, dy = ty - hy, d = Math.hypot(dx, dy) || 1;
  return { x: hx, y: hy, vx: (dx / d) * HOOK.speed, vy: (dy / d) * HOOK.speed, travelled: 0, attached: "none", anchorIx: -1, foeId: -1, retract: false };
}

/** No deck, wall or cabin between the two points (the hook's line, sampled every 4 px). */
function inSight(w: World, x0: number, y0: number, x1: number, y1: number): boolean {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4);
  for (let i = 1; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
    if (w.level.solids.some((s) => x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1)) return false;
  }
  return true;
}

/** The hook's throw: farther with «Смоляная перчатка». */
const hookRange = (w: World) => HOOK.range * (carries(w, "tar-glove") ? 1.3 : 1);

function stepHook(w: World, p: Player): void {
  const reach = hookRange(w);
  const h = p.hook;
  if (!h) return;
  if (h.retract) {
    const dx = p.x - h.x, dy = p.y - 30 - h.y, d = Math.hypot(dx, dy);
    if (d < HOOK.speed * 2) { p.hook = null; return; }
    h.x += (dx / d) * HOOK.speed * 2;
    h.y += (dy / d) * HOOK.speed * 2;
    return;
  }
  if (h.attached !== "none") return;
  h.x += h.vx;
  h.y += h.vy;
  h.travelled += HOOK.speed;
  // (a deck, a wall or a cabin in its way: it clatters off and comes back)
  if (w.level.solids.some((s) => h.x > s.x0 && h.x < s.x1 && h.y > s.y0 && h.y < s.y1)) { h.retract = true; w.events.push({ t: "fizzle", x: h.x, y: h.y }); return; }
  const ai = w.level.anchors.findIndex((a) => Math.hypot(a.x - h.x, a.y - h.y) < 9);
  if (ai >= 0) {
    h.attached = "anchor";
    h.anchorIx = ai;
    h.x = w.level.anchors[ai]!.x;
    h.y = w.level.anchors[ai]!.y;
    setState(p, "zip");
    w.events.push({ t: "hookAttach", x: h.x, y: h.y, on: "anchor" });
    return;
  }
  for (const f of w.foes) {
    if (f.state === "dead" || Math.abs(h.x - f.x) > f.w / 2 + 2 || h.y < f.y - f.h || h.y > f.y) continue;
    // («Ржавый крюк»: the rusted point slips off him now and then; when it bites it hauls harder)
    const rusty = carries(w, "rusty-hook");
    if (rusty && next(w.rng) < CURSED.slip) { h.retract = true; w.events.push({ t: "fizzle", x: h.x, y: h.y }); charmFired(w, "rusty-hook"); return; }
    h.attached = "foe";
    h.foeId = f.id;
    h.retract = true;
    if (f.brain.shield) {
      // the hook bites the shield rim and tears it away: he staggers back, open
      f.brain.shield = false;
      setState(f, "parried", 24);
      f.vx = -Math.sign(p.x - f.x) * 1.5;
      w.events.push({ t: "shieldRip", x: f.x, y: f.y - 24 });
      return;
    }
    if (f.state !== "stagger") setState(f, "pulled", HOOK.pullStun);
    f.vx = Math.sign(p.x - f.x) * HOOK.pullSpeed * (rusty ? CURSED.hookPull : 1);
    f.brain.blocksInRow = 0;
    w.events.push({ t: "hookAttach", x: h.x, y: h.y, on: "foe" });
    return;
  }
  if (w.mods.some((m) => m.id === "cat-paw")) for (const b of w.barrels) {
    if (!b.alive || Math.abs(h.x - b.x) > 9 || h.y < b.y - 20 || h.y > b.y) continue;
    // hauled in rolling, fast enough to come to rest at his feet (the planks' drag stops it)
    const gap = Math.max(0, Math.abs(p.x - b.x) - 16);
    b.vx = Math.sign(p.x - b.x) * Math.min(HOOK.pullSpeed, Math.sqrt(2 * BARREL.rollDrag * gap));
    h.attached = "barrel"; h.retract = true;
    w.events.push({ t: "hookAttach", x: h.x, y: h.y, on: "barrel" }, { t: "talisman", id: "cat-paw", x: p.x, y: p.y - 44 });
    return;
  }
  if (h.travelled >= reach) h.retract = true;
}

/** A live blade that meets a grenade lying on the deck bats it away: it flies off in an arc and blows where it lands
 * (or on the first foe it meets). */
function batGrenades(w: World, p: Player, d: { reach: readonly [number, number] }): void {
  for (const b of w.bullets) {
    if (b.kind !== "grenade" || b.owner === p.id) continue;
    const rel = (b.x - p.x) * p.facing;
    if (rel < -10 || rel > d.reach[1] + 4 || Math.abs(b.y - p.y) > 20) continue; // a grenade at your own feet can be swept away too
    b.owner = p.id; b.vx = p.facing * 4.2; b.vy = -4.5; b.g = 0.32; b.fuse = Math.max(b.fuse ?? 0, 30); b.life = 999;
    if (b.dud && carries(w, "dry-fuse")) { b.dud = false; charmFired(w, "dry-fuse"); } // («Сухой фитиль»: his fuse is dry: what he sends back goes off)
    w.events.push({ t: "throw", x: b.x, y: b.y, kind: "grenade" });
  }
}

/** Heavy with up or down: the first or the second trophy technique, if taken and charged (a perfect parry or a
 * finisher charges them again); spent, or with no direction, it is a plain heavy. A trophy on offer is taken by a
 * deliberate gesture, the direction held a moment before the heavy: it goes into that slot, charged, and goes off; a
 * quick chord throws the trophy already there. */
function throwTrophy(w: World, p: Player, held: number): void {
  const slot = held & A.up ? 0 : held & A.down ? 1 : -1;
  const dirFor = slot === 0 ? p.upFor : p.downFor;
  if (slot >= 0 && w.build.offer && w.build.trophies[slot] !== undefined && dirFor >= FEEL.offerHold) { w.build.trophies[slot] = w.build.offer; w.build.charged[slot] = true; w.build.offer = null; }
  const t = slot >= 0 ? w.build.trophies[slot] : undefined;
  const ready = t !== undefined && w.build.charged[slot] !== false;
  if (ready) w.build.charged[slot] = false;
  startAttack(w, p, ready ? TROPHIES[t].attack : "heavy", held);
}

/** The hero's blade parts any sling it passes through. */
/** «Призрачный шаг»: out of sight and at the back of the nearest man (where his feet can stand), facing him. */
function ghostStep(w: World, p: Player): void {
  const L = w.level, f = w.foes.filter((o) => o.state !== "dead" && !o.over && Math.abs(o.x - p.x) < TROPHY_G6.ghostRange && Math.abs(o.y - p.y) < 30).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  if (!f) return;
  const behind = Math.sign(f.x - p.x) || p.facing, x = f.x + behind * TROPHY_G6.ghostBehind;
  if (x < L.left + 10 || x > L.right - 10 || Math.abs(groundBelow(L, x, f.y - 1) - f.y) > 0.5) return; // no planks behind him: the step is not taken
  w.events.push({ t: "appear", x: p.x, y: p.y });
  p.x = x; p.y = f.y; p.vx = 0; p.facing = -behind as 1 | -1;
  w.events.push({ t: "appear", x: p.x, y: p.y });
}

/** «Прыжок с посохом»: the staff planted, he springs over the nearest man before him on his footing and comes down
 * at his back, turned to strike it. Nobody there, or no planks to come down on: the plant only, no leap. */
function vaultOver(w: World, p: Player, d: AttackDef): void {
  const f = w.foes.filter((o) => o.state !== "dead" && !o.over && o.onGround && Math.sign(o.x - p.x) === p.facing && Math.abs(o.x - p.x) < TROPHY_G7.vaultRange && Math.abs(o.y - p.y) < 4).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  w.events.push({ t: "vault", x: p.x, y: p.y, dir: p.facing });
  if (!f || !p.onGround) return;
  const tx = f.x + p.facing * d.leap!.past;
  if (!standsAt(w.level, tx, f.y, p.w, p.h)) return;
  // up under the cut gravity (jump not held), down under the fall's: the arc that lands at the windup's end
  const T = d.startup - d.leap!.at - 5, up = FEEL.jumpCutGravity, down = FEEL.gravityDown, v = T / (1 / up + 1 / Math.sqrt(up * down));
  p.vx = (tx - p.x) / T; p.vy = -v; p.onGround = false; p.jumpHeld = false; p.vaultAt = f.id;
}

/** «Громоотвод»: the storm called down on the nearest man before him (on his footing or near it): struck, reeling. */
function callStorm(w: World, p: Player, d: AttackDef): void {
  const f = w.foes.filter((o) => o.state !== "dead" && !o.over && Math.sign(o.x - p.x) === p.facing && Math.abs(o.x - p.x) < TROPHY_G7.rodRange && Math.abs(o.y - p.y) < 40).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  w.events.push({ t: "lightning", x: f ? f.x : p.x + p.facing * 60, y: f ? f.y - f.h : p.y - 60 });
  if (!f) return;
  hurtFoe(w, f, d.damage, d.posture, p.facing * d.knockback, { x: f.x, y: f.y - 24 }, true, d.hitstop);
  if (f.state !== "stagger" && f.state !== "dead") { setState(f, "parried", TROPHY_G7.rodReel); f.brain.cooldown = Math.max(f.brain.cooldown, TROPHY_G7.rodReel); }
}

/** «Гарпун»: the line flies to the first man in front within its throw and hauls him across the deck. */
function harpoonIn(w: World, p: Player): void {
  const f = w.foes.filter((o) => o.state !== "dead" && !o.over && Math.sign(o.x - p.x) === p.facing && Math.abs(o.x - p.x) < TROPHY_G6.harpoonRange && Math.abs(o.y - p.y) < 24).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  w.events.push({ t: "throw", x: p.x, y: p.y - 28, kind: "dirk" });
  if (!f) return;
  const d = PLAYER_ATTACKS.t_harpoon;
  hurtFoe(w, f, d.damage, d.posture, 0, { x: f.x, y: f.y - 24 }, true, d.hitstop);
  if (f.state !== "stagger") setState(f, "pulled", 30);
  f.vx = -p.facing * TROPHY_G6.harpoonPull;
  w.events.push({ t: "hookAttach", x: f.x, y: f.y - 24, on: "foe" });
}

/** «Брандерный факел»: fire laid along the planks before him, patch by patch, where there are planks. */
function layFire(w: World, p: Player): void {
  const G = TROPHY_G6;
  for (let r = G.torchFrom; r <= G.torchTo; r += 15) {
    const x = p.x + p.facing * r;
    if (Math.abs(groundBelow(w.level, x, p.y - 1) - p.y) > 0.5) break; // the fire runs out where the planks do
    w.hazards.push({ x, y: p.y, half: 8, life: G.torchLife, bite: 0, fire: true });
  }
  w.events.push({ t: "burn", x: p.x + p.facing * G.torchFrom, y: p.y - 24, caught: true, floor: true });
}

/** «Рыбацкая сеть»: thrown over the first man in front within its cast: he is held. */
function castNet(w: World, p: Player): void {
  const G = TROPHY_G6, f = w.foes.filter((o) => o.state !== "dead" && !o.over && Math.sign(o.x - p.x) === p.facing && Math.abs(o.x - p.x) < G.netRange && Math.abs(o.y - p.y) < 24).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
  w.events.push({ t: "throw", x: p.x, y: p.y - 30, kind: "kettle" });
  if (!f) return;
  f.brain.netT = G.netHold; setState(f, "parried", 6); f.vx = 0;
  w.events.push({ t: "hookAttach", x: f.x, y: f.y - 30, on: "foe" });
}

/** «Штормовой вихрь»: the wind drawn in about him: the men near are dragged to the point of his blade. */
function drawIn(w: World, p: Player): void {
  const G = TROPHY_G6, at = p.x + p.facing * 26;
  for (const f of w.foes) if (f.state !== "dead" && !f.over && Math.abs(f.x - p.x) < G.vortexRange && Math.abs(f.y - p.y) < 30) {
    if (f.state !== "stagger") setState(f, "pulled", 24);
    f.vx = Math.sign(at - f.x) * G.vortexPull; addPosture(f, PLAYER_ATTACKS.t_vortex.posture, POSTURE.enemyMax);
  }
  w.events.push({ t: "gust", x: p.x + p.facing * 60, y: p.y - 24, dir: -p.facing });
}

/** «Палубный срез»: the cut along the planks throws splinters, and a barrel in reach is split open and lit. */
function splitPlanks(w: World, p: Player, d: AttackDef): void {
  w.events.push({ t: "splinters", x: p.x + p.facing * (d.reach[1] - 8), y: p.y });
  for (const b of w.barrels) { const rel = (b.x - p.x) * p.facing; if (b.alive && b.fuse === 0 && rel >= d.reach[0] - 4 && rel <= d.reach[1] + 6 && Math.abs(b.y - p.y) < 20) ignite(b, BURN.barrelFuse); } // (time to step clear)
}

/** «Отражатель»: a foe's ball or bolt meeting the live blade goes back the way it came. */
function turnBalls(w: World, p: Player, d: AttackDef): void {
  for (const b of w.bullets) {
    if (b.owner === p.id || (b.kind !== undefined && b.kind !== "ball" && b.kind !== "bolt") || b.g !== undefined) continue;
    const rel = (b.x - p.x) * p.facing;
    if (rel < d.reach[0] - 6 || rel > d.reach[1] + 10 || b.y < p.y + d.height[0] - 6 || b.y > p.y + d.height[1] + 6) continue;
    b.owner = p.id; b.vx = -b.vx * 1.2; b.kind = "ball"; b.x0 = b.x; // («Зеркальный стрелок»: his own shot from here on: a long flight back finds the head)
    w.events.push({ t: "reflect", x: b.x, y: b.y });
  }
}

/** «Мокрый»: powder in the blow's reach is soaked (a lit fuse put out; lit later, it fizzles), and a grenade on the
 * planks too. */
function soak(w: World, p: Player, d: AttackDef): void {
  const inReach = (x: number, y: number) => { const rel = (x - p.x) * p.facing; return rel >= d.reach[0] - 4 && rel <= d.reach[1] + 6 && Math.abs(y - p.y) < 24; };
  for (const b of w.barrels) if (b.alive && !b.wet && inReach(b.x, b.y)) { b.wet = true; b.fuse = 0; w.events.push({ t: "splash", x: b.x, y: b.y - 10 }); }
  for (const g of w.bullets) if (g.kind === "grenade" && !g.dud && inReach(g.x, g.y)) { g.dud = true; w.events.push({ t: "fizzle", x: g.x, y: g.y }); }
}

/** «Горящий клинок»: powder in the blow's reach is lit (a fuse long enough to step clear). */
function lightBarrels(w: World, p: Player, d: AttackDef): void {
  for (const b of w.barrels) {
    const rel = (b.x - p.x) * p.facing;
    if (b.alive && b.fuse === 0 && rel >= d.reach[0] - 4 && rel <= d.reach[1] + 6 && Math.abs(b.y - p.y) < 20) { ignite(b, BURN.barrelFuse); w.events.push({ t: "burn", x: b.x, y: b.y - 10, caught: true }); }
  }
}

function cutSlings(w: World, p: Player, d: { reach: readonly [number, number]; height: readonly [number, number] }): void {
  for (const c of w.cargo) {
    if (c.state !== "hanging") continue;
    const rel = (c.x - p.x) * p.facing, ropeTop = c.yardY, ropeBottom = c.y - CARGO.h;
    const y0 = p.y + d.height[0], y1 = p.y + d.height[1];
    if (rel >= d.reach[0] - 4 && rel <= d.reach[1] && y0 < ropeBottom && y1 > ropeTop) cutRope(w, c);
  }
  // the blade through a halyard where it runs down to its pin (aloft it is out of reach of a swing)
  for (const yd of w.yards) {
    if (yd.state !== "up" || Math.abs(p.x - yd.pinX) > 34 || Math.abs(p.y - (yd.pinY + 18)) > 26) continue;
    let near = 1e9;
    for (const r of [d.reach[0], (d.reach[0] + d.reach[1]) / 2, d.reach[1]]) for (const h of [d.height[0], (d.height[0] + d.height[1]) / 2, d.height[1]]) near = Math.min(near, halyardDist(yd, p.x + p.facing * r, p.y + h));
    if (near <= YARD.pinReach) cutYard(w, yd);
  }
}

/** At the breech of the deck gun, "up" fires it at the side it faces, or swings it round when the foes are behind it. */
function workGun(w: World, p: Player): void {
  const g = w.gun;
  if (!g || g.turn > 0 || Math.abs(p.x - (g.x - g.facing * 16)) > GUN.breech || Math.abs(p.y - g.y) > 4) return;
  const alive = w.foes.filter((f) => f.state !== "dead");
  const ahead = alive.some((f) => Math.sign(f.x - g.x) === g.facing);
  if (!ahead && alive.length) { g.turn = GUN.turnFrames; w.events.push({ t: "gunTurn", x: g.x, y: g.y }); return; }
  if (g.reload > 0) return;
  const mx = g.x + g.facing * 22, my = g.y - 10;
  w.bullets.push({ x: mx, y: my, vx: g.facing * 6.5, life: Math.round(260 / 6.5), owner: p.id, kind: "roundshot" });
  w.events.push({ t: "cannon", x: mx, y: my, dir: g.facing });
  g.reload = GUN.reload;
}

/** Take hold of the ratlines: "up" beside them from the deck or in the air, "down" at their top from the yard. */
function grabShroud(w: World, p: Player, fromTop: boolean): boolean {
  const list = w.level.shrouds ?? [];
  for (let i = 0; i < list.length; i++) {
    const s = list[i]!, t = (s.y0 - p.y) / (s.y0 - s.y1);
    if (fromTop ? !(Math.abs(p.y - s.y1) < 1 && Math.abs(p.x - s.x1) < FEEL.climbGrab + 4) : !(t >= -0.02 && t <= 0.96 && Math.abs(p.x - (s.x0 + (s.x1 - s.x0) * Math.max(0, t))) < FEEL.climbGrab)) continue;
    setState(p, "climb");
    p.shroud = i; p.climbT = fromTop ? 0.97 : Math.max(0, t); p.climbDist = 0; p.vx = 0; p.vy = 0; p.hook = null;
    w.events.push({ t: "climbStep", x: p.x, y: p.y });
    return true;
  }
  return false;
}

/** On the ratlines: up and down along them, off at the yard or the deck, or jump clear. */
function climb(w: World, p: Player, held: number, pressed: number): void {
  const s = w.level.shrouds?.[p.shroud];
  const leave = () => { p.shroud = -1; setState(p, "move"); };
  if (!s) { leave(); return; }
  p.vx = 0; p.vy = 0; p.dropThrough = 4;
  const side = Math.sign(s.x1 - s.x0) || 1;
  p.facing = side as 1 | -1;
  if (pressed & A.jump) {
    const dir = (held & A.right ? 1 : 0) - (held & A.left ? 1 : 0) || -side;
    leave(); p.vy = -FEEL.jumpVelocity * 0.8; p.vx = dir * 1.8; p.facing = dir as 1 | -1; p.jumpHeld = true; p.jumpBuffer = 0; p.onGround = false; p.dropThrough = 8;
    w.events.push({ t: "jump", x: p.x, y: p.y });
    return;
  }
  const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0), dir = (held & A.up ? 1 : 0) - (held & A.down ? 1 : 0);
  const climb = FEEL.climbSpeed * (carries(w, "tar-glove") ? 1.5 : 1); // («Смоляная перчатка»: tarred palms on the ratlines)
  p.climbT += (dir * climb) / len;
  const before = Math.floor(p.climbDist / FEEL.climbStepPx);
  p.climbDist += Math.abs(dir) * climb;
  if (Math.floor(p.climbDist / FEEL.climbStepPx) > before) w.events.push({ t: "climbStep", x: p.x, y: p.y });
  if (p.climbT >= 1) {
    // over onto the yard, a step in from the end of the ratlines; a yard that has come down leaves nothing to step onto
    const top = w.level.platforms.find((q) => Math.abs(q.y - s.y1) < 1 && s.x1 >= q.x0 - 2 && s.x1 <= q.x1 + 2);
    if (top) { leave(); p.x = Math.max(top.x0 + 3, Math.min(top.x1 - 3, s.x1 + side * 4)); p.y = s.y1; p.onGround = true; p.dropThrough = 0; return; }
    p.climbT = 1;
  }
  if (p.climbT <= 0) { leave(); p.x = s.x0; p.y = s.y0; p.dropThrough = 0; return; }
  p.x = s.x0 + (s.x1 - s.x0) * p.climbT;
  p.y = s.y0 + (s.y1 - s.y0) * p.climbT;
}

/** A committed attack never carries the player off a raised deck: only walking off a ledge drops you. */
function keepOnLedge(w: World, p: Player): void {
  const pl = w.level.platforms.find((q) => Math.abs(p.y - q.y) < 0.01 && p.x >= q.x0 && p.x <= q.x1);
  if (!pl) return;
  if (p.x + p.vx < pl.x0 + 2 || p.x + p.vx > pl.x1 - 2) p.vx = 0;
}

function gravity(p: Player, held: number): number {
  if (p.vy < 0) return p.hatchJump || (p.jumpHeld && held & A.jump) ? FEEL.gravityUp : FEEL.jumpCutGravity;
  p.hatchJump = false;
  return FEEL.gravityDown;
}

function moveControl(w: World, p: Player, held: number, pressed: number, speedScale = 1, canJump = true): void {
  const dir = (held & A.right ? 1 : 0) - (held & A.left ? 1 : 0);
  if (dir !== 0 && speedScale === 1) p.facing = dir as 1 | -1;
  const accel = p.onGround ? (dir !== 0 ? FEEL.groundAccel : FEEL.groundDecel) : (dir !== 0 ? FEEL.airAccel : FEEL.airDecel);
  p.vx = approach(p.vx, dir * FEEL.runSpeed * speedScale + (p.onGround ? deckDrift(w) * (carries(w, "seasickness") ? CURSED.sickDrift : 1) : 0), accel); // a sloping deck carries you downhill («Морская болезнь»: twice as hard)
  if (!canJump) return;
  if (p.onGround) p.airJumped = false;
  // «Перо альбатроса»: one more jump in the air, a little lower than from the planks
  if (pressed & A.jump && !p.onGround && p.coyote <= 0 && !p.airJumped && carries(w, "albatross-feather")) {
    p.vy = -FEEL.jumpVelocity * 0.85; p.jumpHeld = true; p.airJumped = true; p.jumpBuffer = 0;
    w.events.push({ t: "jump", x: p.x, y: p.y });
    charmFired(w, "albatross-feather");
    return;
  }
  if (pressed & A.jump) p.jumpBuffer = FEEL.jumpBufferFrames;
  if (p.jumpBuffer > 0 && p.coyote > 0) {
    if (held & A.down && p.onGround && p.y < w.level.floorY) {
      p.dropThrough = 10; // drop through a one-way platform
      p.onGround = false;
    } else {
      p.vy = -FEEL.jumpVelocity;
      p.jumpHeld = true;
      // on his own ship, from the hold's stair under a hatch the deck's lip is 40 px up, a full jump's height: a tap makes it
      // (a newcomer tapping jump was shut in the hold for ten minutes: research/audit/newcomer-playtest-2.md)
      p.hatchJump = !!w.hub && p.y > DECK_Y + 4 && !!w.level.ship?.hatches.some((h) => p.x > h.x0 - 6 && p.x < h.x1 + 6);
      w.events.push({ t: "jump", x: p.x, y: p.y });
    }
    p.onGround = false;
    p.coyote = 0;
    p.jumpBuffer = 0;
  }
}

export function stepPlayer(w: World, p: Player, held: number, pressed: number): void {
  // a buffered press keeps the up or down held with it: a trophy chord tapped during recovery is still the chord
  // (or let go within the last few frames: a chord rarely lands on one frame, whichever key comes first)
  if (held & (A.up | A.down)) { p.lastDir = held & (A.up | A.down); p.lastDirT = 0; } else p.lastDirT++;
  for (const bit of ACTION_PRIORITY) if (pressed & bit) { p.bufferAction = bit; p.bufferLeft = FEEL.actionBufferFrames; p.bufferDir = (held & (A.up | A.down)) || (p.lastDirT <= FEEL.chordLate ? p.lastDir : 0); break; }
  if (pressed & A.jump) p.jumpBuffer = FEEL.jumpBufferFrames;
  if (!(held & A.jump)) p.jumpHeld = false;
  p.upFor = held & A.up ? p.upFor + 1 : 0;
  p.downFor = held & A.down ? p.downFor + 1 : 0;
  if (p.flash > 0) p.flash--;
  if (p.freeze > 0) return; // hitstop: input is sampled above, nothing else advances (world.step counts it down)

  p.stateT++;
  if (p.invuln > 0) p.invuln--;
  if (p.jumpBuffer > 0) p.jumpBuffer--;
  if (p.onGround) p.coyote = FEEL.coyoteFrames; else if (p.coyote > 0) p.coyote--;
  if (p.comboGrace > 0 && --p.comboGrace === 0) p.chainIx = 0; // the row starts again
  const guarding = p.state === "parry" || p.state === "block" || p.state === "blockhit";
  if (!guarding) regenPosture(p, POSTURE.regenDelay, POSTURE.playerRegen, POSTURE.playerMax);
  else p.postureIdle = Math.min(p.postureIdle, POSTURE.regenDelay); // posture holds while guarding

  if (p.state !== "dead" && p.bufferAction && accepts(p, p.bufferAction)) fire(w, p, p.bufferAction, held | (p.bufferAction === A.heavy ? p.bufferDir : 0));
  if (p.bufferLeft > 0 && --p.bufferLeft === 0) p.bufferAction = 0;

  const ends = p.stateLen > 0 && p.stateT >= p.stateLen;
  let suspended = false;
  switch (p.state) {
    case "move":
      if (pressed & A.up && p.onGround) workGun(w, p);
      // heavy+up throws a trophy: with one taken, up alone grabs the ratlines only after the chord had its chance
      const climbUp = (held & A.up) !== 0 && !(held & A.heavy) && (p.upFor > FEEL.chordFrames || w.build.trophies[0] === undefined || w.build.charged[0] === false);
      if ((climbUp && grabShroud(w, p, false)) || (pressed & A.down && p.onGround && grabShroud(w, p, true))) { suspended = true; break; }
      moveControl(w, p, held, pressed);
      // carried down a sloping deck with no step of his own: boots scraping, not footsteps
      if (!(held & (A.left | A.right)) && Math.abs(deckDrift(w)) > 0.05 && p.onGround) {
        const before = Math.floor(p.walkPhase / 16);
        p.walkPhase += Math.abs(p.vx);
        if (Math.floor(p.walkPhase / 16) > before) w.events.push({ t: "scrape", x: p.x, y: p.y });
      } else footsteps(w, p);
      break;
    case "climb":
      suspended = true;
      climb(w, p, held, pressed);
      break;
    case "attack":
    case "finisher": {
      // heavy first, the direction a frame or two after: still the chord, if that slot's trophy is charged
      const late = held & A.up ? 0 : held & A.down ? 1 : -1;
      if (p.attack === "heavy" && p.stateT <= FEEL.chordLate && late >= 0 && w.build.trophies[late] !== undefined && w.build.charged[late] !== false) { throwTrophy(w, p, held); break; }
      const d = attackDef(p);
      if (p.stateT <= d.startup + d.active) p.vx = p.onGround ? p.facing * d.step : p.vx;
      // a shut chest stops the step: he hacks at the lock, he does not walk through it
      if (p.onGround && w.chests.some((c) => !c.open && Math.abs(c.y - p.y) < 4 && (c.x - p.x) * p.facing > 0 && (c.x - p.x) * p.facing < 20)) p.vx = 0;
      if (p.onGround) keepOnLedge(w, p);
      else if (!(d.leap && p.stateT < d.startup)) p.vx = approach(p.vx, 0, 0.35); // (sprung off the staff: his own arc)
      if (p.stateT === d.startup) w.events.push({ t: "strike", id: p.id, attack: p.attack, x: p.x, y: p.y, facing: p.facing, heavy: d.heavy, kind: "player" });
      if (d.rehit && p.stateT > d.startup && (p.stateT - d.startup) % d.rehit === 0) p.swingHit = false; // a whirl bites again
      // the anchor into the planks: over a hold the deck gives under it, and the sea comes in below
      if (d.stove && p.stateT === d.startup && p.onGround) {
        const x = p.x + p.facing * 24, fl = w.floods.find((q) => x > q.x0 && x < q.x1 && q.top > p.y + 2);
        w.events.push({ t: "cargoLand", x, y: p.y });
        if (fl) breachAt(w, x, fl.floor - 8, false);
      }
      if (d.waves && p.stateT === d.startup) {
        for (const dir of [-1, 1]) w.bullets.push({ x: p.x + dir * 8, y: p.y - 4, vx: dir * d.waves.speed, life: d.waves.life, owner: p.id, kind: "wave" });
        w.events.push({ t: "toll", x: p.x, y: p.y });
      }
      if (d.gust && p.stateT === d.startup) {
        // a witch's breath from the hero's hand: foes in front are thrown back, helpless (at a low rail: over it)
        w.events.push({ t: "gust", x: p.x, y: p.y - 24, dir: p.facing });
        for (const f of w.foes) if (f.state !== "dead" && Math.sign(f.x - p.x) === p.facing && Math.abs(f.x - p.x) <= d.gust.reach && Math.abs(f.y - p.y) < 24) {
          f.vx = p.facing * d.gust.push; f.vy = -1.5; f.onGround = false; setState(f, "hurt", 20);
          addPosture(f, d.posture, POSTURE.enemyMax);
        }
      }
      if (!d.waves && !d.gust && !d.dirk && !d.harpoon && !d.volley && !d.chainshot && !d.torch && !d.net && !d.vortex && !d.counter && !d.rod) for (const f of w.foes) playerStrikesFoe(w, p, d, f);
      if (p.stateT >= d.startup && p.stateT < d.startup + d.active) { batGrenades(w, p, d); cutSlings(w, p, d.ropes ? { ...d, height: [d.height[0] - 90, d.height[1]] } : d); strikeChests(w, p, d); strikeBell(w, p, d); }
      if (p.state === "finisher") p.invuln = Math.max(p.invuln, 2); // untouchable through the finisher
      if (d.burn && p.stateT === d.startup) lightBarrels(w, p, d);
      // «Нисходящий рез»: thrown in the air, the windup holds while he drops onto it, and it lands with him
      if (d.plunge && !p.onGround && p.stateT === d.startup - 1) { p.stateT--; p.vy = Math.max(p.vy, 6.5); }
      // «Бросок кортика»: off the off hand on the first live frame, flying level
      if (d.dirk && p.stateT === d.startup) { w.bullets.push({ x: p.x + p.facing * 10, y: p.y - 28, x0: p.x, vx: p.facing * DIRK.speed, life: DIRK.life, owner: p.id, kind: "dirk" }); w.events.push({ t: "throw", x: p.x, y: p.y - 28, kind: "dirk" }); }
      if (d.splinter && p.stateT === d.startup && p.onGround) splitPlanks(w, p, d);
      if (d.ghost && p.stateT === d.startup - 4) ghostStep(w, p);
      if (d.leap && p.stateT === d.leap.at) vaultOver(w, p, d);
      if (d.rod && p.stateT === d.startup) callStorm(w, p, d);
      // down at his back: turned to the man he went over before the blow
      if (d.leap && p.onGround && p.stateT > d.leap.at + 2 && p.stateT < d.startup) { const f = w.foes.find((o) => o.id === p.vaultAt); if (f) p.facing = f.x >= p.x ? 1 : -1; }
      // «Маяк»: the blade flashes as it strikes: the men just past its reach, facing it, are dazzled and reel
      if (d.flash && p.stateT === d.startup) {
        w.events.push({ t: "flash", x: p.x + p.facing * 14, y: p.y - 30 });
        for (const f of w.foes) { const rel = (f.x - p.x) * p.facing; if (f.state !== "dead" && f.state !== "stagger" && rel > d.reach[1] && rel <= d.reach[1] + LIGHTHOUSE.reach && Math.abs(f.y - p.y) < 24 && Math.sign(p.x - f.x) === f.facing) { setState(f, "parried", LIGHTHOUSE.reel); f.brain.cooldown = Math.max(f.brain.cooldown, LIGHTHOUSE.reel); } }
      }
      if (d.harpoon && p.stateT === d.startup) harpoonIn(w, p);
      if (d.chainshot && p.stateT === d.startup) { const mx = p.x + p.facing * 16; w.bullets.push({ x: mx, y: p.y - 30, x0: mx, vx: p.facing * TROPHY_G6.chainSpeed, life: TROPHY_G6.chainLife, owner: p.id, kind: "chainshot" }); w.events.push({ t: "throw", x: mx, y: p.y - 30, kind: "dirk" }); }
      if (d.torch && p.stateT === d.startup && p.onGround) layFire(w, p);
      if (d.net && p.stateT === d.startup) castNet(w, p);
      if (d.vortex && p.stateT === d.startup) drawIn(w, p);
      if (d.volley && p.stateT === d.startup) {
        const mx = p.x + p.facing * 20, my = p.y + PISTOL.muzzleY;
        for (const slope of TROPHY_G6.volleySlopes) w.bullets.push({ x: mx, y: my, x0: mx, vx: p.facing * 16, slope: slope || undefined, life: Math.ceil(PISTOL.range / 16), owner: p.id });
        w.events.push({ t: "shot", x: mx, y: my, dir: p.facing, feet: p.y, by: "player" });
      }
      // «Эхо»: a ringing wave runs on along the planks from where the blow lands
      if (d.echo && p.stateT === d.startup && p.onGround) { w.bullets.push({ x: p.x + p.facing * 12, y: p.y - 4, vx: p.facing * 3.6, life: 34, owner: p.id, kind: "wave" }); w.events.push({ t: "toll", x: p.x, y: p.y }); }
      if (p.stateT >= d.startup && p.stateT < d.startup + d.active) { if (d.deflect) turnBalls(w, p, d); if (d.drench) soak(w, p, d); }
      // «Двойник»: four frames into the recovery the same blow comes again (the second without the twin: twice, not forever)
      if (p.twinLeft > 0 && p.state === "attack" && p.stateT === d.startup + d.active + 4) {
        const again = { ...d, twin: false }, held = p.facing > 0 ? A.right : A.left;
        startAttack(w, p, p.attack as PlayerAttackId, held, { def: again, mods: p.chainMods });
        break;
      }
      if (ends) {
        if (p.attack === "finisher") { p.invuln = Math.max(p.invuln, TOKENS.afterFinisher); w.calm = TOKENS.afterFinisher; }
        setState(p, "move");
        if (p.attack !== "finisher") p.comboGrace = COMBO_GRACE;
      }
      break;
    }
    case "parry":
      p.vx = approach(p.vx, 0, 0.4);
      if (ends) setState(p, held & A.parry ? "block" : "move");
      break;
    case "block":
      if (!(held & A.parry)) { setState(p, "move"); break; }
      moveControl(w, p, held, 0, 0.45, false);
      break;
    case "blockhit":
      p.vx = approach(p.vx, 0, 0.25);
      if (ends) setState(p, held & A.parry ? "block" : "move");
      break;
    case "deflect":
    case "recoil":
    case "guardbreak":
    case "hurt":
      p.vx = approach(p.vx, 0, p.onGround ? 0.3 : 0.05);
      if (ends) setState(p, p.state === "deflect" && held & A.parry ? "block" : "move");
      break;
    case "dead":
      p.vx = approach(p.vx, 0, 0.15);
      break;
    case "shoot":
      p.vx = approach(p.vx, 0, 0.5);
      if (p.stateT === PISTOL.startup) {
        p.loaded = false;
        const mx = p.x + p.facing * 20, my = p.y + PISTOL.muzzleY;
        // «Мокрый порох»: the charge fizzles (a dry fuse keeps it dry); the blade after it, in his anger, cuts twice as deep
        if (carries(w, "wet-powder") && !carries(w, "dry-fuse") && next(w.rng) < CURSED.misfire) {
          w.events.push({ t: "fizzle", x: mx, y: my }); p.misfireUntil = w.tick + CURSED.afterMisfire; charmFired(w, "wet-powder");
          if (ends) setState(p, "move");
          break;
        }
        w.bullets.push({ x: mx, y: my, x0: mx, vx: p.facing * 16, life: Math.ceil((PISTOL.range * (carries(w, "spyglass") ? SPYGLASS.range : 1)) / 16), owner: p.id });
        p.vx = -p.facing * 1.4;
        w.events.push({ t: "shot", x: mx, y: my, dir: p.facing, feet: p.y, by: "player" });
        p.recoilUntil = w.tick + 150; // the smoke hangs: a blow carrying «Отдача» thrown in it kicks three times as hard
      }
      if (ends) setState(p, "move");
      break;
    case "reload":
      p.vx = approach(p.vx, 0, 0.5);
      if (ends) { p.loaded = true; w.events.push({ t: "reloaded", x: p.x, y: p.y }); setState(p, "move"); }
      break;
    case "hook":
      p.vx = approach(p.vx, 0, p.onGround ? 0.4 : 0.05);
      if (p.stateT === HOOK.startup) { p.hook = aimHook(w, p, (held & A.up) !== 0); w.events.push({ t: "hookThrow", x: p.hook.x, y: p.hook.y, dir: p.facing }); }
      if (p.stateT > HOOK.startup && (!p.hook || p.hook.retract) && p.stateT > HOOK.startup + HOOK.recovery) setState(p, "move");
      if (p.stateT > 90) setState(p, "move");
      break;
    case "zip": {
      const h = p.hook;
      const a = h ? w.level.anchors[h.anchorIx] : undefined;
      // (a zip that has not arrived by twice its longest run met something on the way: he lets go and drops)
      if (!h || !a || p.stateT > (2 * HOOK.range * 1.3) / HOOK.zipSpeed) { p.hook = null; setState(p, "move"); break; }
      const dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy);
      suspended = true;
      if (d < HOOK.zipSpeed + 1) {
        p.x = a.x; p.y = a.y - 1;
        p.vx = p.facing * 1.2; p.vy = -3.4;
        p.hook = null;
        setState(p, "move");
      } else {
        p.vx = (dx / d) * HOOK.zipSpeed;
        p.vy = (dy / d) * HOOK.zipSpeed;
        if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
      }
      break;
    }
  }
  stepHook(w, p);
  // in the flooded hold: wading slows the run; over the head you sink slowly and a jump is a stroke up
  // (with his head and shoulders out, afloat at the surface or chest-deep on the bottom, a jump is a jump: it leaps out
  // onto a deck above the water; as a stroke it lifted him only to the edge of his depth, he sank back, and a hold
  // flooded to a hand below its deck was a trap. Deeper, a jump is a stroke up.)
  const wet = wetDepth(w, p);
  let swim = wet > p.h * 0.55 && p.state !== "climb";
  if (wet > 6 && !carries(w, "fish-scale")) p.vx = Math.max(-FEEL.runSpeed * FLOOD.wade, Math.min(FEEL.runSpeed * FLOOD.wade, p.vx)); // («Рыбья чешуя»: he slips through water as on dry planks)
  if (swim && (pressed & A.jump) && p.state === "move" && wet < p.h * FLOOD.leap) { p.vy = -FEEL.jumpVelocity; p.jumpHeld = true; p.jumpBuffer = 0; swim = false; w.events.push({ t: "swim", x: p.x, y: p.y - p.h }); }
  else if (swim && (pressed & A.jump) && p.state === "move") { p.vy = -FLOOD.stroke; p.jumpBuffer = 0; w.events.push({ t: "swim", x: p.x, y: p.y - p.h }); }
  if (swim) p.vy = Math.max(p.jumpHeld && p.vy < -FLOOD.stroke ? p.vy : -FLOOD.stroke, Math.min(FLOOD.sink, p.vy)); // (a leap held on through the water is not checked to a stroke)
  integrate(w, p, swim ? FLOOD.swimGravity : gravity(p, held), suspended);
}
