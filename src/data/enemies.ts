// Enemy behaviour tuning. Frame data for attacks lives in attacks.ts.
export const DUELIST_AI = {
  openingDelay: 60,
  cooldown: [34, 80] as const, // frames between attacks, rolled from the world PRNG
  afterHurtCooldown: 26,
  idealDist: [24, 34] as const,
  attackDist: 44,
  thrustMinDist: 34,
  walkSpeed: 1.1,
  weightsNear: { slash: 0.5, overhead: 0.35, thrust: 0.15 },
  weightsFar: { slash: 0.25, overhead: 0.2, thrust: 0.55 },
  guardReactDist: 46,
  guardChance: 0.45,
  guardFrames: 34,
  dodgeMinDist: 50,
  dodgeShotChance: 0.4,
  punishHits: 2, // a parried duellist eats this many hits, then the next one meets his guard
} as const;
