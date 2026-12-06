import { type AttackDef, PLAYER_ATTACKS } from "../data/attacks.ts";
import { STANCE, MARK, PARRY, POSTURE, HURT, HITSTOP, PISTOL, FINISH, BARREL, THROWN, GUN, VAULT, MASH, BURN, BLEED, SPYGLASS, CHAIN_HIT, CHARGE, WINDWARD, DIRK, TROPHY_G6, TROPHY_G7, CURSED, SYNERGY } from "../data/combat.ts";
import { wetDepth } from "./water.ts";
import { carries, charmFired } from "./mods.ts";
import { ignite, explodeAt, cutRope, cutYard, halyardDist } from "./props.ts";
import { TROPHY_SLOTS, TROPHY_TOLL_IMMUNE, trophyFor, trophyOf, type TrophyId } from "../data/trophies.ts";
import { groundBelow } from "./body.ts";
import { ARENA } from "../data/arena.ts";
import { addPosture, setState } from "./body.ts";
import { enemyType, TOKENS } from "../data/enemies.ts";
import { HEART } from "../data/combat.ts";
import type { Fighter, Foe, Player, World } from "./types.ts";

export function attackDef(f: Fighter): AttackDef {
  // a vault strike over the top of the ratlines: his own blow, swung fast
  if (f.kind === "foe" && (f as Foe).brain.vault && f.state === "attack") { const d = enemyType((f as Foe).type).attacks[f.attack]; if (d) return { ...d, startup: VAULT.startup, damage: 1, heavy: false, trail: d.trail === "heavy" ? "light" : d.trail }; }
  // the hero's blade-chain technique, as its chain modifiers shaped it
  if (f.kind === "player") { const c = (f as Player).chainDef; if (c && c.id === f.attack) return c; }
  const table: Record<string, AttackDef> = f.kind === "player" ? PLAYER_ATTACKS : enemyType((f as Foe).type).attacks;
  const d = table[f.attack];
  if (!d) throw new Error(`no attack ${f.attack} for ${f.kind}`);
  return d;
}

const foeDef = (f: Foe) => enemyType(f.type).attacks[f.attack];
/** A steel stance holds from the moment his guard is up (STANCE.up frames into the windup) to its end: what the eye
 * sees, a blade across his chest, is exactly the window a blow is turned in. */
export const stanceUp = (f: Foe) => { const d = foeDef(f); return !!d?.counter && f.stateT >= STANCE.up && f.stateT < d.startup + d.active; };
// (foe.ts imports this module: the riposte is started through a hook it sets, not an import back)
let startFoeAttackHook: (w: World, f: Foe, id: string) => void = () => {};
export function setStartFoeAttack(fn: (w: World, f: Foe, id: string) => void): void { startFoeAttackHook = fn; }

export const isActive = (f: Fighter, d: AttackDef) => f.stateT >= d.startup && f.stateT < d.startup + d.active;

function overlaps(att: Fighter, d: AttackDef, def: Fighter): boolean {
  const ax0 = att.facing > 0 ? att.x + d.reach[0] : att.x - d.reach[1];
  const ax1 = att.facing > 0 ? att.x + d.reach[1] : att.x - d.reach[0];
  const ay0 = att.y + d.height[0], ay1 = att.y + d.height[1];
  const bx0 = def.x - def.w / 2, bx1 = def.x + def.w / 2, by0 = def.y - def.h, by1 = def.y;
  return ax0 < bx1 && ax1 > bx0 && ay0 < by1 && ay1 > by0;
}

const freeze = (f: Fighter, n: number) => { f.freeze = Math.min(HITSTOP.cap, Math.max(f.freeze, n)); };
const contact = (a: Fighter, b: Fighter) => ({ x: (a.x + b.x) / 2, y: b.y - b.h * 0.62 });
const facingTo = (f: Fighter, other: Fighter) => (other.x >= f.x ? 1 : -1) === f.facing;

const clashAt = (a: Fighter, b: Fighter) => ({ x: (a.x + b.x) / 2, y: b.y - 33 }); // blades meet at hand height

