// The chain at rest, drawn over the dimmed deck: a row of slots in the middle of the screen, each with a hand-drawn
// 11x11 pixel icon (no glyphs, no text). A chain modifier sits in a gold-rimmed slot and a bracket under the row runs
// from it to the technique it shapes. The cursor is four gold corners; a slot being carried rides higher. A small
// notch under a slot marks where the next press of the combo will start.
import type { Slot, TechId, ChainModId } from "../data/chain.ts";
import { isChainMod, type TattooId } from "../data/chain.ts";
import type { ChainMenu } from "../ui/chainmenu.ts";
import { C } from "./scene.ts";
import { W, H } from "./screen.ts";
import { TROPHY_ICONS, TALISMAN_ICONS, ICON_COLORS } from "./icons.ts";
import type { TrophyId } from "../data/trophies.ts";

// # ink, s blade light, b blade shade, g hilt gold, d gold dark, w wood, r rope/grey, o lead, k spark
export const ICONS: Record<TechId | ChainModId, readonly string[]> = {
  light1: ["..........#", ".........#s", "........#sb", ".......#sb#", "......#sb#.", ".....#sb#..", "..#.#sb#...", "..g#sb#....", "...gg#.....", "..d.g......", ".d........."],
  light2: ["....#s#....", "....#sb#...", "....#sb#...", "#...#sb#..#", ".#..#sb#.#.", "..#.#sb##..", "....#sb#...", "...gggg....", ".....g.....", ".....d.....", "..........."],
  light3: ["..#####....", ".#.....#...", "#.......#..", "...........", "#ssssssssb#", "#bbbbbbbb#.", "ggd........", ".g.........", "...........", "...........", "..........."],
  lunge: ["...........", "...........", "...........", "#.#........", "...........", "ggd#sssssss", "ggd#bbbbbb#", "#.#........", "...........", "...........", "..........."],
  sweep: ["...........", "...........", "...........", "...........", "...........", "....#......", "...#w#.....", "..#w#......", "ggd#ssssss#", "ggd#bbbbb#.", "#.#.#.#.#.#"],
  pommel: ["....#s#....", "....#sb#...", "....#sb#...", "....#sb#...", "...#gggg#..", "..#gdddg#..", "....#g#....", "....#g#....", "...#ggg#...", "..#ggkgg#..", "...#ggg#..."],
  chop: ["..#s#......", "..#sb#.....", "...#sb#....", "....#sb#...", ".....#sb#..", "......#sbd#", ".......#gg#", "#.....#.d#.", ".#.........", "..#........", "#.#.#.#.#.#"], // a blade coming down from high
  risecut: ["......#s#..", ".....#sb#..", "....#sb#...", "...#sb#....", "..#sb#.....", ".dgg#......", "..g........", "...........", "#.#.#......", ".#.#.......", "#.#........"], // a cut rising from low
  dthrust: ["...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "...........", "...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "#.#.#.#.#.#", "..........."], // two points, one over the other
  spincut: ["..#######..", ".#.......#.", "#..ggd#s..#", "#.....#sb.#", "#......#s.#", ".#.......#.", "..#######..", "...........", "...........", "...........", "..........."], // a blade in a full circle
  bootkick: ["...........", "...........", "....###....", "....#w#....", "....#w#....", "....#w####.", "....#wwwww#", "....#######", "...........", "#.#.#......", "..........."], // a boot thrust out
  hiltstrike: ["...........", "....#g#....", "...#ggg#...", "..#gdddg#..", "...#ggg#k..", "....#g#.k..", "....#s#..k.", "....#sb#...", "....#sb#...", "....#sb#...", "..........."], // the hilt driven up
  corkscrew: ["...........", "...........", ".#.#.#.#...", "ggd#sbsbsbs", "ggd#bsbsbs#", ".#.#.#.#...", "...........", "#.#........", ".#.#.......", "#.#.#......", "..........."], // a twisted point
  fallcut: ["....ggd....", "....#s#....", "....#sb#...", "....#sb#...", "....#sb#...", "....#sb#...", "#...#sb#..#", ".#..#sb#.#.", "..#.#s#.#..", "....#.#....", "wwwwwwwwwww"], // a blade driven down into the planks
  dirk: ["...........", "...........", "k..........", ".k.........", "..k..gg#ss#", "...k.gg#bb#", "..k........", ".k.........", "k..........", "...........", "..........."], // a dirk in flight
  disarm: ["......#s#..", ".....#sb#..", "....#sb#...", "...#sb#....", "..ggd#.....", ".ggdd......", "..#........", ".#s#.......", "#sb#.......", "#b#........", "..........."], // a blade hooked out of a hand
  ram: ["...........", "...#####...", "..#ooooo#..", ".#ooooooo#.", ".#ooooooo#.", "..#ooooo#..", "...#####...", "#.#........", ".#.#.......", "#.#........", "..........."], // a shoulder rushing
  whirlspin: ["..##.......", ".#s##......", "#sb..#.....", "#s...#.....", ".#....#....", "..#...#s#..", "...#..#sb#.", "....#..#s#.", ".....##s#..", "......##...", "..........."], // a blade turning, again and again
  deckslash: ["...........", "...........", "...........", "...........", "...........", "...........", "...........", ".w..w...w..", "ggd#ssssss#", "ggd#bbbbb#.", "wwwwwwwwwww"], // a cut along the planks, splinters up
  keen: ["......k....", ".....k.k...", "......k....", "...........", "..#######..", ".#rrrrrrr#.", "#rrrrrrrrr#", "#r#r#r#r#r#", ".#########.", "...........", "..........."],
  lead: ["...........", "....###....", "....#.#....", "...#####...", "..#ooooo#..", ".#ooooooo#.", ".#ooooooo#.", "#ooooooooo#", "#ooooooooo#", "###########", "..........."],
  long: ["...........", "...........", "#.........#", "...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "#.........#", "...........", "...........", "..........."],
  "heavy-hand": ["...........", "...####....", "..#oooo#...", ".#oooooo#..", ".#o#o#o#...", ".#oooooo#..", "..#oooo#...", "...####....", "#.#..#.#...", "...........", "..........."], // a mailed fist, swinging
  "salt-edge": ["..s...s....", ".s.s.s.s...", "..s...s....", "...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "..s.s.s.s..", ".s.s.s.s.s.", "...........", "..........."], // a blade crusted with salt
  "burning-blade": ["..k...k..k.", ".kgk.kgk.k.", ".gdg.gdg.g.", "..d...d..d.", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "...........", "...........", "...........", "..........."], // a blade with flames on it
  rust: ["...........", "...........", "...........", "...k.k.....", "ggd#ssskss#", "ggd#bbkbb#.", "......k....", ".....k.k...", "......k....", "...........", "..........."], // a notched, rusted edge
  "long-reach": ["...........", "...........", "...........", "#.#........", "ggd#sssssss", "ggd#bbbbbb#", "#.#........", "...........", "#.#.#.#.#.#", "...........", "..........."], // a blade, its reach measured off
  quickdraw: ["...........", "k.k........", ".k.........", "k.k........", "...ggd#sss#", "...ggd#bbb#", "...........", "#.#........", ".#.........", "#.#........", "..........."], // a short blade, the flash of the draw
  breach: ["...#.......", "...#.......", "...#.......", "...#.......", "ggd#sss#sss", "ggd#bbb#bb#", "...#.......", "...#.......", "...#.......", "...#.......", "..........."], // a blade through a guard
  "overboard-push": ["..........r", "..........r", "....#.....r", "...###....r", "..#####...r", "ggd#ssss#.r", "ggd#bbb#..r", "..........r", "rrrrrrrrrrr", ".r.r.r.r.r.", "..........."], // a blade toward the rail
  uplift: ["....#s#....", "...#sb#....", "...#sb#....", "..#ssb#....", "..#sbb#....", "...ggd.....", "...gg......", "...........", "#.#.#......", ".#.#.#.....", "..#.#.#...."], // a blade rising
  "hooked-blade": ["...........", "...........", "........#..", ".......#s#.", "ggd#ssss#..", "ggd#bbbb#..", ".......#b#.", "........#..", "...........", "...........", "..........."], // a barbed blade
  "bosun-pause": ["...........", "..#######..", ".#.......#.", ".#..ooo..#.", ".#.ooooo.#.", "..#######..", "...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "..........."], // a bell's held beat over the blade
  refund: ["...........", ".........r.", "........r..", "r.r######..", "...#sssss#.", "..#ww#bbb#.", ".#ww#......", "#ww#.......", "###........", ".....o.o.o.", "..........."], // a pistol, a ball coming back
  "chain-hit": ["...........", "ggd#sss#...", "ggd#bb#....", "......r....", ".......r...", "........r..", ".......r...", "......r....", ".....#.#...", "....#...#..", "..........."], // a blade, a chain leaping on
  mirror: ["...........", "...........", "...........", "#ssss#d#sss", "#bbbb#g#bbb", "......g....", "......d....", "...........", "...........", "...........", "..........."], // a blade both ways
  echo: ["...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "...........", "....r...r..", "...r.r.r.r.", "..r...r...r", "...........", "#.#.#.#.#.#", "..........."], // a blade and a ringing wave
  "rope-cutter": ["r.........r", ".r.......r.", "..r.....r..", "...r...r...", "....r.r....", "...........", "...#s#.....", "..#sb#.....", ".#sb#......", "ggd#.......", "..........."], // a rope parted over a blade
  "powder-charge": ["...k.k.k...", "..k.kgk.k..", "...kgdgk...", "....kgk....", "...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "...........", "...........", "..........."], // a burst over the blade
  deflector: ["k..........", ".k.........", "..k........", "...#######.", "..#sssssss#", "..#bbbbbbb#", "...#######.", "...ggd.....", "..k........", ".k.........", "k.........."], // the flat of a blade, a ball glancing off
  drench: ["....s......", "...s.s.....", "..s...s....", "..s...s....", "...sss.....", "...........", "ggd#ssssss#", "ggd#bbbbb#.", "...s.s.s...", "....s.s....", "..........."], // a blade dripping
  windward: ["...........", "r.r.r......", ".r.r.r.....", "r.r.r......", "...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "r.r.r......", ".r.r.r.....", "..........."], // a blade with the wind behind
  twin: ["...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "...........", "...........", "ggd#ssssss#", "ggd#bbbbb#.", "...........", "...........", "..........."], // two blades, one over the other
  recoil: ["r.r........", ".r.r.......", "r.r########", "...#sssss#.", "..#ww#bbb#.", ".#ww#......", "#ww#.......", "###........", "...........", "...........", "..........."], // a pistol with its smoke
};
// a tattoo's mark, worked in red into the top of the slot's frame: one per kind of ink
export const TATTOO_MARKS: Record<TattooId, readonly string[]> = {
  swallow: ["#...#", ".#.#.", "..#..", "....."], whale: [".###.", "#####", "..#..", "....."], anchor: ["..#..", "#####", "..#..", ".#.#."],
  "wind-rose": ["..#..", "#.#.#", "..#..", "....."], "sea-serpent": ["#.#..", ".#.#.", "...#.", "....."], lighthouse: ["#.#.#", ".###.", ".###.", "....."],
};
export const COLORS: Record<string, string> = { "#": C.ink, s: C.steel3, b: C.steel2, g: C.gold2, d: C.gold1, w: C.wood3, r: C.steel1, o: C.steel0, k: C.gold3 };

const SLOT = 19, GAP = 5;

/** A chain slot's icon at 1x (11×11), as the chain at rest and the fight's chain strip draw it. */
export function chainIcon(ctx: CanvasRenderingContext2D, id: TechId | ChainModId, x: number, y: number) { icon(ctx, id, x, y); }
function icon(ctx: CanvasRenderingContext2D, id: TechId | ChainModId, x: number, y: number) {
  ICONS[id].forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = COLORS[row[i]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + i, y + j, 1, 1); } } });
}

// the articles, rolled: a parchment page between two wooden rollers (# ink, p parchment, r roller)
const ARTICLES = ["rrrrrrrrrrrrr", "#ppppppppppp#", "#p#####ppppp#", "#ppppppppppp#", "#p########pp#", "#ppppppppppp#", "#p######pppp#", "#ppppppppppp#", "rrrrrrrrrrrrr"];

export function drawChainMenu(ctx: CanvasRenderingContext2D, chain: readonly Slot[], m: ChainMenu, next: number, tick: number, carried: { talismans: readonly string[]; trophies: readonly TrophyId[]; tattoos?: readonly number[]; inks?: readonly TattooId[] } = { talismans: [], trophies: [] }): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 0.62; ctx.fillStyle = C.sea0; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  const n = chain.length, total = n * SLOT + (n - 1) * GAP, x0 = Math.round((W - total) / 2), y0 = Math.round(H / 2 - SLOT / 2);
  // the row's rail: a plank the slots hang from
  ctx.fillStyle = C.wood1; ctx.fillRect(x0 - 8, y0 - 6, total + 16, 3);
  ctx.fillStyle = C.wood3; ctx.fillRect(x0 - 8, y0 - 6, total + 16, 1);
  chain.forEach((s, i) => {
    const x = x0 + i * (SLOT + GAP), lift = m.carrying && i === m.cursor ? -4 : 0, y = y0 + lift;
    const mod = isChainMod(s);
    ctx.fillStyle = C.wood0; ctx.fillRect(x + Math.floor(SLOT / 2), y0 - 3, 1, 3 + lift + 3); // the cord it hangs by
    ctx.fillStyle = mod ? C.gold1 : C.wood2; ctx.fillRect(x, y, SLOT, SLOT);
    // an inked slot: a red anchor worked into its frame
    const ink = carried.tattoos?.includes(i) ? (carried.inks?.[carried.tattoos.indexOf(i)] ?? "whale") : undefined;
    if (ink) { ctx.fillStyle = C.red1; ctx.fillRect(x, y, SLOT, 2); TATTOO_MARKS[ink].forEach((row, j) => { for (let k = 0; k < row.length; k++) if (row[k] === "#") ctx.fillRect(x + 7 + k, y - 5 + j, 1, 1); }); }
    ctx.fillStyle = C.ink; ctx.fillRect(x + 2, y + 2, SLOT - 4, SLOT - 4);
    if (s) icon(ctx, s, x + 4, y + 4);
    if (i === next) { ctx.fillStyle = C.sea5; ctx.fillRect(x + 7, y0 + SLOT + 3, 5, 1); ctx.fillRect(x + 8, y0 + SLOT + 4, 3, 1); ctx.fillRect(x + 9, y0 + SLOT + 5, 1, 1); }
    // a modifier's bracket reaches under the row to the next technique: it shapes that blow only
    if (mod) {
      let j = i + 1;
      while (j < i + n && !(chain[j % n] && !isChainMod(chain[j % n]!))) j++;
      if (j < i + n) {
        // a dotted line (never the cursor's solid gold) from the modifier to the blow it shapes, ending in an arrowhead
        // under that blow; one that wraps leaves past the end of the row and comes back in from its start: two stubs
        // with open ends, never a frame round the row
        const xa = Math.round(x + SLOT / 2), xb = Math.round(x0 + (j % n) * (SLOT + GAP) + SLOT / 2), yb = y0 + SLOT + 9;
        const dots = (ax: number, ay: number, bx: number, by: number) => { for (let k = 0; k <= Math.abs(bx - ax) + Math.abs(by - ay); k += 2) ctx.fillRect(ax + Math.sign(bx - ax) * k, ay + Math.sign(by - ay) * k, 1, 1); };
        ctx.fillStyle = C.gold1;
        dots(xa, y0 + SLOT + 1, xa, yb);
        if (j < n) dots(xa, yb, xb, yb);
        else {
          const end = x0 + total + 8, start = x0 - 8;
          dots(xa, yb, end, yb); ctx.fillRect(end, yb - 1, 1, 3); // out past the last slot, an open end
          ctx.fillRect(start, yb - 1, 1, 3); dots(start, yb, xb, yb); // and in again from before the first
        }
        ctx.fillRect(xb, y0 + SLOT + 1, 1, yb - y0 - SLOT); // the shaft into the blow, then its head
        ctx.fillRect(xb - 1, y0 + SLOT + 2, 3, 1); ctx.fillRect(xb - 2, y0 + SLOT + 3, 5, 1);
      }
    }
    if (i === m.cursor) {
      const pulse = (tick >> 3) % 2;
      ctx.fillStyle = m.carrying ? C.gold3 : C.gold2;
      for (const [cx, cy, dx, dy] of [[x - 2 - pulse, y - 2 - pulse, 1, 1], [x + SLOT + 1 + pulse, y - 2 - pulse, -1, 1], [x - 2 - pulse, y + SLOT + 1 + pulse, 1, -1], [x + SLOT + 1 + pulse, y + SLOT + 1 + pulse, -1, -1]] as const) {
        ctx.fillRect(cx, cy, 1, 1); ctx.fillRect(cx + dx, cy, 1, 1); ctx.fillRect(cx + 2 * dx, cy, 1, 1); ctx.fillRect(cx, cy + dy, 1, 1); ctx.fillRect(cx, cy + 2 * dy, 1, 1);
      }
    }
  });
  // over the rail, the ship's articles (the settings) as a rolled page, a gold chevron over it: up opens them
  const ax = Math.round(W / 2 - 6), ay = y0 - 22;
  ARTICLES.forEach((row, j) => { for (let k = 0; k < row.length; k++) { const c = { "#": C.ink, p: C.gold3, r: C.wood2 }[row[k]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(ax + k, ay + j, 1, 1); } } });
  ctx.fillStyle = C.gold2; const cy = ay - 5 - ((tick >> 4) % 2);
  ctx.fillRect(ax + 6, cy, 1, 1); ctx.fillRect(ax + 5, cy + 1, 3, 1); ctx.fillRect(ax + 4, cy + 2, 2, 1); ctx.fillRect(ax + 7, cy + 2, 2, 1);
  // under the chain, what else the hero carries: trophy techniques on the left, talismans after a gap
  const small = [...carried.trophies.map((t) => TROPHY_ICONS[t]), null, ...carried.talismans.map((t) => TALISMAN_ICONS[t])].filter((x, i, a) => x !== null || (i > 0 && i < a.length - 1));
  const sx0 = Math.round(W / 2 - (small.length * 14) / 2), sy = y0 + SLOT + 22;
  small.forEach((ic, i) => {
    if (!ic) return;
    const x = sx0 + i * 14;
    ctx.fillStyle = C.ink; ctx.fillRect(x - 2, sy - 2, 13, 13); ctx.fillStyle = C.wood1; ctx.fillRect(x - 2, sy - 2, 13, 1);
    ic.forEach((row, j) => { for (let k = 0; k < row.length; k++) { const c = ICON_COLORS[row[k]!]; if (c) { ctx.fillStyle = c; ctx.fillRect(x + k, sy + j, 1, 1); } } });
  });
}
