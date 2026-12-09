import { FILAMENT_MAX, PLAY_BOUNDS } from './state.js';

function createBumper(x1, y1, x2, y2, label = '') {
  return { x1, y1, x2, y2, label, flash: 0 };
}

function createBaffle(x1, y1, x2, y2) {
  return { x1, y1, x2, y2 };
}

function createAnode(x, y, radius, opts = {}) {
  return {
    x,
    y,
    baseX: x,
    baseY: y,
    radius,
    activeCycle: opts.activeCycle ?? false,
    cycleDuration: opts.cycleDuration ?? 6.5,
    phaseOffset: opts.phaseOffset ?? 0,
    phaseTimer: 0,
    thermalState: 'cool',
    heatLevel: 0.25,
    hitRays: 0,
    moveAxis: opts.moveAxis ?? 'y',
    moveAmp: opts.moveAmp ?? 0,
    moveSpeed: opts.moveSpeed ?? 1.1,
  };
}

function createAperture(x, y, radius, label) {
  return {
    x,
    y,
    radius,
    label,
    charge: 0,
    locked: false,
    indirectRays: 0,
    directBlocked: false,
    parallelQuality: 0,
  };
}

export function loadLevel(state, levelNum) {
  state.level = levelNum;
  state.time = 0;
  state.filamentPower = FILAMENT_MAX;
  state.chamberHeat = 0;
  state.overheatWarning = false;
  state.loseReason = '';
  state.totalAlignedCount = 0;
  state.directHitBlockedFlash = 0;
  state.anodeHitFlash = 0;
  state.rays = [];
  state.sparks = [];
  state.selectedCollimatorIndex = 0;

  if (levelNum === 1) {
    state.statusHint = 'Level 1: Narrow slit (Q/Wheel) & bounce off angled bumpers into apertures A & B';
    state.collimators = [
      {
        id: 'C-1',
        x: 155,
        y: 415,
        angle: -0.58,
        slitWidth: 38,
        glowIntensity: 0.6,
        minX: PLAY_BOUNDS.left + 32,
        maxX: 330,
        minY: PLAY_BOUNDS.top + 45,
        maxY: PLAY_BOUNDS.bottom - 35,
      },
    ];

    state.bumpers = [
      createBumper(320, 140, 500, 185, 'BUMPER 1'),
      createBumper(785, 225, 735, 415, 'BUMPER 2'),
    ];

    state.baffles = [
      createBaffle(335, 280, 335, 520),
    ];

    state.anodes = [
      createAnode(490, 345, 28, { activeCycle: false }),
    ];

    state.apertures = [
      createAperture(595, 255, 26, 'A'),
      createAperture(520, 475, 26, 'B'),
    ];
    return;
  }

  // Fallback to Level 1 until Level 2 is added
  loadLevel(state, 1);
}
