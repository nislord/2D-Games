export const CANVAS_W = 960;
export const CANVAS_H = 600;

export const PLAY_BOUNDS = {
  left: 38,
  right: 922,
  top: 92,
  bottom: 564,
};

export const SLIT_MIN = 8;
export const SLIT_MAX = 56;
export const SLIT_PARALLEL_THRESHOLD = 20;
export const SLIT_NEUTRAL = 28;

export const FILAMENT_MAX = 100;
export const CHAMBER_HEAT_MAX = 100;
export const MAX_BOUNCES = 5;

export const COLORS = {
  bgDeep: '#060910',
  labSlate: '#0d1422',
  tubeGlass: '#7fd8ff',
  tungstenCore: '#ff9e2c',
  tungstenHot: '#ffd670',
  parallelRay: '#6ef3ff',
  wideRay: '#ffaa44',
  anodeCool: '#3a7ca5',
  anodeWarm: '#ff8c42',
  anodeHot: '#ff3b5c',
  apertureIdle: '#4e678f',
  apertureCharging: '#5ce1e6',
  apertureLocked: '#48e58d',
  bumperMetal: '#8fa4c9',
  bumperGlow: '#ffd166',
};

export function createInitialState() {
  return {
    mode: 'title', // 'title' | 'playing' | 'won' | 'lost'
    level: 1,
    time: 0,
    soundEnabled: true,
    statusHint: 'Level 1: Guided starter stage in calm vacuum tube laboratory',
    loseReason: '',

    // Resource management
    filamentPower: FILAMENT_MAX,
    chamberHeat: 0,
    overheatWarning: false,

    // Entities populated by levels.js
    collimators: [],
    selectedCollimatorIndex: 0,
    bumpers: [],
    baffles: [],
    anodes: [],
    apertures: [],

    // Computed ray segments & particles each frame
    rays: [],
    sparks: [],
    ambientMotes: [],

    // Input state
    keys: {},
    dragTarget: null, // { type: 'collimator' | 'aim' | 'bumper', index: number, offsetX, offsetY }
    mouse: { x: 0, y: 0, down: false },

    // Telemetry for HUD / feedback
    totalAlignedCount: 0,
    directHitBlockedFlash: 0,
    anodeHitFlash: 0,
  };
}
