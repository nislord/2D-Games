import { audio } from './audio.js';
import { LEVELS } from './levels.js';
import { state } from './state.js';

export function addPressure(amount) {
  state.pressure = Math.max(0, Math.min(state.pressureCritical, state.pressure + amount));
}

export function relievePressure(amount) {
  state.pressure = Math.max(0, state.pressure - amount);
}

export function updatePressure(dt) {
  const cfg = LEVELS[state.levelId] || LEVELS[1];

  // Pressure builds from base studio tension + extra when vessels are overflowing or fully choked
  let riseRate = cfg.pressureRiseBase;
  for (const lane of state.lanes) {
    if (lane.level >= 0.98) {
      riseRate += 4.5;
    } else if (lane.siphon < 0.08) {
      riseRate += 1.4;
    }
  }

  state.pressure += riseRate * dt;

  if (state.pressureWarnCooldown > 0) {
    state.pressureWarnCooldown = Math.max(0, state.pressureWarnCooldown - dt);
  }

  if (state.pressure >= 78 && state.pressure < state.pressureCritical && state.pressureWarnCooldown <= 0) {
    audio.playRedlineWarn();
    state.pressureWarnCooldown = 0.85;
  }

  if (state.pressure >= state.pressureCritical) {
    state.pressure = state.pressureCritical;
    return true; // critical redline exceeded
  }

  return false;
}
