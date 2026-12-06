// A 3x5 pixel font for the one place the game names keys and buttons: the controls in the settings. Latin capitals
// and digits only (key names are Latin on every keyboard); everything else on screen is a picture.
const GLYPHS: Record<string, string> = {
  A: "010101111101101", B: "110101110101110", C: "011100100100011", D: "110101101101110", E: "111100110100111",
  F: "111100110100100", G: "011100101101011", H: "101101111101101", I: "111010010010111", J: "001001001101010",
  K: "101101110101101", L: "100100100100111", M: "101111111101101", N: "110101101101101", O: "010101101101010",
  P: "110101110100100", Q: "010101101110011", R: "110101110101101", S: "011100010001110", T: "111010010010010",
  U: "101101101101111", V: "101101101101010", W: "101101111111101", X: "101101010101101", Y: "101101010010010",
  Z: "111001010100111", "0": "111101101101111", "1": "010110010010111", "2": "110001010100111", "3": "110001010001110",
  "4": "101101111001001", "5": "111100110001110", "6": "011100111101111", "7": "111001010010010", "8": "111101111101111",
  "9": "111101111001110", "-": "000000111000000", "+": "000010111010000", "/": "001001010100100",
};

/** Draw `text` (unknown characters leave a gap) with its top left at (x, y), one pixel per dot times `scale`. */
export function drawText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, scale = 1): number {
  ctx.fillStyle = color;
  let cx = x;
  for (const ch of text.toUpperCase()) {
    const g = GLYPHS[ch];
    if (g) for (let i = 0; i < 15; i++) if (g[i] === "1") ctx.fillRect(cx + (i % 3) * scale, y + Math.floor(i / 3) * scale, scale, scale);
    cx += 4 * scale;
  }
  return cx - x; // its width
}

/** The name a key code is shown by: "KeyJ" is J, "ArrowLeft" a drawn arrow (no glyph), "Space" SPACE. */
export function keyName(code: string): string {
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (code.startsWith("Mouse")) return ["LMB", "MMB", "RMB"][Number(code.slice(5))] ?? `M${code.slice(5)}`; // (the mouse's buttons)
  if (code.startsWith("Numpad")) return `N${code.slice(6, 9).toUpperCase()}`; // (N1, NENT, NADD: the pad's keys told apart)
  if (code.startsWith("Arrow")) return ""; // (drawn as a pixel arrow by the caller)
  return ({ Space: "SPACE", ShiftLeft: "SHIFT", ShiftRight: "SHIFT", Escape: "ESC", Enter: "ENTER", Tab: "TAB", ControlLeft: "CTRL", ControlRight: "CTRL", AltLeft: "ALT", Backspace: "BKSP" } as Record<string, string>)[code] ?? code.toUpperCase().slice(0, 5);
}