/** Foe swing against the player: perfect parry, block, or hurt. */
export function foeStrikesPlayer(w: World, foe: Foe, d: AttackDef, p: Player): void {
  if (foe.swingHit || !isActive(foe, d) || !overlaps(foe, d, p)) return;
  if (p.state === "dead") return;
  // («Стальная стойка»: the hero's guard held up turns any blow that meets it in its live frames, as a perfect parry)
  const counterOn = p.state === "attack" && !!attackDef(p).counter && isActive(p, attackDef(p)) && facingTo(p, foe);
  const guarding = ((p.state === "parry" || p.state === "block" || p.state === "blockhit" || p.state === "deflect") && facingTo(p, foe)) || counterOn;
  // a swing that meets him still reeling passes through him: it is spent, never held to land late on a parry
  // that met it in time (his guard turns it all the same)
  if (p.invuln > 0 && !(d.parryable && guarding)) { foe.swingHit = true; return; }
  if (d.rehit && !p.onGround) return; // a whirl sweeps the deck: a hero in the air over it is not touched (landing in it is)
  foe.swingHit = true;
  const dir = Math.sign(p.x - foe.x) || 1;
  const at = d.parryable && guarding ? clashAt(foe, p) : contact(foe, p);
  if (d.parryable && guarding) {
    const sincePress = w.tick - p.lastParryPress, stance = counterOn ? attackDef(p) : null;
    if (stance || sincePress < p.parryWindow) { // presses 0..window-1 frames before impact deflect
      // perfect: the attacker is thrown back, posture jumps, both freeze on the clash
      p.parryWindow = PARRY.perfectWindow;
      addPosture(p, PARRY.perfectPostureCost, POSTURE.playerMax);
      setState(p, "deflect", 12);
      // a string of cuts (the boatswain's squall, the censer) is turned aside cut by cut and he presses on; the last one
      // throws him: only that one rocks his balance in full (each pass in full broke him on the spot)
      const more = !!d.rehit && foe.stateT + d.rehit < d.startup + d.active;
      const broken = addPosture(foe, PARRY.perfectPostureToAttacker * (d.heavy ? 1.4 : 1) * (more ? PARRY.passShare : 1), POSTURE.enemyMax);
      if (broken) stagger(w, foe);
      else if (more) { foe.vx = dir * 0.8; foe.swingHit = true; }
      else { setState(foe, "parried", 24); foe.vx = dir * 2.4; }
      freeze(p, PARRY.perfectHitstop);
      freeze(foe, PARRY.perfectHitstop);
      w.events.push({ t: "parry", x: at.x, y: at.y, dir, target: "player" });
      if (!more) readSignature(w, foe); // a perfect parry of an elite's signature reads it (a string's: its last cut)
      rechargeTrophies(w);
      // the stance answers what it turned: a cut back into him at once
      if (stance && foe.state !== "stagger") hurtFoe(w, foe, stance.damage, stance.posture, dir * -stance.knockback, at, true, stance.hitstop);
      return;
    }
    // block: posture takes it, pushed back
    // «Китовый ус»: a whalebone stay in the guard: a block costs half
    const whale = carries(w, "whalebone");
    const broken = addPosture(p, whale ? d.blockPosture / 2 : d.blockPosture, POSTURE.playerMax);
    if (whale) charmFired(w, "whalebone");
    p.vx = dir * d.knockback * 0.8;
    freeze(p, d.heavy ? 6 : PARRY.blockHitstop);
    freeze(foe, d.heavy ? 6 : PARRY.blockHitstop);
    if (broken) {
      setState(p, "guardbreak", POSTURE.guardBreakFrames);
      p.posture = POSTURE.playerMax * 0.5;
      w.events.push({ t: "guardbreak", x: at.x, y: at.y, target: "player" });
    } else {
      setState(p, "blockhit", 10);
      // the blocked blade rebounds off the guard instead of finishing its arc through the hero
      setState(foe, "guardhit", 12);
      foe.blocked = true;
      foe.vx = -dir * 1.5;
      w.events.push({ t: "block", x: at.x, y: at.y, dir, heavy: d.heavy, target: "player" });
    }
    return;
  }
  // (in the first sea no blow costs more than one heart: two hits never end a newcomer's fight; D127)
  const dmg = Math.min(d.damage, (w.sea && TOKENS.maxHitBySea[w.sea]) || d.damage);
  hurtPlayer(w, p, dmg, dir * d.knockback, at, d.heavy || d.damage >= 2); // half the hero's health lands like a heavy
  w.lastHurt = { by: foe.type, tick: w.tick }; // (the man who struck it: if it kills, he is the voyage's rival next time)
  freeze(foe, HURT.playerHitstop);
}

/** `hearts`: what the blow costs as written, in hearts; the hero loses it in half hearts, fewer in the first sea. */
export function hurtPlayer(w: World, p: Player, hearts: number, push: number, at: { x: number; y: number }, heavy: boolean): void {
  w.lastHurt = { by: null, tick: w.tick };
  p.wounds++; // (counted, not read off his health: a signature is read by coming through it untouched, whatever heals him)
  const damage = hearts <= 0 ? 0 : Math.max(1, Math.round(hearts * HEART * ((w.sea && TOKENS.hurtBySea[w.sea]) || 1))); // (a blow written harmless stays so)
  p.hp = Math.max(0, p.hp - damage);
  p.vx = push;
  p.vy = Math.min(p.vy, -1.5);
  p.onGround = false;
  p.flash = HURT.flashFrames;
  p.hook = null;
  freeze(p, HURT.playerHitstop + (heavy ? 2 : 0)); // a heavy blow holds a little longer
  w.events.push({ t: "hit", x: at.x, y: at.y, dir: Math.sign(push) || 1, heavy, target: "player", damage });
  if (p.hp <= 0) {
    setState(p, "dead");
    w.phase = "dead";
    w.phaseT = 0;
    w.events.push({ t: "death", x: p.x, y: p.y, kind: "player" });
    return;
  }
  p.invuln = (w.sea && TOKENS.invulnBySea[w.sea]) || HURT.playerInvuln; // (more breath after a hit in the early seas)
  // («Якорь»: a blow from an anchored slot goes on through the wound: he takes it, and his blade keeps coming)
  if (p.state === "attack" && p.chainDef?.steadfast) { p.vx = 0; p.vy = 0; p.onGround = true; return; }
  setState(p, "hurt", HURT.playerHitstun);
}

export function stagger(w: World, foe: Foe): void {
  setState(foe, "stagger", POSTURE.staggerFrames);
  foe.posture = POSTURE.enemyMax;
  foe.vx *= 0.3;
  w.events.push({ t: "stagger", x: foe.x, y: foe.y - foe.h });
}

