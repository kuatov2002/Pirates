// Deterministic scenes for tests, captures and the critic. Each one fixes the seed and the starting layout.
export interface Scenario {
  id: string;
  seed: number;
  playerX: number;
  foeX?: number;
  foeIdle?: boolean; // the duellist never starts an attack on its own (scripted scenes)
}

export const SCENARIOS: Record<string, Scenario> = {
  "empty-deck": { id: "empty-deck", seed: 1, playerX: 140, foeX: 420, foeIdle: true },
  "duel": { id: "duel", seed: 1, playerX: 150, foeX: 330 },
  "close-duel": { id: "close-duel", seed: 7, playerX: 200, foeX: 228 },
};
