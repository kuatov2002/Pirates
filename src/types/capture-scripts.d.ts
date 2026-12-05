// The scripted review scenes (scripts/capture-scripts.mjs), read by the dev sandbox: [frame, op, ...args] steps.
declare module "*/capture-scripts.mjs" {
  export const CAPTURES: Record<string, { scenario: string; frames: number; steps: [number, string, ...unknown[]][] }>;
}