/** Player swing against a foe: guarded, deflected by a guarding foe, or a clean hit. */
export function playerStrikesFoe(w: World, p: Player, d: AttackDef, foe: Foe): void {
  // («Зеркало»: the same blow behind him, once, as well as before)
  const behind = !!d.mirror && !p.backHit && isActive(p, d) && overlaps({ ...p, facing: -p.facing as 1 | -1 }, d, foe);
  if (!behind && (p.swingHit || !isActive(p, d) || !overlaps(p, d, foe))) return;
  if (foe.state === "dead" || foe.state === "dodge") return;
  // the steel stance: a blow struck into his guard while it is held up is turned, and he answers it at once
  if (foe.state === "attack" && foeDef(foe)?.counter && stanceUp(foe)) {
    p.swingHit = true; freeze(p, 6); freeze(foe, 6);
    const dir = Math.sign(foe.x - p.x) || 1, at = clashAt(p, foe);
    setState(p, "recoil", 16); p.vx = -dir * 2.0;
    w.events.push({ t: "block", x: at.x, y: at.y, dir, heavy: true, target: "foe" });
    foe.facing = (p.x >= foe.x ? 1 : -1) as 1 | -1; startFoeAttackHook(w, foe, "riposte");
    return;
  }
  // «Кадило»: the smoke reaches him whether the blow lands or rings off his guard
  if (d.incense) { if (foe.brain.smokeT === 0) w.events.push({ t: "incense", x: foe.x, y: foe.y - foe.h + 6 }); foe.brain.smokeT = TROPHY_G7.censerSmoke; }
  // a man on the ratlines has a fist round them: a light blow rings off his hold, a heavy tears him loose (his balance,
  // not his blood) and he will not try the ratlines again for a while
  if (foe.state === "climb" && (d.heavy || p.attack === "heavy")) {
    p.swingHit = true;
    const broken = addPosture(foe, VAULT.tornPosture, POSTURE.enemyMax);
    foe.brain.torn = true;
    // torn loose and broken (the second tear): he hits the deck staggered, open to a finisher at the foot
    if (broken) stagger(w, foe); else setState(foe, "hurt", HURT.heavyHitstun);
    foe.vx = (Math.sign(foe.x - p.x) || 1) * 1.6; foe.vy = -1; foe.onGround = false;
    foe.brain.noClimbUntil = w.tick + VAULT.regrip;
    freeze(p, d.hitstop); freeze(foe, d.hitstop);
    w.events.push({ t: "hit", x: foe.x, y: foe.y - 24, dir: Math.sign(foe.x - p.x) || 1, heavy: true, target: "foe", damage: 0 });
    return;
  }
  if (foe.state === "climb") {
    p.swingHit = true; freeze(p, PARRY.blockHitstop); freeze(foe, PARRY.blockHitstop);
    w.events.push({ t: "block", x: foe.x, y: foe.y - 24, dir: Math.sign(foe.x - p.x) || 1, heavy: false, target: "foe" });
    return;
  }
  // («Штопор»: the point goes on through him to the next in line: each man once)
  if (d.pierce) { if ((p.struck ??= []).includes(foe.id)) return; p.struck.push(foe.id); }
  else if (behind) p.backHit = true; else p.swingHit = true;
  const at = contact(p, foe), dir = Math.sign(foe.x - p.x) || 1;
  if (p.state === "finisher") return finish(w, p, foe, at, dir);
  // after DUELIST_AI.punishHits hits in a row the duellist recovers his guard: a parry earns a punish, not a free string
  const recovers = (foe.state === "hurt" || foe.state === "pulled") && !foe.brain.tripped && foe.brain.taken >= enemyType(foe.type).ai.punishHits && !foe.brain.passive;
  if (recovers) { setState(foe, "guard", enemyType(foe.type).ai.guardFrames); foe.facing = p.x >= foe.x ? 1 : -1; }
  // («Абордажный топор»: the axe splits a shield from his arm, and comes on through)
  if (d.splitShield && foe.brain.shield) { foe.brain.shield = false; w.events.push({ t: "shieldRip", x: foe.x, y: foe.y - 24 }); if (foe.state === "guard" || foe.state === "guardhit") setState(foe, "parried", 20); }
  // an iron shield faces the hero: light blows ring off it (heavy ones still crush posture through it)
  const shielded = foe.brain.shield && facingTo(foe, p) && foe.state !== "stagger";
  if (shielded && !d.heavy && foe.state !== "guard" && foe.state !== "guardhit") setState(foe, "guardhit", 8);
  // (a blow no guard can turn, a captain's taken from him, goes through a raised guard as it went through the hero's)
  const guarding = d.parryable && (((foe.state === "guard" || foe.state === "guardhit") && facingTo(foe, p)) || (shielded && !d.heavy));
  if (guarding) {
    foe.brain.blocksInRow++;
    // a heavy thrown again into the same guard is read like a mashed string: the second one is turned aside
    const againHeavy = d.heavy && foe.brain.heavyBlocked;
    foe.brain.heavyBlocked = d.heavy;
    if ((againHeavy || (foe.brain.blocksInRow >= 3 && !d.heavy)) && enemyType(foe.type).ai.readsMash) {
      // the duellist reads a mashed string and deflects it, then ripostes
      foe.brain.blocksInRow = 0; foe.brain.heavyBlocked = false;
      foe.brain.riposte = true;
      setState(p, "recoil", d.heavy ? MASH.heavyRecoil : 22);
      p.vx = -dir * 1.8;
      setState(foe, "guardhit", 6);
      freeze(p, PARRY.perfectHitstop);
      freeze(foe, PARRY.perfectHitstop);
      w.events.push({ t: "parry", x: at.x, y: at.y, dir: -dir, target: "foe" });
      return;
    }
    const broken = addPosture(foe, d.blockPosture, POSTURE.enemyMax);
    foe.vx = dir * d.knockback * 0.6;
    freeze(p, PARRY.blockHitstop);
    freeze(foe, PARRY.blockHitstop);
    if (broken) { stagger(w, foe); w.events.push({ t: "guardbreak", x: at.x, y: at.y, target: "foe" }); }
    else { setState(foe, "guardhit", 8); w.events.push({ t: "block", x: at.x, y: at.y, dir, heavy: d.heavy, target: "foe" }); }
    // a heavy rung off his guard: the first is fair play (the way through a shield), he holds his guard; a second
    // straight after is a mash, and that he answers at once, in the hero's recovery
    if (d.heavy && !broken && againHeavy) { foe.brain.answerHeavy = true; foe.brain.cooldown = 0; if (enemyType(foe.type).ai.readsMash) foe.brain.riposte = true; }
    return;
  }
  // "Отдача": the first blow after a shot, while the smoke hangs, throws the foe three times as far
  // («По ветру»: thrown the way the wind blows, he carries farther)
  const down = w.wind == null ? 0 : -Math.cos((w.wind * Math.PI) / 4), withWind = d.windward && Math.abs(down) > 0.3 && Math.sign(down) === dir ? WINDWARD : 1;
  // («Мокрый порох»: the blade after a misfire ×2; «Морская болезнь»: on a heeling deck ×1.5)
  const misfire = w.tick < p.misfireUntil ? CURSED.misfireBlow : 1, sick = carries(w, "seasickness") && Math.abs(w.heel.angle) > CURSED.heelFrom ? CURSED.heelBlow : 1;
  if (misfire > 1) p.misfireUntil = -1;
  const recoil = (d.recoil && w.tick < p.recoilUntil ? 3 : 1) * withWind;
  const reeling = foe.state === "stagger" || foe.state === "parried"; // («Клык мурены» bites a man who cannot ward it)
  const wasAir = !foe.onGround;
  hurtFoe(w, foe, Math.round(d.damage * misfire * sick), Math.round(d.posture * sick), dir * d.knockback * recoil, at, d.heavy, d.hitstop);
  freeze(p, d.hitstop);
  if (reeling && foe.bleedT <= 0 && carries(w, "moray-fang")) { openWound(w, foe); charmFired(w, "moray-fang"); }
  if (d.burn) setAlight(w, foe);
  if (d.bleed) openWound(w, foe);
  // («Зацеп гардой»: his weapon hooked out of his hand: he reels, and has nothing to strike with a while)
  if (d.disarm) { if (foe.state === "hurt") setState(foe, "parried", 30); foe.brain.cooldown = Math.max(foe.brain.cooldown, DIRK.disarm); w.events.push({ t: "shieldRip", x: foe.x, y: foe.y - 24 }); }
  if (d.stun && foe.state === "hurt") { setState(foe, "parried", 30); foe.brain.cooldown = Math.max(foe.brain.cooldown, 30); } // reeling a moment, guard down
  if (d.lift && foe.state !== "stagger") { foe.vy = -4.6; foe.onGround = false; } // up off the planks: he comes down where he was thrown
  // «Жонглёр»: a man caught in the air by a blow is thrown up again: lift him first in the row and the cuts after keep him there
  if (!d.lift && wasAir && foe.state === "hurt" && !foe.brain.tripped) { foe.vy = Math.min(foe.vy, SYNERGY.juggle); foe.onGround = false; }
  if (d.pull) foe.vx = -dir * 2.6; // the barb drags him in to the hero's blade
  if (d.refund && !p.loaded) { p.loaded = true; w.events.push({ t: "reloaded", x: p.x, y: p.y }); }
  if (d.drench) { foe.burnT = 0; w.events.push({ t: "splash", x: foe.x, y: foe.y - 20 }); }
  if (d.charge) chargeBurst(w, foe);
  if (d.pointBlank) w.events.push({ t: "shot", x: foe.x - dir * 6, y: p.y + PISTOL.muzzleY, dir, feet: p.y, by: "player" }); // the pistol fired into him at the point
  if (foe.brain.netT > 0) foe.brain.netT = Math.min(foe.brain.netT, 20); // a blow on a netted man cuts him half out
  // («Цепной»: the blow leaps on to the next man near the one struck, at part of its weight)
  if (d.chainHit) {
    const next = w.foes.filter((o) => o !== foe && o.state !== "dead" && !o.over && Math.abs(o.x - foe.x) < CHAIN_HIT.leap && Math.abs(o.y - foe.y) < 30).sort((a, b) => Math.abs(a.x - foe.x) - Math.abs(b.x - foe.x))[0];
    if (next) hurtFoe(w, next, Math.round(d.damage * CHAIN_HIT.share), Math.round(d.posture * CHAIN_HIT.share), (Math.sign(next.x - foe.x) || dir) * d.knockback, { x: next.x, y: next.y - 24 }, d.heavy, d.hitstop);
  }
  // the sweep takes his feet: down for a long count, the heavy reaction, open to the next slot of the chain
  if (d.trip && foe.state === "hurt" && !foe.brain.tripped) { setState(foe, "hurt", HURT.heavyHitstun + HURT.tripExtra); foe.brain.tripped = true; foe.vy = -1.4; foe.onGround = false; w.events.push({ t: "trip", x: foe.x, y: foe.y }); }
}

