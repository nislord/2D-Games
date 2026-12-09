export const CANVAS_W = 960;
export const CANVAS_H = 600;

export const PIGMENTS = [
  { id: 'cyan', label: 'CYAN', color: '#00f5d4', glow: 'rgba(0, 245, 212, 0.45)', dark: '#054f45' },
  { id: 'magenta', label: 'MAGENTA', color: '#ff4fd8', glow: 'rgba(255, 79, 216, 0.45)', dark: '#541247' },
  { id: 'amber', label: 'AMBER', color: '#ffd447', glow: 'rgba(255, 212, 71, 0.45)', dark: '#5c4608' }
];

export const CALIPER_MIN_WIDTH = 18;
export const CALIPER_MAX_WIDTH = 78;

export function createInitialState(levelIndex = 0) {
  return {
    levelIndex,
    mode: 'title', // 'title' | 'playing' | 'won' | 'lost'
    loseReason: '',
    time: 0,
    score: 0,
    sortedCount: 0,
    targetCount: 10,
    missedCount: 0,
    maxMissed: 5,
    streak: 0,
    bestStreak: 0,

    // Caliper network
    calipers: [],
    activeCaliperIndex: 0,
    isAdjustingThisFrame: false,
    adjustCooldownFlash: 0,

    // Tide currents
    tide: {
      phase: 'flood', // 'flood' (L->R) | 'ebb' (R->L)
      direction: 1,   // 1 or -1
      speed: 85,
      timer: 0,
      interval: 12,
      telegraphActive: false,
      telegraphRemaining: 0,
      reversingEnabled: false,
      wavePhase: 0
    },

    // Incoming parts
    parts: [],
    spawnTimer: 1.2,
    spawnInterval: 2.6,
    nextPartId: 1,

    // Camouflage predator eyes
    predators: [],
    overwhelm: 0, // 0 to 100
    overwhelmAlertFlash: 0,

    // Visual feedback
    particles: [],
    floatingTexts: [],
    ambientSpores: [],
    vines: [],

    // Input state
    keys: Object.create(null),
    mouse: {
      x: CANVAS_W * 0.5,
      y: CANVAS_H * 0.5,
      down: false,
      draggingCaliperIndex: -1,
      dragStartY: 0,
      dragStartWidth: 42
    }
  };
}
