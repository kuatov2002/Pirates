// Small hand-drawn pixel icons shared by the HUD and the chain at rest (no glyphs, no text).
import type { TrophyId } from "../data/trophies.ts";

// 9x9 icons of the trophy techniques: # steel, o gold or brass, w wood
export const TROPHY_ICONS: Record<TrophyId, readonly string[]> = {
  thrust: [".........", ".........", ".........", "o.......#", "oo######.", "o.......#", ".........", ".........", "........."],
  whirl: ["...ooo...", "..o...o..", ".o.....o.", ".o..w..o.", ".o...w.##", "..o...###", "...ooo.##", ".........", "........."],
  toll: ["....w....", "...ooo...", "..ooooo..", "..ooooo..", ".ooooooo.", "ooooooooo", "....o....", "#.#...#.#", "........."],
  gust: [".........", ".#####...", "......#..", ".####..#.", ".....#.#.", ".###..#..", "....#....", ".........", "........."],
  cleave: ["....##...", "...####..", "..######.", "...#w###.", "....w##..", "....w....", "....w....", "....w....", "....o...."],
  // five short cuts fanned out from one hilt
  bosun: ["o.....#..", ".o...#...", "..o.#....", ".#oo#####", "#.oo.....", "..o.#....", ".o...#...", "o.....#..", "........."],
  // a small anchor: ring, stock, shank and flukes
  axe: ["..####...", ".#####...", ".######..", "..####w..", ".....w...", "....w....", "...w.....", "..w......", ".w......."], // a boarding axe
  halberd: ["#........", "##.......", ".##......", "..#w.....", "...w.....", "....w....", ".....w...", "......w..", ".......w."], // a long-hafted blade
  ghost: ["..#####..", ".#.....#.", "#..#.#..#", "#.......#", "#..###..#", "#.......#", "#.#.#.#.#", ".........", "........."], // a pale shape
  harpoon: ["#........", ".#.......", "###......", "..#......", "...w.....", "....w....", ".....w...", "......w..", ".......w."], // a barbed head on a line
  volley: ["...o.....", "..o.o....", ".o...o...", "o.....o..", ".........", "..www....", ".wwww....", "wwww.....", "........."], // three balls fanned from a stock
  chain: ["##.....##", "##.....##", "..#...#..", "...#.#...", "....#....", "...#.#...", "..#...#..", "##.....##", "##.....##"], // two balls on a chain
  torch: ["...o.o...", "..o.o.o..", "...ooo...", "....w....", "....w....", "....w....", "....w....", ".o.o.o.o.", "wwwwwwwww"], // a torch over burning planks
  net: ["w.w.w.w.w", ".w.w.w.w.", "w.w.w.w.w", ".w.w.w.w.", "w.w.w.w.w", ".w.w.w.w.", "w.w.w.w.w", ".w.w.w.w.", "o.......o"], // a net with its floats
  cannon: [".........", "o.o......", ".o.......", "o.o######", "...#####.", "...ww....", "..www....", ".www.....", "........."], // a blade with a pistol's flash at its point
  vortex: ["..#####..", ".#.....#.", "#..###..#", "#.#...#.#", "#.#.#.#.#", "#.#..#..#", "#..##...#", ".#.....#.", "..#####.."], // a spiral of wind
  anchor: ["....o....", "...o.o...", "..#####..", "....#....", "....#....", "....#....", "#...#...#", ".#..#..#.", "..#####.."],
  censer: ["....#....", "....#....", "....#....", "...ooo...", "..oo.oo..", "..ooooo..", "...ooo...", ".w.....w.", "w...w...w"], // a censer on its chain, its smoke curling
  stance: ["....#....", "....#....", "....#....", "....#....", "o###o###o", "....w....", "....w....", ".o.....o.", "o.......o"], // a blade held level across, turning blows to either side
  rod: ["....o....", "...oo....", "..oo.....", ".ooooo...", "....oo...", "...oo....", "..#......", ".#.......", "#........"], // a bolt down into an iron blade
  vault: ["..w......", "...w.....", "....w..o.", ".....w...", "......w..", "..#.#..w.", "...#....w", "..#.#....", "........."], // a staff planted, a body sprung over a man
};