/** «Горящий клинок»: he catches fire (again, if he was burning: the count starts over). */
export function setAlight(w: World, f: Foe): void {
  if (f.state === "dead" || f.over) return;
  f.burnT = BURN.frames;
  w.events.push({ t: "burn", x: f.x, y: f.y - 24, caught: true });
}

/** A burning man: scorched every so often, weaker for it, never killed by it; water puts it out. */
export function stepBurn(w: World, f: Foe): void {
  if (f.burnT <= 0) return;
  if (f.state === "dead" || f.over || wetDepth(w, f) > f.h * 0.4) { f.burnT = 0; return; }
  f.burnT--;
  if (f.burnT % BURN.every !== 0) return;
  f.hp = Math.max(1, f.hp - BURN.damage);
  f.flash = HURT.flashFrames;
  if (addPosture(f, BURN.posture, POSTURE.enemyMax) && f.state !== "stagger") stagger(w, f);
  w.events.push({ t: "burn", x: f.x, y: f.y - 24, caught: false });
}

/** «Пороховой заряд»: a small burst on the man struck: him and those by him, and the powder near (never the hero:
 * his own charge, thrown off the blade's far side). */
function chargeBurst(w: World, foe: Foe): void {
  const x = foe.x, y = foe.y - 20;
  w.events.push({ t: "explosion", x, y });
  for (const f of w.foes) if (f.state !== "dead" && !f.over && Math.hypot(f.x - x, f.y - 20 - y) < CHARGE.radius) hurtFoe(w, f, CHARGE.damage, CHARGE.posture, (Math.sign(f.x - x) || 1) * BARREL.push * 0.6, { x: f.x, y: f.y - 24 }, true, 6);
  for (const b of w.barrels) if (b.alive && Math.abs(b.x - x) < CHARGE.radius && Math.abs(b.y - foe.y) < 24) ignite(b, BARREL.chainFuse);
}

