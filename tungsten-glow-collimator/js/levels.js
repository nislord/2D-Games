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

  // Level 2: Advanced multi-node stage with active overheating glass anodes
  state.statusHint = 'Level 2: Multi-node array! Press Tab or 1-2 to switch nodes & dodge overheating anodes';
  state.collimators = [
    {
      id: 'C-1',
      x: 145,
      y: 235,
      angle: -0.35,
      slitWidth: 34,
      glowIntensity: 0.6,
      minX: PLAY_BOUNDS.left + 32,
      maxX: 330,
      minY: PLAY_BOUNDS.top + 36,
      maxY: 325,
    },
    {
      id: 'C-2',
      x: 155,
      y: 445,
      angle: 0.35,
      slitWidth: 34,
      glowIntensity: 0.6,
      minX: PLAY_BOUNDS.left + 32,
      maxX: 330,
      minY: 335,
      maxY: PLAY_BOUNDS.bottom - 36,
    },
  ];

  state.bumpers = [
    createBumper(360, 128, 555, 172, 'BUMPER 1'),
    createBumper(825, 185, 780, 355, 'BUMPER 2'),
    createBumper(375, 525, 575, 480, 'BUMPER 3'),
  ];

  state.baffles = [
    createBaffle(340, 210, 340, 315),
    createBaffle(340, 355, 340, 455),
  ];

  state.anodes = [
    createAnode(515, 275, 29, {
      activeCycle: true,
      cycleDuration: 6.2,
      phaseOffset: 0,
      moveAxis: 'y',
      moveAmp: 48,
      moveSpeed: 0.95,
    }),
    createAnode(675, 385, 29, {
      activeCycle: true,
      cycleDuration: 6.2,
      phaseOffset: 3.1,
      moveAxis: 'y',
      moveAmp: 52,
      moveSpeed: 1.15,
    }),
  ];

  state.apertures = [
    createAperture(615, 225, 24, 'A'),
    createAperture(720, 330, 24, 'B'),
    createAperture(605, 435, 24, 'C'),
  ];
}
