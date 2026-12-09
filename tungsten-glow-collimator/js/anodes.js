import { CHAMBER_HEAT_MAX } from './state.js';
import { sfx } from './audio.js';

export function updateAnodes(state, dt) {
  let anyAnodeStruck = false;
  let overheatActive = false;

  for (const an of state.anodes) {
    an.phaseTimer += dt;

    // Optional patrolling motion in Level 2
    if (an.moveAmp > 0) {
      const offset = Math.sin(state.time * an.moveSpeed + an.phaseOffset) * an.moveAmp;
      if (an.moveAxis === 'x') {
        an.x = an.baseX + offset;
      } else {
        an.y = an.baseY + offset;
      }
    }

    // Thermal cycle for active overheating glass anodes
    if (an.activeCycle) {
      const cyclePos = ((state.time + an.phaseOffset) % an.cycleDuration) / an.cycleDuration;
      if (cyclePos < 0.42) {
        an.thermalState = 'cool';
        an.heatLevel = 0.2;
      } else if (cyclePos < 0.68) {
        an.thermalState = 'warming';
        an.heatLevel = 0.6;
      } else {
        an.thermalState = 'overheating';
        an.heatLevel = 1.0;
      }
    } else {
      an.thermalState = 'warm';
      an.heatLevel = 0.45;
    }

    if (an.hitRays > 0) {
      anyAnodeStruck = true;
      const severity = an.thermalState === 'overheating' ? 2.1 : an.thermalState === 'warming' ? 1.25 : 0.65;
      state.chamberHeat += (7 + an.hitRays * 5) * severity * dt;
      state.anodeHitFlash = 0.35;
      if (an.thermalState === 'overheating') {
        overheatActive = true;
      }
    }
  }

  state.overheatWarning = anyAnodeStruck && (overheatActive || state.chamberHeat > 55);

  if (anyAnodeStruck) {
    if (state.chamberHeat > 30 || overheatActive) {
      sfx.playAnodeWarning();
    }
  } else {
    state.chamberHeat = Math.max(0, state.chamberHeat - 12 * dt);
  }

  state.chamberHeat = Math.min(CHAMBER_HEAT_MAX, state.chamberHeat);
}
