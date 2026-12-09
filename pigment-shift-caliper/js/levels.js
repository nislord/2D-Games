import { createCaliper } from './caliper.js';
import { createPredatorEye } from './predators.js';
import { CANVAS_W, CANVAS_H } from './state.js';

export const LEVELS = [
  {
    id: 1,
    name: 'Level 1 — Calm Chromatic Vines',
    kicker: 'GUIDED STARTER STAGE',
    hint: 'Level 1: Calm chromatic vines — match width tolerance (±5.5px) & pigment; pause when eyes open',
    targetCount: 10,
    maxMissed: 5,
    spawnInterval: 2.7,
    tideSpeed: 76,
    reversingEnabled: false,
    tideInterval: 999,
    lanes: [
      { id: 0, label: 'MAIN VINE STREAM', y: 330 }
    ],
    createCalipers: () => [
      createCaliper({ id: 0, lane: 0, x: 520, y: 330, width: 44, pigmentIndex: 0, tolerance: 5.5 })
    ],
    createPredators: () => [
      createPredatorEye({ x: 240, y: 145, closedDuration: 5.0, openingDuration: 1.4, openDuration: 1.9, phaseOffset: 1.0 }),
      createPredatorEye({ x: 740, y: 155, closedDuration: 5.4, openingDuration: 1.4, openDuration: 1.8, phaseOffset: 3.4 }),
      createPredatorEye({ x: 480, y: 505, closedDuration: 5.8, openingDuration: 1.4, openDuration: 1.8, phaseOffset: 2.2 })
    ]
  },
  {
    id: 2,
    name: 'Level 2 — Split-Lane Ebb & Flood',
    kicker: 'DUAL-TARGET CHALLENGE',
    hint: 'Level 2: Dual-target split lanes! Ebb/Flood currents reverse every 10.5s — tighter ±3.8px tolerance',
    targetCount: 16,
    maxMissed: 5,
    spawnInterval: 2.05,
    tideSpeed: 98,
    reversingEnabled: true,
    tideInterval: 10.5,
    lanes: [
      { id: 0, label: 'UPPER CANOPY LANE', y: 240 },
      { id: 1, label: 'LOWER ROOT LANE', y: 415 }
    ],
    createCalipers: () => [
      createCaliper({ id: 0, lane: 0, x: 460, y: 240, width: 34, pigmentIndex: 0, tolerance: 3.8 }),
      createCaliper({ id: 1, lane: 1, x: 560, y: 415, width: 54, pigmentIndex: 1, tolerance: 3.8 })
    ],
    createPredators: () => [
      createPredatorEye({ x: 185, y: 125, closedDuration: 3.6, openingDuration: 1.15, openDuration: 2.1, phaseOffset: 0.4 }),
      createPredatorEye({ x: 495, y: 118, closedDuration: 4.1, openingDuration: 1.15, openDuration: 2.0, phaseOffset: 2.1 }),
      createPredatorEye({ x: 805, y: 130, closedDuration: 3.8, openingDuration: 1.15, openDuration: 2.2, phaseOffset: 1.3 }),
      createPredatorEye({ x: 265, y: 525, closedDuration: 4.3, openingDuration: 1.15, openDuration: 2.0, phaseOffset: 3.0 }),
      createPredatorEye({ x: 715, y: 520, closedDuration: 3.9, openingDuration: 1.15, openDuration: 2.1, phaseOffset: 0.9 })
    ]
  }
];

export function initAmbientWorld(state) {
  state.ambientSpores = [];
  for (let i = 0; i < 42; i++) {
    state.ambientSpores.push({
      x: Math.random() * CANVAS_W,
      y: Math.random() * CANVAS_H,
      r: 1.2 + Math.random() * 2.4,
      speedY: -8 - Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      hue: i % 3
    });
  }

  state.vines = [];
  for (let i = 0; i < 7; i++) {
    state.vines.push({
      x: 70 + i * 138 + (Math.random() * 24 - 12),
      swayAmp: 6 + Math.random() * 8,
      swaySpeed: 0.8 + Math.random() * 0.7,
      phase: Math.random() * Math.PI * 2,
      thickness: 4 + Math.random() * 4
    });
  }
}

export function loadLevel(state, levelIndex) {
  const cfg = LEVELS[levelIndex] || LEVELS[0];
  state.levelIndex = LEVELS.indexOf(cfg);
  state.targetCount = cfg.targetCount;
  state.maxMissed = cfg.maxMissed;
  state.spawnInterval = cfg.spawnInterval;
  state.spawnTimer = 0.9;
  state.tide.speed = cfg.tideSpeed;
  state.tide.reversingEnabled = cfg.reversingEnabled;
  state.tide.interval = cfg.tideInterval;
  state.tide.timer = 0;
  state.tide.direction = 1;
  state.tide.phase = 'flood';
  state.tide.telegraphActive = false;
  state.tide.telegraphRemaining = 0;

  state.calipers = cfg.createCalipers();
  state.activeCaliperIndex = 0;
  state.predators = cfg.createPredators();
  state.parts = [];
  state.particles = [];
  state.floatingTexts = [];
  state.overwhelm = 0;
  state.score = 0;
  state.sortedCount = 0;
  state.missedCount = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.loseReason = '';

  initAmbientWorld(state);
  return cfg;
}