// 9x9 icons of the talismans: # steel, o gold or brass, w wood
export const TALISMAN_ICONS: Record<string, readonly string[]> = {
  "salt-compass": ["..#####..", ".#..o..#.", "#...o...#", "#..ooo..#", "#ooo#ooo#", "#..ooo..#", "#...o...#", ".#..o..#.", "..#####.."],
  "fuse-teeth": ["......o..", ".....o.o.", "......o..", ".....w...", "....w....", "..www....", ".wwwww...", ".wwwww...", "..www...."],
  "witch-knot": ["..wwww...", ".w....w..", ".w.ww.w..", "..w..w...", "...ww....", "..w..w...", ".w....w..", "w......w.", "........."],
  recoil: [".........", "o.o......", ".o.######", "o.o###...", "....ww...", "....ww...", "...ww....", ".........", "........."],
  "scorched-palms": ["...o.o...", "....o....", "..o.o.o..", "...ooo...", ".w.w.w.w.", ".wwwwwww.", ".wwwwwww.", "..wwwww..", "...www..."],
  "rusty-measure": ["o.......o", ".o.....o.", "..o...o..", "...o.o...", "....#....", "...###...", "..#####..", ".#######.", "#########"], // a rusted rule, a ball turned off it
  "cat-paw": ["...o.o...", "..o.o.o..", "...ooo...", "....#....", "....#....", "....#....", "#...#...#", ".#.#.#.#.", "..#...#.."], // the claws of a grapnel
  "brass-earring": ["....o....", "...o.o...", "....o....", "...ooo...", "..o...o..", ".o.....o.", ".o.....o.", "..o...o..", "...ooo..."], // a brass ring hanging
  "bosun-pipe": [".........", "#........", ".#######.", ".#oooo##.", "..####.#.", ".......#.", "......##.", ".........", "........."], // the call: a curved whistle
  "salt-pinch": [".........", "....#....", "...#.#...", "..#.#.#..", ".........", ".wwwwwww.", "w.......w", ".wwwwwww.", "........."], // salt in a cupped palm
  "ship-bell": ["....w....", "...ooo...", "..ooooo..", "..ooooo..", "..ooooo..", ".ooooooo.", "ooooooooo", "....o....", "#.#...#.#"], // a bell ringing
  "lucky-coin": ["..ooooo..", ".o.....o.", "o..ooo..o", "o.o...o.o", "o..ooo..o", "o.o...o.o", "o..ooo..o", ".o.....o.", "..ooooo.."], // a coin
  "rope-knife": ["w.w.w.w.w", ".w.w.w.w.", ".........", "....#....", "...###...", "...###...", "...###...", "....w....", "...www..."], // a blade under a rope
  snuffbox: [".........", ".wwwwwww.", "w.......w", "wwwwwwwww", "w.o.o.o.w", "w..o.o..w", "wwwwwwwww", ".........", "........."], // a lidded box
  "shark-tooth": ["#########", ".#######.", "..#####..", "...###...", "...###...", "....#....", "....#....", ".o.o.o.o.", "........."], // a tooth over coins
  "bullet-charm": ["....w....", "...w.w...", "..w...w..", "....w....", "...###...", "..#####..", "..#####..", "...###...", "........."], // a ball on a cord
  "captain-pipe": [".......o.", "......o..", ".......o.", "www......", "w.wwwwww.", "www....w.", ".......w.", ".......w.", "........."], // a clay pipe, its smoke
  "monk-beads": ["...ooo...", "..o...o..", ".o.....o.", ".o.....o.", "..o...o..", "...o.o...", "....#....", "...###...", "....#...."], // a string of beads, a cross
  whalebone: ["#........", ".#.......", "..#......", "...#.....", "....#....", ".....#...", "......#..", ".......#.", "........#"], // a stay of whalebone
  "anchor-chain": ["....o....", "...o.o...", "....o....", "....#....", ".#..#..#.", ".#..#..#.", "..#.#.#..", "...###...", "........."], // a small anchor
  "glass-float": ["...###...", "..#...#..", ".#.#...#.", ".#.....#.", ".#.....#.", "..#...#..", "...###...", "....w....", "..w.w.w.."], // a glass ball in its net
  "albatross-feather": ["........#", ".......##", "......##.", ".....##..", "....##...", "...##....", "..##.....", ".w.......", "w........"], // a long white feather
  hourglass: ["wwwwwwwww", ".o.....o.", "..o...o..", "...o.o...", "....o....", "...o.o...", "..ooooo..", ".ooooooo.", "wwwwwwwww"], // sand running
  "fish-scale": ["....#....", "...#.#...", "..#...#..", ".#.#.#.#.", "#...#...#", ".#.#.#.#.", "..#...#..", "...#.#...", "....#...."], // overlapping scales
  "tar-glove": [".w.w.w...", ".w.w.w.w.", ".wwwwwww.", ".wwwwwww.", "wwwwwwww.", ".wwwwww..", "..wwww...", "..wwww...", "........."], // a tarred glove
  "storm-eye": ["..#####..", ".#.....#.", "#..ooo..#", "#.o###o.#", "#.o#o#o.#", "#.o###o.#", "#..ooo..#", ".#.....#.", "..#####.."], // the calm eye in a storm
  "dry-fuse": [".........", ".o.......", "..o......", "...wwwww.", "...w...w.", "...wwwww.", ".........", ".........", "........."], // a lit fuse, dry
  "powder-horn": ["o........", ".o.......", "..wwww...", ".wwwwwww.", "wwwwwwwww", ".wwwwwww.", "...wwww#.", ".......#.", "........."], // a powder horn
  "sailmaker-needle": ["#........", ".#.......", "..#......", "...#.....", "....#....", ".....#.ww", "......ww.", ".....w.w.", "....w...w"], // a needle and twine
  "moray-fang": ["#.......#", "##.....##", ".##...##.", ".#.#.#.#.", "..#...#..", "...#.#...", "....#....", ".........", "........."], // the moray's hooked fangs
  spyglass: [".........", ".........", "ww.......", "www###...", "www#####.", "www#####o", "www###...", "ww.......", "........."], // a brass-ringed glass
  "pilot-lantern": ["...www...", "..w...w..", "..wwwww..", "..#ooo#..", "..#ooo#..", "..#ooo#..", "..wwwww..", ".........", "o.o...o.o"], // a lantern, its light
  "wet-powder": ["...s.....", "..s.s....", "..s.s....", "...s.....", ".wwwwww..", "wwwwwwww.", "w.s..s.w.", "wwwwwwww.", "........."], // a powder keg, dripping
  "black-spot": ["..wwwww..", ".wwwwwww.", "wwwwwwwww", "www###www", "www###www", "www###www", "wwwwwwwww", ".wwwwwww.", "..wwwww.."], // a black spot on a scrap
  "rusty-hook": ["...www...", "..w...w..", "......w..", ".....w...", "....w....", "....w....", "w...w....", ".w.w.....", "..w......"], // a rusted hook
  seasickness: [".........", "#.......#", ".#.....#.", "..#####..", ".........", "..#...#..", ".#.#.#.#.", "#...#...#", "........."], // a pitching sea
  "cursed-doll": ["...www...", "..w#w#w..", "...www...", "..wwwww..", ".w.www.w.", "...www...", "..w...w..", ".w.....w.", "........."], // a stitched doll
  "needleless-compass": ["..#####..", ".#.....#.", "#.......#", "#...o...#", "#..ooo..#", "#...o...#", "#.......#", ".#.....#.", "..#####.."], // a compass with no needle
  "hansa-medal": ["...w.w...", "....w....", "..ooooo..", ".o.....o.", ".o.###.o.", ".o.#.#.o.", ".o.....o.", "..ooooo..", "........."], // a medal on its ribbon
  "shoal-chart": ["wwwwwwwww", "w.......w", "w.#..#..w", "w..##...w", "w.....#.w", "w.##....w", "w...#..ow", "wwwwwwwww", "........."], // a chart with shoals marked
  "rum-bottle": ["...w.....", "...#.....", "..###....", "..###....", ".#####...", ".#ooo#...", ".#ooo#...", ".#####...", "........."], // a bottle of rum
  "leaky-flask": ["...ww....", "..#####..", ".#.....#.", ".#.....#.", ".#....#..", "..#####..", ".....o...", "......o..", ".....o..."], // a flask, leaking
  "hansa-debt": ["wwwwwww..", "w.....w..", "w.###.w..", "w.....w..", "w.###.w..", "w.....wo.", "wwwwwwwoo", "......ooo", "........."], // a note of debt and coins
  "broken-compass": ["..#####..", ".#.....#.", "#.#.....#", "#..#....#", "#...#...#", "#....#..#", "#...#.#.#", ".#.....#.", "..#####.."], // a compass with its glass cracked
  "sea-salt": ["....#....", "...###...", "..#####..", "...###...", "....#....", ".........", "#.#.#.#.#", ".#.#.#.#.", "........."],
};
export const ICON_COLORS: Record<string, string> = { "#": "#eef0f4", o: "#f8d24a", w: "#e2bc7c" };
