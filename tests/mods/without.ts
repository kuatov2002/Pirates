// A charm's scene played without the charm: the same steps, the give left out (what the charm changes is the difference).
import { playScene } from "./scene.ts";

export function without(id: string, frames?: number): ReturnType<typeof playScene> {
  return playScene(id, frames, true);
}
