import { sound } from './audio.js';

export function createPredatorEye({
  x,
  y,
  closedDuration = 4.2,
  openingDuration = 1.25,
  openDuration = 2.0,
  phaseOffset = 0
}) {
  return {
    x,
    y,
    state: 'closed', // 'closed' | 'opening' | 'open'
    timer: phaseOffset,
    closedDuration,
    openingDuration,
    openDuration,
    openAmount: 0, // 0..1
    pupilAngle: 0,
    alertPulse: 0,
    lastAlertSound: -10
  };
}

export function updatePredators(state, dt) {
  let watchingCount = 0;
  const activeCal = state.calipers[state.activeCaliperIndex];

  for (const eye of state.predators) {
    eye.timer += dt;

    if (eye.state === 'closed') {
      eye.openAmount = Math.max(0, eye.openAmount - dt * 5);
      if (eye.timer >= eye.closedDuration) {
        eye.timer = 0;
        eye.state = 'opening';
      }
    } else if (eye.state === 'opening') {
      const t = Math.min(1, eye.timer / eye.openingDuration);
      eye.openAmount = t * 0.45;
      if (eye.timer >= eye.openingDuration) {
        eye.timer = 0;
        eye.state = 'open';
      }
    } else if (eye.state === 'open') {
      eye.openAmount = Math.min(1, eye.openAmount + dt * 6);
      watchingCount += 1;
      if (eye.timer >= eye.openDuration) {
        eye.timer = 0;
        eye.state = 'closed';
      }
    }

    if (activeCal) {
      eye.pupilAngle = Math.atan2(activeCal.y - eye.y, activeCal.x - eye.x);
    }
    if (eye.alertPulse > 0) {
      eye.alertPulse = Math.max(0, eye.alertPulse - dt * 3);
    }
  }

  if (watchingCount > 0 && state.isAdjustingThisFrame) {
    const gain = Math.min(48, 26 + watchingCount * 10) * dt;
    state.overwhelm = Math.min(100, state.overwhelm + gain);
    state.overwhelmAlertFlash = 0.35;
    for (const eye of state.predators) {
      if (eye.state === 'open') {
        eye.alertPulse = 1;
        if (state.time - eye.lastAlertSound > 0.35) {
          eye.lastAlertSound = state.time;
          sound.playPredatorAlert();
        }
      }
    }
  } else if (watchingCount === 0) {
    // Calmly cools down when predator eyes are dormant
    state.overwhelm = Math.max(0, state.overwhelm - 3.8 * dt);
  }

  if (state.overwhelmAlertFlash > 0) {
    state.overwhelmAlertFlash = Math.max(0, state.overwhelmAlertFlash - dt);
  }
}
