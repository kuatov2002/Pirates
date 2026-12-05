import { A } from "./actions.ts";
import { makeRng } from "./rng.ts";
import { ARENA } from "../data/arena.ts";
import { FEEL } from "../data/feel.ts";
import { DEATH, FINISH } from "../data/combat.ts";
import { createPlayer, stepPlayer } from "./player.ts";
import { createFoe, stepFoe } from "./foe.ts";
import { stepBullets } from "./combat.ts";
import { createBarrels, stepBarrels, createCargo, stepCargo } from "./props.ts";
import type { World } from "./types.ts";

export type { World, SimEvent, Player, Foe, Fighter } from "./types.ts";

const WIN_PAUSE = 100; // frames between a finished duellist and the next one stepping onto the deck

export function createWorld(seed: number, foeType = "duelist"): World {
  return {
    duelType: foeType,
    seed, tick: 0, rng: makeRng(seed), prevHeld: 0,
    player: createPlayer(ARENA.playerStart, ARENA.floorY),
    foes: [createFoe(foeType, 2, ARENA.foeStart, ARENA.floorY)],
    bullets: [], barrels: createBarrels(), cargo: createCargo(), events: [], phase: "fight", phaseT: 0, slowmo: 0, slowmoDelay: 0, slowAcc: 0, nextId: 3, duels: 0,
  };
}

/** Reset the duel in place: same PRNG stream continues, so a session replays exactly from its input log. */
function restart(w: World): void {
  w.player = createPlayer(ARENA.playerStart, ARENA.floorY);
  w.foes = [createFoe(w.duelType, w.nextId++, ARENA.foeStart, ARENA.floorY)];
  w.bullets = [];
  w.barrels = createBarrels();
  w.cargo = createCargo();
  w.phase = "fight";
  w.phaseT = 0;
  w.slowmo = 0;
  w.events.push({ t: "restart" });
}

/** Keep two grounded bodies from walking through each other. */
function separate(w: World): void {
  const p = w.player;
  for (const f of w.foes) {
    if (f.state === "dead" || p.state === "dead" || p.state === "zip") continue;
    if (Math.abs(p.y - f.y) > 16) continue;
    const min = (p.w + f.w) / 2 + 10, dx = f.x - p.x;
    if (Math.abs(dx) >= min) continue;
    const push = (min - Math.abs(dx)) / 2, s = dx === 0 ? f.facing * -1 : Math.sign(dx);
    p.x -= s * push;
    f.x += s * push;
  }
}

export function step(w: World, held: number): void {
  const pressed = held & ~w.prevHeld;
  w.prevHeld = held;
  w.events.length = 0;
  w.tick++;
  w.phaseT++;

  if (w.phase === "dead" && w.phaseT > DEATH.restartDelay && pressed & (A.jump | A.light | A.parry)) { restart(w); return; }
  if (w.phase === "won" && w.phaseT > WIN_PAUSE) {
    w.foes = [createFoe(w.duelType, w.nextId++, w.player.x < 240 ? ARENA.right - 40 : ARENA.left + 40, ARENA.floorY)];
    w.phase = "fight";
    w.phaseT = 0;
  }

  if (w.slowmoDelay > 0 && --w.slowmoDelay === 0) w.slowmo = FINISH.slowmoFrames;
  // slow motion: actors advance on a fraction of steps; input is still sampled every step
  let advance = true;
  if (w.slowmo > 0) {
    w.slowmo--;
    w.slowAcc += FINISH.slowmoRate;
    advance = w.slowAcc >= 1;
    if (advance) w.slowAcc -= 1;
  } else if (w.phase === "dead" && w.phaseT < DEATH.slowFrames) {
    w.slowAcc += 0.5;
    advance = w.slowAcc >= 1;
    if (advance) w.slowAcc -= 1;
  }
  if (!advance) {
    // keep the press in the player's buffer so it fires when time resumes
    stepPlayerInputOnly(w, held, pressed);
    return;
  }
  const frozen = [w.player, ...w.foes].filter((f) => f.freeze > 0);
  stepPlayer(w, w.player, held, pressed);
  for (const f of w.foes) stepFoe(w, f);
  stepBullets(w);
  stepBarrels(w);
  stepCargo(w);
  // hitstop counts down after everyone has stepped, so attacker and target freeze for exactly the same frames
  for (const f of frozen) if (f.freeze > 0) f.freeze--;
  separate(w);
  if (w.phase === "fight" && w.foes.length > 0 && w.foes.every((f) => f.state === "dead")) {
    w.phase = "won";
    w.phaseT = 0;
    w.duels++;
  }
}

function stepPlayerInputOnly(w: World, held: number, pressed: number): void {
  const p = w.player;
  const bits = [A.parry, A.light, A.heavy, A.shoot, A.hook];
  for (const b of bits) if (pressed & b) { p.bufferAction = b; p.bufferLeft = FEEL.actionBufferFrames; break; }
  if (pressed & A.jump) p.jumpBuffer = FEEL.jumpBufferFrames;
  if (!(held & A.jump)) p.jumpHeld = false;
}
