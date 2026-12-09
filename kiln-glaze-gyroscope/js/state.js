export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 600;
export const HUD_HEIGHT = 64;

export const GRAVITY = 1280;
export const MOVE_ACCEL = 1850;
export const MAX_MOVE_SPEED = 245;
export const JUMP_VELOCITY = -510;
export const GROUND_FRICTION = 0.82;
export const AIR_DRAG = 0.94;

export const MAX_PLATFORM_TILT = 0.48; // ~27.5 degrees in radians
export const SHADOW_DELAY_SECONDS = 3.0;
export const THERMAL_OVERWHELM_LIMIT = 100;

export function createInitialState(levelIndex = 0) {
  return {
    phase: 'title', // 'title' | 'playing' | 'won' | 'lost'
    levelIndex,
    elapsed: 0,
    score: 0,
    soundEnabled: true,
    loseReason: '',
    shakeIntensity: 0,
    joltTimer: 4.5,
    joltInterval: 5.0,
    joltWarningActive: false,
    joltCount: 0,
    selectedNodeIndex: 0,
    thermalOverwhelm: 0,
    shadowActive: false,
    sealsCollected: 0,
    totalSeals: 0,
    player: null,
    gyroNodes: [],
    platforms: [],
    seals: [],
    thermalCracks: [],
    shadowHazard: null,
    particles: [],
    exitGate: { x: 860, y: 120, w: 54, h: 72, unlocked: false }
  };
}
