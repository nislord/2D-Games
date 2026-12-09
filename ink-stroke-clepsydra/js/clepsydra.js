import { audio } from './audio.js';
import { state } from './state.js';

export const VESSEL_X = 205;
export const VESSEL_W = 76;
export const VESSEL_H = 116;

export function adjustSiphon(laneIndex, delta) {
  const lane = state.lanes[laneIndex];
  if (!lane) return;
  const prev = lane.siphon;
  lane.siphon = Math.max(0, Math.min(1, lane.siphon + delta));
  if (Math.abs(lane.siphon - prev) > 0.005) {
    audio.playSiphonTick();
  }
}

export function isLaneInTargetBand(lane) {
  return lane.level >= lane.targetBand[0] && lane.level <= lane.targetBand[1];
}

export function updateClepsydras(dt) {
  for (const lane of state.lanes) {
    if (lane.gateCooldown > 0) {
      lane.gateCooldown = Math.max(0, lane.gateCooldown - dt);
    }
    if (lane.gateFlash > 0) {
      lane.gateFlash = Math.max(0, lane.gateFlash - dt);
    }
    if (lane.overflowFlash > 0) {
      lane.overflowFlash = Math.max(0, lane.overflowFlash - dt);
    }

    const fillRate = lane.siphon * lane.maxFillRate;
    const netRate = fillRate - lane.drainRate;
    lane.level += netRate * dt;

    if (lane.level >= 1) {
      lane.level = 1;
      lane.overflowFlash = 0.25;
    } else if (lane.level <= 0) {
      lane.level = 0;
    }

    // Spawn animated water-drip particles from siphon nozzle into vessel
    if (lane.siphon > 0.04) {
      const interval = Math.max(0.08, 0.55 - lane.siphon * 0.44);
      lane.dripTimer += dt;
      if (lane.dripTimer >= interval) {
        lane.dripTimer = 0;
        const surfaceY = lane.y + VESSEL_H / 2 - lane.level * VESSEL_H;
        state.drips.push({
          x: VESSEL_X + (Math.random() - 0.5) * 6,
          y: lane.y - VESSEL_H / 2 - 26,
          vy: 170 + lane.siphon * 110,
          targetY: surfaceY,
          radius: 2.5 + lane.siphon * 1.8,
        });
        if (lane.index === state.activeLane && Math.random() < 0.35) {
          audio.playDrip();
        }
      }
    }
  }

  // Update falling drip particles
  for (let i = state.drips.length - 1; i >= 0; i--) {
    const d = state.drips[i];
    d.y += d.vy * dt;
    d.vy += 260 * dt;
    if (d.y >= d.targetY) {
      state.drips.splice(i, 1);
    }
  }
}
