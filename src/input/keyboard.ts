import { A, type ActionName } from "../sim/actions.ts";

// Default bindings. Remapping UI arrives in G9; this table is what it edits.
export const DEFAULT_KEYS: Record<ActionName, string[]> = {
  left: ["KeyA", "ArrowLeft"],
  right: ["KeyD", "ArrowRight"],
  up: ["KeyW", "ArrowUp"],
  down: ["KeyS", "ArrowDown"],
  jump: ["Space"],
  light: ["KeyJ"],
  heavy: ["KeyK"],
  parry: ["KeyL", "ShiftLeft"],
  shoot: ["KeyI"],
  hook: ["KeyO"],
  pause: ["Escape", "KeyP"],
};

export class Keyboard {
  private down = new Set<string>();
  private map = new Map<string, number>();
  private last: string | null = null; // the last key pressed, raw (for rebinding in the settings)
  capture = false; // a settings line waiting for its key: every key is kept from the browser (F5, Tab, ...)

  constructor(target: Window, bindings: Record<ActionName, string[]> = DEFAULT_KEYS) {
    this.rebind(bindings);
    target.addEventListener("keydown", (e) => {
      if (this.capture || this.map.has(e.code)) e.preventDefault();
      if (!e.repeat) this.last = e.code;
      this.down.add(e.code);
    });
    target.addEventListener("keyup", (e) => this.down.delete(e.code));
    target.addEventListener("blur", () => this.down.clear());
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
    return m;
  }
}
