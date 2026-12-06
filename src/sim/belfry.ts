// The Skerries flagship (GDD: a ship-level boss in three phases), a monastery cog. 1, the great bell: it hangs under
// her main yard and two monks at its rope toll it on a beat; it swings back on its headstock first (the tell), then
// a ringing wave runs both ways along the planks under it (jump it). 2, the drowned: with both ringers down the rope
// runs free, the bell comes down on the deck, and its last toll calls the drowned up over her rails, one or two at a
// time and always at the hero's back. 3, the abbot: once the last of them is gone (or he is wounded) he takes up his
// staff. He has two blows worth taking. All deterministic: nothing here draws on any PRNG.
import { BELFRY } from "../data/combat.ts";
import { DECK_Y } from "./shipgen.ts";
import { groundBelow, standsAt, setState } from "./body.ts";
import { createFoe } from "./foe.ts";
import { enemyType } from "../data/enemies.ts";
import type { World, Foe } from "./types.ts";

/** Hang the bell under the main yard, the ringers either side of the mast on the deck, the abbot aft and aloof. */
export function rigBelfry(w: World): void {
  const L = w.level, abbot = w.foes.find((f) => f.type === "abbot")!, ringers = w.foes.filter((f) => f.type === "monk-bell").slice(0, 2);
  const yard = [...w.yards].sort((a, b) => b.y - a.y)[0], x = yard ? yard.mastX : Math.round((L.left + L.right) / 2);
  const deck = groundBelow(L, x, (yard?.y ?? 100) + 4), y = (yard?.y ?? deck - 84) + BELFRY.hang;
  // their places at the rope: either side of the mast, on planks a body's width clear of any hatch (knocked about,
  // a ringer must never go down one)
  // (and a blow's reach clear of one where the deck allows it: a hero coming up out of the hold is not struck back
  // down it the moment his head is through)
  const clear = (px: number, r: number) => [...Array(Math.floor((2 * r) / 7) + 1).keys()].map((k) => -r + k * 7).every((d) => standsAt(L, px + d, deck, 15, 40));
  const place = (dir: number) => [42, 14].map((r) => [24, 30, 36, 42, 48, 56, 64, 72].map((k) => x + dir * k).find((px) => clear(px, r))).find((px) => px !== undefined);
  const left = place(-1), right = place(1);
  const posts = left !== undefined && right !== undefined ? [left, right] : left !== undefined ? [left, left - 28] : right !== undefined ? [right, right + 28] : [x, x];
  ringers.forEach((f, i) => { f.x = posts[i]!; f.y = deck; f.onGround = true; f.brain.holdX = f.x; f.brain.rope = true; f.facing = i ? -1 : 1; f.hp = Math.round(f.hp * BELFRY.ringerHp); });
  // the abbot on the uppermost planks aft, where a body stands clear of any cabin
  const top = (px: number) => groundBelow(L, px, -60);
  abbot.x = [...Array(40).keys()].map((k) => L.right - 14 - k * 4).find((px) => standsAt(L, px, top(px), abbot.w, abbot.h)) ?? L.right - 30;
  abbot.y = top(abbot.x); abbot.onGround = true; abbot.facing = -1; abbot.brain.passive = true; abbot.brain.holdX = abbot.x; abbot.brain.rope = true; // (held at his place aloof)
  w.belfry = { phase: 1, x, y, deck, ringers: ringers.map((f) => f.id), posts, nextToll: w.tick + BELFRY.first, swingAt: -1, lastToll: -1e9, fallAt: -1, drowned: BELFRY.drowned, riseAt: 0, risen: [], abbot: abbot.id };
}

/** A stroke of the great bell: a wave both ways along the planks under it, and along every deck below those (the
 * whole hull rings: a hold is no refuge from it); each dies where its planks end or a wall stands. */
function toll(w: World, x: number, deck: number, life: number, from: number): void {
  for (let y = deck, n = 0; n < 4 && y < w.level.floorY + 40; n++) {
    for (const dir of [-1, 1]) w.bullets.push({ x: x + dir * 12, y: y - 4, vx: dir * BELFRY.waveSpeed, life, owner: -1, kind: "wave", great: true });
    const below = groundBelow(w.level, x, y + 2);
    if (below <= y + 2 || below > w.level.floorY + 40) break;
    y = below;
  }
  w.events.push({ t: "greatToll", x, y: from });
}

/** A bell's ringer has both fists on the rope: whatever strikes or shoves him, he is never more than a step from his
 * place (run last in the step, after bodies are parted, so nothing moves him off it after). */
export function holdRope(w: World): void {
  for (const f of w.foes) {
    if (!f.brain.rope || f.brain.holdX < 0 || f.state === "dead") continue;
    // (a captain waiting aloof for his phase is held exactly at his place: never slid or shoved off his deck's edge)
    if (f.brain.passive) { f.x = f.brain.holdX; f.vx = 0; continue; }
    f.x = Math.max(f.brain.holdX - BELFRY.ropeReach, Math.min(f.brain.holdX + BELFRY.ropeReach, f.x));
  }
}

