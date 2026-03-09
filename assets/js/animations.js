// Particle Animation Configuration
const PARTICLE_CONFIG = {
  connectionDistance: 120,
  mouseRadius: 170,
  densityRatio: 9000,
  particleSpeed: 0.32, // increased for faster smooth particle motion
  repulsionForce: 0.03
};

// Shared Butterfly Interaction Configuration
const BUTTERFLY_CONFIG = {
  influenceRadius: 200,
  influenceForce: 0.016,
  swirlForce: 0.0028,

  // Follow behavior (kept for fallback; disabled when roamOnly=true)
  followEase: 0.022,
  maxFollowEase: 0.04,

  // Keep butterfly near cursor, not exactly centered
  cursorOffsetX: 70,
  cursorOffsetY: -35,

  // Roam-only mode
  roamOnly: true,

  // Free roaming (slower)
  roamEase: 0.006,
  roamStepMs: 4200,
  roamPadding: 120,

  opacity: 0.85
};

// Butterfly movement speed values:
// followEase: 0.022
// maxFollowEase: 0.04
// roamEase: 0.006