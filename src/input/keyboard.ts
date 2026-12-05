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

  constructor(target: Window, bindings: Record<ActionName, string[]> = DEFAULT_KEYS) {
    for (const [name, codes] of Object.entries(bindings) as [ActionName, string[]][]) {
      for (const c of codes) this.map.set(c, (this.map.get(c) ?? 0) | A[name]);
    }
    target.addEventListener("keydown", (e) => {
      if (this.map.has(e.code)) e.preventDefault();
      this.down.add(e.code);
    });
    target.addEventListener("keyup", (e) => this.down.delete(e.code));
    target.addEventListener("blur", () => this.down.clear());
  }

  held(): number {
    let m = 0;
    for (const c of this.down) m |= this.map.get(c) ?? 0;
    return m;
  }
}
