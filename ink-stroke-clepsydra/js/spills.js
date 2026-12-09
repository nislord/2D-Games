import { LEVELS } from './levels.js';
import { state } from './state.js';

export const SPILL_ROUTE_X = 565;

export function updateSpills(dt) {
  const cfg = LEVELS[state.levelId] || LEVELS[1];
  if (!cfg.spillsEnabled) {
    state.spills = [];
    return;
  }

  if (state.spills.length !== state.lanes.length) {
    state.spills = state.lanes.map((lane) => ({
      laneIndex: lane.index,
      x: SPILL_ROUTE_X,
      y: lane.y - 95,
      radius: 34,
      blocking: false,
      wobble: 0,
    }));
  }

  for (let i = 0; i < state.spills.length; i++) {
    const spill = state.spills[i];
    const lane = state.lanes[i];
    const period = lane.spillCyclePeriod || 6.4;
    const phase = (state.elapsed + lane.spillPhase) * ((Math.PI * 2) / period);
    const sweep = Math.sin(phase); // -1 to +1

    spill.x = SPILL_ROUTE_X + Math.cos(phase * 0.5) * 42;
    spill.y = lane.y + sweep * 86;
    spill.wobble = state.elapsed * 4 + i * 1.7;
    spill.blocking = Math.abs(spill.y - lane.y) < spill.radius + 16;
  }
}

export function isRouteBlockedBySpill(laneIndex) {
  const spill = state.spills.find((s) => s.laneIndex === laneIndex);
  return Boolean(spill && spill.blocking);
}

export function checkProjectileSpillCollision(proj) {
  for (const spill of state.spills) {
    if (spill.laneIndex !== proj.laneIndex) continue;
    const dx = proj.x - spill.x;
    const dy = proj.y - spill.y;
    const hitDist = proj.radius + spill.radius * 0.88;
    if (dx * dx + dy * dy <= hitDist * hitDist) {
      return spill;
    }
  }
  return null;
}