/** A bleeding wound («Клык мурены», «Ржавчина»): the count starts over if he was bleeding already. */
export function openWound(w: World, f: Foe): void {
  if (f.state === "dead" || f.over) return;
  f.bleedT = BLEED.frames;
  w.events.push({ t: "bleed", x: f.x, y: f.y - 24, opened: true });
}

/** A bleeding man: weaker every half second, never killed by it (the finish is the hero's). */
export function stepBleed(w: World, f: Foe): void {
  if (f.bleedT <= 0) return;
  if (f.state === "dead" || f.over) { f.bleedT = 0; return; }
  if (--f.bleedT % BLEED.every !== 0) return;
  f.hp = Math.max(1, f.hp - BLEED.damage);
  if (addPosture(f, BLEED.posture, POSTURE.enemyMax) && f.state !== "stagger") stagger(w, f);
  w.events.push({ t: "bleed", x: f.x, y: f.y - 20, opened: false });
}

const BREAKOUT_WINDOW = 60; // frames: two blows inside this press a foe with a breakout into it

export function hurtFoe(w: World, foe: Foe, damage: number, posture: number, push: number, at: { x: number; y: number }, heavy: boolean, stop: number): void {
  // a captain getting up after a mark taken, or one still waiting aloof for his phase: the blow rings off his guard,
  // no harm done (his ship's lessons come first; he is not to be taken before them)
  if (foe.brain.guardT > 0 || (foe.brain.passive && (enemyType(foe.type).marks ?? 1) > 1)) { freeze(foe, 3); w.events.push({ t: "block", x: at.x, y: at.y, dir: Math.sign(push) || 1, heavy, target: "foe" }); return; }
  foe.hp = Math.max(0, foe.hp - damage);
  foe.flash = HURT.flashFrames;
  foe.vx = foe.brain.rope ? 0 : push; // (a bell's ringer keeps his fists on the rope)
  freeze(foe, stop);
  foe.brain.blocksInRow = 0; foe.brain.heavyBlocked = false;
  foe.brain.taken++;
  // a heavy, or a second blow within a second: one with a breakout (the witch) answers with it as he recovers
  if (heavy || w.tick - foe.brain.lastHitT < BREAKOUT_WINDOW) foe.brain.breakNow = true;
  foe.brain.lastHitT = w.tick;
  w.events.push({ t: "hit", x: at.x, y: at.y, dir: Math.sign(push) || 1, heavy, target: "foe", damage });
  const broken = addPosture(foe, posture, POSTURE.enemyMax);
  if (foe.state === "stagger") return; // already open: hits land but the window does not close
  if (foe.state === "hurt" && foe.brain.tripped) { if (broken) stagger(w, foe); return; } // down on the planks: blows land on him, he stays down for the count
  if (broken || foe.hp <= 0) return stagger(w, foe);
  if (foe.state === "attack" && foe.brain.vault && !heavy) return; // nothing light stops a vault strike
  // nothing interrupts a heavy windup past its midpoint, not even the hero's heavy: hyper armour makes heavies a
  // real threat, and a heavy thrown into one trades badly
  if (foe.state === "attack") {
    const d = enemyType(foe.type).attacks[foe.attack];
    // a breakout: nothing stops its windup, and the blow rings off it like steel (seen and heard, not just felt)
    if ((d?.armour || foe.brain.armourT > 0) && foe.stateT < d!.startup) { w.events.push({ t: "block", x: at.x, y: at.y, dir: Math.sign(push) || 1, heavy, target: "foe" }); return; }
    if (d && d.heavy && foe.stateT > d.startup / 2 && foe.stateT < d.startup) return; // armour covers the late windup only
  }
  setState(foe, "hurt", heavy ? HURT.heavyHitstun : HURT.enemyHitstun);
}

