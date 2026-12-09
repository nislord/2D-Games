import { sfx } from './audio.js';

export function updateApertures(state, dt) {
  let lockedCount = 0;

  for (const ap of state.apertures) {
    if (ap.locked) {
      lockedCount += 1;
      continue;
    }

    if (ap.indirectRays > 0 && ap.parallelQuality >= 0.72) {
      const rayFactor = Math.min(3, ap.indirectRays) / 3;
      const chargeRate = 24 + 34 * rayFactor * ap.parallelQuality;
      ap.charge = Math.min(100, ap.charge + chargeRate * dt);

      if (ap.charge >= 100) {
        ap.charge = 100;
        ap.locked = true;
        lockedCount += 1;
        sfx.playApertureLock();
      }
    } else {
      ap.charge = Math.max(0, ap.charge - 4.5 * dt);
    }
  }

  state.totalAlignedCount = lockedCount;
}
