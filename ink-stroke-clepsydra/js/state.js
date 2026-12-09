import { LEVELS } from './levels.js';

export const state = {
  mode: 'title', // 'title' | 'playing' | 'won' | 'lost'
  levelId: 1,
  timeLeft: 75,
  elapsed: 0,
  activeLane: 0,
  sealsCleared: 0,
  targetSeals: 4,
  misfires: 0,
  pressure: 18,
  pressureCritical: 100,
  pressureWarnCooldown: 0,
  statusMessage: '',
  statusColor: '#1e8472',
  lanes: [],
  spills: [],
  projectiles: [],
  drips: [],
  particles: [],
  sealStamps: [],
};

export function resetStateForLevel(levelId) {
  const cfg = LEVELS[levelId] || LEVELS[1];
  state.levelId = cfg.id;
  state.timeLeft = cfg.timeLimit;
  state.elapsed = 0;
  state.activeLane = 0;
  state.sealsCleared = 0;
  state.targetSeals = cfg.targetSeals;
  state.misfires = 0;
  state.pressure = 16;
  state.pressureCritical = cfg.pressureCritical;
  state.pressureWarnCooldown = 0;
  state.statusMessage = cfg.subtitle;
  state.statusColor = '#1e8472';

  state.lanes = cfg.laneConfigs.map((laneCfg, idx) => ({
    index: idx,
    label: laneCfg.label,
    y: laneCfg.y,
    level: laneCfg.initialLevel,
    siphon: laneCfg.initialSiphon,
    drainRate: laneCfg.drainRate,
    maxFillRate: laneCfg.maxFillRate,
    targetBand: [...laneCfg.targetBand],
    gateCooldown: 0,
    gateFlash: 0,
    dripTimer: 0,
    overflowFlash: 0,
    spillCyclePeriod: laneCfg.spillCyclePeriod,
    spillPhase: laneCfg.spillPhase,
  }));

  state.spills = [];
  state.projectiles = [];
  state.drips = [];
  state.particles = [];
  state.sealStamps = [];
}