export function stepBelfry(w: World): void {
  const b = w.belfry;
  if (!b) return;
  const p = w.player, alive = (id: number) => { const f = w.foes.find((o) => o.id === id); return f && f.state !== "dead" ? f : undefined; };
  if (b.phase === 1) {
    // a ringer works the rope while he stands at it, on his feet and not reeling
    const working = b.ringers.some((id, i) => { const f = alive(id); return f && Math.abs(f.x - b.posts[i]!) < 10 && Math.abs(f.y - b.deck) < 4 && f.state !== "hurt" && f.state !== "stagger" && f.state !== "attack"; });
    if (w.phase === "fight" && p.state !== "dead") {
      if (b.swingAt < 0 && working && w.tick >= b.nextToll - BELFRY.tell) { b.swingAt = w.tick; w.events.push({ t: "bellSwing", x: b.x, y: b.y }); }
      // once drawn back it strikes whether or not a hand is still on the rope (the swing is already in it)
      if (b.swingAt >= 0 && w.tick >= b.swingAt + BELFRY.tell) { toll(w, b.x, b.deck, BELFRY.waveLife, b.y); b.lastToll = w.tick; b.swingAt = -1; b.nextToll = w.tick + BELFRY.every; }
      else if (b.swingAt < 0 && !working && w.tick >= b.nextToll - BELFRY.tell) b.nextToll = w.tick + BELFRY.tell; // nobody at the rope: it waits for a hand
    }
    // both ringers down: the rope runs free and the bell comes down
    if (b.ringers.every((id) => !alive(id))) { b.phase = 2; b.fallAt = w.tick; b.swingAt = -1; w.events.push({ t: "bellSwing", x: b.x, y: b.y }); }
  }
  if (b.phase === 2) {
    if (b.riseAt === 0 && w.tick >= b.fallAt + BELFRY.fall) { // (at or after: a finisher's slow fall may step past the very tick)
      // down on the planks: its last toll runs the whole deck, and the dead hear it
      w.events.push({ t: "bellCrash", x: b.x, y: b.deck });
      toll(w, b.x, b.deck, BELFRY.waveLife * 2, b.deck - 10); b.lastToll = w.tick;
      for (const f of w.foes) if (f.state !== "dead" && f.onGround && Math.abs(f.x - b.x) < 14 && Math.abs(f.y - b.deck) < 4) f.vx = (Math.sign(f.x - b.x) || 1) * 3; // (out from under it)
      b.riseAt = w.tick + BELFRY.riseFirst;
    }
    const up = b.risen.filter((id) => alive(id)).length;
    // the first alone at his back; the next two together, one at his back and one before him
    if (b.drowned > 0 && b.riseAt > 0 && w.tick >= b.riseAt && up === 0 && p.state !== "dead") {
      const sides = b.drowned === BELFRY.drowned ? [-1] : b.drowned >= 2 ? [-1, 1] : [-1];
      for (const side of sides) { const f = rise(w, side); if (f) { b.risen.push(f.id); b.drowned--; } }
      b.riseAt = w.tick + BELFRY.riseEvery;
    }
    if (b.drowned === 0 && b.risen.every((id) => !alive(id))) b.phase = 3;
  }
  // the abbot takes up his staff once his dead are laid to rest and his crew are all down (until then every blow rings
  // off his guard: he cannot be wounded early)
  const abbot = alive(b.abbot);
  if (abbot && abbot.brain.passive) {
    const alone = w.foes.every((f) => f === abbot || f.state === "dead");
    if (b.phase === 3 && alone) {
      abbot.brain.passive = false; abbot.brain.rope = false; abbot.brain.holdX = -1; abbot.brain.cooldown = Math.max(abbot.brain.cooldown, 40);
      abbot.brain.script = [...(enemyType(abbot.type).shows ?? [])]; // he shows his hand: the two blows worth taking, first
      w.events.push({ t: "greatToll", x: abbot.x, y: abbot.y });
    }
  }
}

/** A drowned man come for the hero from her side: at the hero's back (side -1) or before him (1). On her decks he
 * climbs up the outside of her hull at that end, onto her uppermost planks there (open to a cut while he climbs); to
 * a hero below decks he drops down the nearest hatch on that side, onto the hero's own footing. */
function rise(w: World, side: number): Foe | undefined {
  const p = w.player, L = w.level, T = enemyType("fog-shade"), dir = side * p.facing;
  const under = p.onGround ? p.y : groundBelow(L, p.x, p.y - 1);
  if (under > DECK_Y + 0.5) {
    // below: down the hatch on that side, nearest first (else the other side)
    const hatches = (L.ship?.hatches ?? []).map((h) => (h.x0 + h.x1) / 2).filter((hx) => Math.abs(groundBelow(L, hx, DECK_Y + 1) - under) < 0.5 || groundBelow(L, hx, DECK_Y + 1) > DECK_Y);
    const pick = hatches.filter((hx) => Math.sign(hx - p.x) === dir).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0] ?? hatches.sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0];
    if (pick !== undefined) {
      const f = createFoe("fog-shade", w.nextId++, pick, DECK_Y - 2);
      f.onGround = false; f.vy = 0.5; f.facing = p.x >= pick ? 1 : -1; f.brain.cooldown = 50;
      w.foes.push(f);
      w.events.push({ t: "appear", x: pick, y: DECK_Y - 20 });
      return f;
    }
  }
  // on deck: over her side at that end, onto her uppermost planks there (a body in from the very end: up her side in
  // full view, not half off the screen)
  const end = (d: number) => [...Array(12).keys()].map((k) => (d < 0 ? L.left + 26 + k * 6 : L.right - 26 - k * 6)).map((x) => ({ x, y: groundBelow(L, x, -60) })).find((q) => standsAt(L, q.x, q.y, T.w, T.h));
  const at = end(dir) ?? end(-dir);
  if (!at) return undefined;
  const f = createFoe("fog-shade", w.nextId++, at.x, at.y);
  f.facing = p.x >= at.x ? 1 : -1; f.brain.cooldown = 30;
  setState(f, "rise", BELFRY.climb); // up her side: open to a cut, harmless, until he stands on her planks
  w.foes.push(f);
  w.events.push({ t: "seaSplash", x: dir < 0 ? L.left + 6 : L.right - 6, y: at.y, kind: "foe" }); // (at her rail, on camera: the sea coming over it with him)
  return f;
}
