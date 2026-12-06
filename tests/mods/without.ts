// A charm's scene played without the charm: the same steps, the give left out (what the charm changes is the difference).
import { playScene } from "./scene.ts";
import { CAPTURES } from "../../scripts/capture-scripts.mjs";

export function without(id: string, frames?: number): ReturnType<typeof playScene> {
  const cap = CAPTURES[id]!, steps = cap.steps;
  try { cap.steps = steps.filter((s) => s[1] !== "give"); return playScene(id, frames); } finally { cap.steps = steps; }
}
