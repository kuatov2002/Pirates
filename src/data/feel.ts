// Movement and input-forgiveness numbers, in frames and px at 60 Hz / 480x270.
// Rationale for every value lives in docs/DECISIONS.md.
export const FEEL = {
  runSpeed: 2.25,
  groundAccel: 0.55,
  groundDecel: 0.7,
  airAccel: 0.32,
  airDecel: 0.18,
  gravityUp: 0.3,
  gravityDown: 0.48,
  jumpCutGravity: 0.62,
  jumpVelocity: 5.4,
  maxFall: 6.5,
  coyoteFrames: 6,
  jumpBufferFrames: 7,
  actionBufferFrames: 7,
  chordFrames: 5, // with a trophy for heavy+up, up must be held this long alone before it grabs the shrouds: room for the chord
  climbSpeed: 1.3, // px per frame up or down the ratlines (a little over half the run speed)
  climbGrab: 8, // px from the shroud line at which "up" takes hold of it
  climbStepPx: 10, // a creak of the ratlines every this many px climbed
} as const;

