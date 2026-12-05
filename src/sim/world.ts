import { A } from "./actions.ts";
import { makeRng, type Rng } from "./rng.ts";
import { FEEL, ARENA } from "../data/feel.ts";

export interface Body {
  x: number; // feet centre, px
  y: number; // feet, px (y down)
  vx: number;
  vy: number;
  w: number;
  h: number;
  onGround: boolean;
  facing: 1 | -1;
}

export interface Player extends Body {
  coyote: number; // frames left in which a jump still counts as grounded
  jumpBuffer: number; // frames left in which a pressed jump will fire on landing
  jumpHeld: boolean;
}

export type SimEvent =
  | { t: "jump"; x: number; y: number }
  | { t: "land"; x: number; y: number; speed: number };

export interface World {
  seed: number;
  tick: number;
  rng: Rng;
  prevHeld: number;
  player: Player;
  events: SimEvent[]; // produced this step; consumed by render/audio
}

export function createWorld(seed: number): World {
  return {
    seed,
    tick: 0,
    rng: makeRng(seed),
    prevHeld: 0,
    player: {
      x: 140, y: ARENA.floorY, vx: 0, vy: 0, w: 12, h: 38,
      onGround: true, facing: 1, coyote: 0, jumpBuffer: 0, jumpHeld: false,
    },
    events: [],
  };
}

const approach = (v: number, target: number, step: number) =>
  v < target ? Math.min(v + step, target) : Math.max(v - step, target);

export function step(w: World, held: number): void {
  const pressed = held & ~w.prevHeld;
  w.prevHeld = held;
  w.events.length = 0;
  w.tick++;
  stepPlayer(w, held, pressed);
}

function stepPlayer(w: World, held: number, pressed: number): void {
  const p = w.player;
  const dir = (held & A.right ? 1 : 0) - (held & A.left ? 1 : 0);
  if (dir !== 0) p.facing = dir as 1 | -1;

  const target = dir * FEEL.runSpeed;
  const accel = p.onGround
    ? (dir !== 0 ? FEEL.groundAccel : FEEL.groundDecel)
    : (dir !== 0 ? FEEL.airAccel : FEEL.airDecel);
  p.vx = approach(p.vx, target, accel);

  if (pressed & A.jump) p.jumpBuffer = FEEL.jumpBufferFrames;
  else if (p.jumpBuffer > 0) p.jumpBuffer--;
  if (p.onGround) p.coyote = FEEL.coyoteFrames;
  else if (p.coyote > 0) p.coyote--;

  if (p.jumpBuffer > 0 && p.coyote > 0) {
    p.vy = -FEEL.jumpVelocity;
    p.onGround = false;
    p.coyote = 0;
    p.jumpBuffer = 0;
    p.jumpHeld = true;
    w.events.push({ t: "jump", x: p.x, y: p.y });
  }
  if (!(held & A.jump)) p.jumpHeld = false;

  const g = p.vy < 0 ? (p.jumpHeld ? FEEL.gravityUp : FEEL.jumpCutGravity) : FEEL.gravityDown;
  p.vy = Math.min(p.vy + g, FEEL.maxFall);

  p.x += p.vx;
  p.y += p.vy;
  const half = p.w / 2;
  if (p.x < ARENA.left + half) { p.x = ARENA.left + half; p.vx = 0; }
  if (p.x > ARENA.right - half) { p.x = ARENA.right - half; p.vx = 0; }

  const wasGround = p.onGround;
  if (p.y >= ARENA.floorY) {
    if (!wasGround) w.events.push({ t: "land", x: p.x, y: ARENA.floorY, speed: p.vy });
    p.y = ARENA.floorY;
    p.vy = 0;
    p.onGround = true;
  } else {
    p.onGround = false;
  }
}
