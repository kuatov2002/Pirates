// Deterministic scenes for tests, captures and the critic. Each one fixes the seed and the starting layout.
export interface Scenario {
  id: string;
  seed: number;
  playerX: number;
}

export const SCENARIOS: Record<string, Scenario> = {
  "empty-deck": { id: "empty-deck", seed: 1, playerX: 140 },
};