/** An elite's signature blow, perfect-parried (or, if it cannot be parried, come through whole): he is read. */
export function readSignature(w: World, foe: Foe): void {
  // (a captain with two: the one read last is the one his finisher gives; «Чёрная метка»: any blow of an elite's,
  // perfectly parried, reads his signature)
  const t = trophyFor(foe.type, foe.attack) ?? (carries(w, "black-spot") ? trophyOf(foe.type) : undefined);
  if (!foe.elite || !t || foe.brain.readT === t) return;
  foe.brain.read = true; foe.brain.readT = t;
  w.events.push({ t: "read", x: foe.x, y: foe.y - foe.h, trophy: t });
}

/** A perfect parry or a finisher charges the trophy techniques again (each has one use per charge). */
export function rechargeTrophies(w: World): void {
  const spent = w.build.trophies.some((_, i) => w.build.charged[i] === false);
  w.build.charged = w.build.trophies.map(() => true);
  if (spent) w.events.push({ t: "recharge", x: w.player.x, y: w.player.y - 44 });
}

function finish(w: World, p: Player, foe: Foe, at: { x: number; y: number }, dir: number): void {
  rechargeTrophies(w);
  // a captain with a mark left: the deathblow takes the mark, not his life; he is thrown back, gets his guard and his
  // breath back, and comes again with the blows worth taking
  if (foe.brain.marks > 1) {
    foe.brain.marks--;
    // down on the planks, his health all back (the bar fills again as it is watched), up again untouchable; his next
    // blows come through anything thrown at them
    foe.hp = enemyType(foe.type).hp; foe.posture = 0;
    setState(foe, "hurt", MARK.down); foe.brain.tripped = true; foe.vx = dir * 3.2; foe.flash = HURT.flashFrames * 2;
    foe.brain.guardT = MARK.down + MARK.getUp; foe.brain.armourT = MARK.down + MARK.armour; foe.brain.cooldown = 0;
    foe.brain.script = [...(enemyType(foe.type).again ?? [])];
    freeze(p, PLAYER_ATTACKS.finisher.hitstop); freeze(foe, PLAYER_ATTACKS.finisher.hitstop);
    w.events.push({ t: "finisher", x: at.x, y: at.y, dir });
    w.events.push({ t: "mark", x: foe.x, y: foe.y - foe.h, left: foe.brain.marks });
    return;
  }
  // finishing a read elite takes his signature: into the free slot (up, then down); with both full it is held as an
  // offer, and the hero chooses the slot it replaces by throwing it (heavy+up or heavy+down)
  const t = foe.brain.readT as TrophyId | null;
  if (foe.brain.read && t && !w.build.trophies.includes(t)) {
    if (w.build.trophies.length < TROPHY_SLOTS) { w.build.trophies.push(t); w.build.charged[w.build.trophies.length - 1] = true; }
    else w.build.offer = t;
    w.events.push({ t: "trophy", x: foe.x, y: foe.y - foe.h, trophy: t });
  }
  foe.hp = 0;
  foe.flash = HURT.flashFrames * 2;
  setState(foe, "dead");
  foe.vx = dir * ((enemyType(foe.type).marks ?? 1) > 1 ? 4.6 : 2.8); // the body is thrown clear of the hero so its fall stays visible (a captain's, further: his is the fall the fight was for)
  freeze(p, PLAYER_ATTACKS.finisher.hitstop);
  freeze(foe, PLAYER_ATTACKS.finisher.hitstop);
  w.slowmoDelay = PLAYER_ATTACKS.finisher.hitstop + 1; // the whole freeze first, then the slow-motion fall
  w.events.push({ t: "finisher", x: at.x, y: at.y, dir });
  w.events.push({ t: "death", x: foe.x, y: foe.y, kind: "foe" });
}

/** Can the player start a finisher on this foe right now? */
export function canFinish(p: Player, foe: Foe): boolean {
  return foe.state === "stagger" && Math.abs(foe.x - p.x) <= FINISH.range && Math.abs(foe.y - p.y) < FINISH.reachY;
}

/** Bullets fly in 4 sub-steps per frame. The hero's hit foes; foes' bullets hit the hero (no parry: dodge, hook or
 * interrupt the aim). Both set off powder barrels. */
