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
  anchor: ["....o....", "...o.o...", "..#####..", "....#....", "....#....", "....#....", "#...#...#", ".#..#..#.", "..#####.."],
};

// 9x9 icons of the talismans: # steel, o gold or brass, w wood
export const TALISMAN_ICONS: Record<string, readonly string[]> = {
  "salt-compass": ["..#####..", ".#..o..#.", "#...o...#", "#..ooo..#", "#ooo#ooo#", "#..ooo..#", "#...o...#", ".#..o..#.", "..#####.."],
  "fuse-in-teeth": ["......o..", ".....o.o.", "......o..", ".....w...", "....w....", "..www....", ".wwwww...", ".wwwww...", "..www...."],
  "witch-knot": ["..wwww...", ".w....w..", ".w.ww.w..", "..w..w...", "...ww....", "..w..w...", ".w....w..", "w......w.", "........."],
  recoil: [".........", "o.o......", ".o.######", "o.o###...", "....ww...", "....ww...", "...ww....", ".........", "........."],
  "scorched-palms": ["...o.o...", "....o....", "..o.o.o..", "...ooo...", ".w.w.w.w.", ".wwwwwww.", ".wwwwwww.", "..wwwww..", "...www..."],
  "sea-salt": ["....#....", "...###...", "..#####..", "...###...", "....#....", ".........", "#.#.#.#.#", ".#.#.#.#.", "........."],
};
export const ICON_COLORS: Record<string, string> = { "#": "#eef0f4", o: "#f8d24a", w: "#e2bc7c" };
