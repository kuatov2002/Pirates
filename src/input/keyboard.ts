import { A, type ActionName } from "../sim/actions.ts";

// Default bindings (the ship's articles edit them). Besides the home row (J K L I O), the keys a browser player tries
// first answer too: Z X C V E, Enter, and the mouse buttons ("Mouse0" left, "Mouse2" right): a first press never does
// nothing (sakurai #104).
export const DEFAULT_KEYS: Record<ActionName, string[]> = {
  left: ["KeyA", "ArrowLeft"],
  right: ["KeyD", "ArrowRight"],
  up: ["KeyW", "ArrowUp"],
  down: ["KeyS", "ArrowDown"],
  jump: ["Space"],
  light: ["KeyJ", "KeyZ", "Enter", "Mouse0"],
  heavy: ["KeyK", "KeyX"],
  parry: ["KeyL", "ShiftLeft", "KeyC", "Mouse2"],
  shoot: ["KeyI", "KeyV"],
  hook: ["KeyO", "KeyE"],
  pause: ["Escape", "KeyP"],
};

export class Keyboard {
  private down = new Set<string>();
  private tapped = new Set<string>(); // pressed since the last sample (a tap let go between two frames still counts once)
  private map = new Map<string, number>();
  private last: string | null = null; // the last key pressed, raw (for rebinding in the settings)
  capture = false; // a settings line waiting for its key: every key is kept from the browser (F5, Tab, ...)

  constructor(target: Window, bindings: Record<ActionName, string[]> = DEFAULT_KEYS) {
    this.rebind(bindings);
    target.addEventListener("keydown", (e) => {
      if (this.capture || this.map.has(e.code)) e.preventDefault();
      if (!e.repeat) this.last = e.code;
      this.down.add(e.code); this.tapped.add(e.code);
    });
    target.addEventListener("keyup", (e) => this.down.delete(e.code));
    target.addEventListener("blur", () => this.down.clear());
    // the mouse's buttons as keys of their own (Mouse0 left, Mouse2 right); the right one opens no menu over the game
    target.addEventListener("mousedown", (e) => { const c = `Mouse${e.button}`; this.last = c; this.down.add(c); this.tapped.add(c); });
    target.addEventListener("mouseup", (e) => this.down.delete(`Mouse${e.button}`));
    target.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /** Put the actions on these keys (the settings' rebinding). */
  rebind(bindings: Record<ActionName, string[]>): void {
    this.map.clear();
    for (const [name, codes] of Object.entries(bindings) as [ActionName, string[]][]) for (const c of codes) this.map.set(c, (this.map.get(c) ?? 0) | A[name]);
  }

  /** The key pressed since the last call, if any (taken: the next call is null until another is pressed). */
  takeKey(): string | null { const k = this.last; this.last = null; return k; }

  held(): number {
    let m = 0;
    for (const c of this.down) m |= this.map.get(c) ?? 0;
    for (const c of this.tapped) m |= this.map.get(c) ?? 0;
    this.tapped.clear();
    return m;
  }
}