export function stepBullets(w: World): void {
  const p = w.player;
  for (const b of w.bullets) {
    const steps = 4, dx = b.vx / steps, mine = b.owner === p.id;
    if (b.kind === "grenade" && b.fuse !== undefined && b.vy === 0) {
      // lying on the deck with the fuse burning
      if (--b.fuse <= 0) { if (b.dud) w.events.push({ t: "fizzle", x: b.x, y: b.y }); else explodeAt(w, b.x, b.y - 4); b.life = 0; }
      continue;
    }
    for (let s = 0; s < steps && b.life > 0; s++) {
      b.x += dx;
      if (b.slope) b.y += Math.abs(dx) * b.slope;
      // the hero's ball or a gun's shot crossing a halyard parts it; a foe's musket or hex does not, so a yard never
      // comes down by a stray nobody meant
      if (mine || b.kind === "roundshot" || b.kind === "chainshot") for (const yd of w.yards) if (yd.state === "up" && halyardDist(yd, b.x, b.y) <= 2.5) cutYard(w, yd, undefined, b.kind === "roundshot" || b.kind === "chainshot" ? "gun" : "ball");
      if (b.climbTo !== undefined && b.y !== b.climbTo) b.y += Math.max(-0.75, Math.min(0.75, b.climbTo - b.y));
      if (b.g !== undefined) {
        b.vy = (b.vy ?? 0) + b.g / steps;
        b.y += (b.vy ?? 0) / steps;
        const gy = groundBelow(w.level, b.x, b.y - 4);
        if ((b.vy ?? 0) > 0 && b.y >= gy - 2) {
          b.y = gy - 2;
          if (b.kind === "grenade") { b.vy = 0; b.vx = 0; b.life = 999; break; }
          // a lob passes over heads and hurts only where it lands: the zone its shadow marked
          if (b.kind === "kettle" && p.state !== "dead" && p.invuln === 0 && Math.abs(p.x - b.x) <= THROWN.splash && Math.abs(p.y - gy) < 6)
            hurtPlayer(w, p, 1, Math.sign(p.x - b.x || 1) * 2, { x: b.x, y: gy - 8 }, false);
          w.events.push({ t: "splash", x: b.x, y: gy });
          if (b.kind === "kettle") w.hazards.push({ x: b.x, y: gy, half: THROWN.puddleHalf, life: THROWN.puddle, bite: THROWN.puddleBite });
          b.life = 0;
          break;
        }
      }
      const dir = Math.sign(b.vx);
      // a wave rolls only along the planks it was struck on: where they end, it ends
      // a wave runs along its planks and dies where they end (a hatch) or where a wall or a step stands in its way
      if (b.kind === "wave" && (b.x < w.level.left || b.x > w.level.right || Math.abs(groundBelow(w.level, b.x, b.y + 3) - (b.y + 4)) > 1 || w.level.solids.some((s) => b.x > s.x0 && b.x < s.x1 && s.y0 < b.y + 3 && s.y1 > b.y - 6))) { b.life = 0; break; }
      if (b.kind === "wave" && mine) {
        // the hero's own toll: it rings under the feet of every foe on the deck it passes
        const foe = w.foes.find((o) => o.state !== "dead" && o.onGround && Math.abs(b.x - o.x) <= o.w / 2 + 2 && Math.abs(o.y - b.y - 4) < 6 && !b.hitIds?.includes(o.id) && w.tick >= o.brain.tollImmune);
        if (foe) { (b.hitIds ??= []).push(foe.id); foe.brain.tollImmune = w.tick + TROPHY_TOLL_IMMUNE; hurtFoe(w, foe, PLAYER_ATTACKS.t_toll.damage, PLAYER_ATTACKS.t_toll.posture, dir * 1.5, { x: foe.x, y: foe.y - 8 }, true, 5); if (foe.state === "hurt") foe.stateLen += 18; }
        continue;
      }
      if (b.kind === "wave") {
        // a ringing wave along the planks: only feet on the deck feel it
        if (p.state !== "dead" && p.invuln === 0 && p.onGround && Math.abs(b.x - p.x) <= p.w / 2 + 2 && Math.abs(p.y - (b.y + 4)) < 6) { // on the deck the wave rolls along
          hurtPlayer(w, p, 1, dir * 1.5, { x: p.x, y: p.y - 8 }, false);
          if (p.state === "hurt") p.stateLen += 18; // the toll rings in the head: a longer stun
          b.life = 0;
          break;
        }
        continue;
      }
      if (b.kind === "chainshot") for (const c of w.cargo) if (c.state === "hanging" && Math.abs(c.x - b.x) < 6) cutRope(w, c);
      const barrel = w.barrels.find((r) => r.alive && Math.abs(b.x - r.x) <= BARREL.w / 2 && b.y >= r.y - BARREL.h && b.y <= r.y);
      // a kettle of boiling water bursts on a barrel and soaks its powder: it never lights it
      if (barrel && b.kind === "kettle") { barrel.wet = true; barrel.fuse = 0; w.events.push({ t: "splash", x: b.x, y: b.y }); b.life = 0; break; }
      if (barrel) {
        // «Пороховой рог»: the hero's ball into a barrel: it bursts twice, now and a frame after (twice the reach of a blast)
        if (mine && (b.kind ?? "ball") === "ball" && carries(w, "powder-horn")) { explodeAt(w, barrel.x, barrel.y - 9); charmFired(w, "powder-horn"); }
        ignite(barrel, 1);
        w.events.push({ t: "bulletHit", x: b.x, y: b.y, dir, target: "none" });
        b.life = 0;
        break;
      }
      if (mine && b.kind === "grenade") {
        const hitFoe = w.foes.find((foe) => foe.state !== "dead" && Math.abs(b.x - foe.x) <= foe.w / 2 + 2 && b.y >= foe.y - foe.h && b.y <= foe.y);
        // (wet powder does not go off for being thrown at a man: it fizzles where it strikes him)
        if (hitFoe) { if (b.dud) w.events.push({ t: "fizzle", x: b.x, y: b.y }); else explodeAt(w, b.x, b.y); b.life = 0; break; }
      } else if (mine) {
        for (const foe of w.foes) {
          if (foe.state === "dead" || foe.state === "dodge") continue;
          if (Math.abs(b.x - foe.x) <= foe.w / 2 && b.y >= foe.y - foe.h && b.y <= foe.y) {
            if (foe.brain.shield && Math.sign(b.x - foe.x) === foe.facing && foe.state !== "stagger") {
              // the ball rings off the iron
              w.events.push({ t: "block", x: b.x, y: b.y, dir, heavy: true, target: "foe" });
              b.life = 0;
              break;
            }
            if (b.kind === "chainshot" && mine) { if ((b.hitIds ??= []).includes(foe.id)) continue; b.hitIds.push(foe.id); hurtFoe(w, foe, TROPHY_G6.chainDamage, TROPHY_G6.chainPosture, dir * 2.4, { x: b.x, y: b.y }, true, 6); w.events.push({ t: "bulletHit", x: b.x, y: b.y, dir, target: "foe" }); continue; } // («Книппель»: it tears on through)
            if (b.kind === "dirk") { hurtFoe(w, foe, DIRK.damage, DIRK.posture, dir * 1.2, { x: b.x, y: b.y }, false, 3); w.events.push({ t: "bulletHit", x: b.x, y: b.y, dir, target: "foe" }); b.life = 0; break; }
            const big = b.kind === "roundshot";
            // («Подзорная труба»: a ball that has flown a long way, aimed through the glass, finds the head)
            const crit = !big && b.x0 !== undefined && Math.abs(b.x - b.x0) >= SPYGLASS.critFrom && carries(w, "spyglass") ? SPYGLASS.crit : 1;
            if (crit > 1) charmFired(w, "spyglass");
            hurtFoe(w, foe, (big ? GUN.damage : PISTOL.damage) * crit, (big ? GUN.posture : PISTOL.posture) * crit, dir * (big ? GUN.knockback : PISTOL.knockback), { x: b.x, y: b.y }, true, PISTOL.hitstop + (crit > 1 ? 3 : 0));
            w.events.push({ t: "bulletHit", x: b.x, y: b.y, dir, target: "foe" });
            b.life = 0;
            break;
          }
        }
      } else if (b.kind === "bolt" && p.state !== "dead" && p.invuln === 0 && Math.abs(b.x - p.x) <= p.w / 2 && b.y >= p.y - p.h && b.y <= p.y) {
        // a hex bolt meets the hero: a perfect parry sends it back at its caster, a guard soaks it, else it hurts
        const guarding = (p.state === "parry" || p.state === "block" || p.state === "blockhit") && Math.sign(b.x - p.x) === p.facing;
        if (guarding && w.tick - p.lastParryPress < p.parryWindow) {
          b.owner = p.id; b.vx = -b.vx * 1.8; b.kind = "ball"; p.parryWindow = PARRY.perfectWindow;
          w.events.push({ t: "reflect", x: b.x, y: b.y }, { t: "parry", x: b.x, y: b.y, dir: Math.sign(b.vx), target: "player" });
          p.freeze = Math.max(p.freeze, PARRY.perfectHitstop - 3);
          continue;
        }
        if (guarding) { addPosture(p, 24, POSTURE.playerMax); setState(p, "blockhit", 10); w.events.push({ t: "block", x: b.x, y: b.y, dir: Math.sign(b.vx), heavy: false, target: "player" }); }
        else hurtPlayer(w, p, 1, Math.sign(b.vx) * 2.2, { x: b.x, y: b.y }, false);
        b.life = 0;
        break;
      } else if (b.g === undefined && b.kind !== "grenade" && b.kind !== "bolt" && p.state !== "dead" && p.invuln === 0 && Math.abs(b.x - p.x) <= p.w / 2 && b.y >= p.y - p.h && b.y <= p.y) {
        const big = b.kind === "roundshot" || b.kind === "chainshot";
        // «Ржавая мера»: a musket ball met with a perfect parry, facing it, goes back the way it came (a gun's shot does not)
        const turned = !big && b.kind !== "kettle" && w.mods.some((m) => m.id === "rusty-measure") && (p.state === "parry" || p.state === "block") && Math.sign(b.x - p.x || -b.vx) === p.facing && w.tick - p.lastParryPress < p.parryWindow;
        if (turned) {
          b.owner = p.id; b.vx = -b.vx * 1.2; b.x = p.x + p.facing * (p.w / 2 + 2); b.x0 = b.x; p.parryWindow = PARRY.perfectWindow;
          w.events.push({ t: "reflect", x: b.x, y: b.y }, { t: "parry", x: b.x, y: b.y, dir: Math.sign(b.vx), target: "player" }, { t: "talisman", id: "rusty-measure", x: p.x, y: p.y - 44 });
          p.freeze = Math.max(p.freeze, PARRY.perfectHitstop - 3);
          continue;
        }
        hurtPlayer(w, p, big ? 2 : 1, (dir || 1) * (big ? 4.4 : PISTOL.knockback), { x: b.x, y: b.y }, true);
        w.events.push(b.kind === "kettle" ? { t: "splash", x: b.x, y: b.y } : { t: "bulletHit", x: b.x, y: b.y, dir, target: "player" });
        b.life = 0;
      }
      if (b.life > 0 && b.g === undefined && (b.x < w.level.left - 4 || b.x > w.level.right + 4)) { w.events.push({ t: "bulletHit", x: b.x, y: b.y, dir, target: "none" }); b.life = 0; }
    }
    b.life--;
  }
  w.bullets = w.bullets.filter((b) => b.life > 0);
}
