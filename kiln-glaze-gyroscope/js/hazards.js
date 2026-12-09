import { SHADOW_DELAY_SECONDS, THERMAL_OVERWHELM_LIMIT } from './state.js';

function distPointToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return Math.hypot(px - projX, py - projY);
}

export function getCrackEndpoints(crack) {
  const half = crack.len * 0.5;
  const cos = Math.cos(crack.angle);
  const sin = Math.sin(crack.angle);
  return {
    x1: crack.x - cos * half,
    y1: crack.y - sin * half,
    x2: crack.x + cos * half,
    y2: crack.y + sin * half
  };
}

export function updateThermalCracks(state, dt) {
  const { thermalCracks, player, gyroNodes } = state;
  if (!thermalCracks || thermalCracks.length === 0) {
    return { hitPlayer: false, overwhelmed: false };
  }

  let hitPlayer = false;
  const px = player.x + player.w * 0.5;
  const py = player.y + player.h * 0.5;

  for (const c of thermalCracks) {
    if (!c.active) continue;
    c.x += c.vx * dt;
    c.y += c.vy * dt;

    if (c.minX !== undefined && c.x < c.minX) {
      c.x = c.minX;
      c.vx = Math.abs(c.vx);
    } else if (c.maxX !== undefined && c.x > c.maxX) {
      c.x = c.maxX;
      c.vx = -Math.abs(c.vx);
    }

    if (c.minY !== undefined && c.y < c.minY) {
      c.y = c.minY;
      c.vy = Math.abs(c.vy);
    } else if (c.maxY !== undefined && c.y > c.maxY) {
      c.y = c.maxY;
      c.vy = -Math.abs(c.vy);
    }

    const { x1, y1, x2, y2 } = getCrackEndpoints(c);
    const d = distPointToSegment(px, py, x1, y1, x2, y2);
    if (d < 16 && player.invulnTimer <= 0) {
      hitPlayer = true;
    }
  }

  // Thermal crack overwhelm rises faster when gyroscope nodes are unstabilized
  const stabilizedCount = gyroNodes.filter((n) => n.stabilized).length;
  const unstabilizedRatio = gyroNodes.length
    ? (gyroNodes.length - stabilizedCount) / gyroNodes.length
    : 0;
  const overwhelmRate = 1.25 + unstabilizedRatio * 2.6;
  state.thermalOverwhelm = Math.min(
    THERMAL_OVERWHELM_LIMIT,
    state.thermalOverwhelm + overwhelmRate * dt
  );

  return {
    hitPlayer,
    overwhelmed: state.thermalOverwhelm >= THERMAL_OVERWHELM_LIMIT
  };
}

export function updateTrailingShadow(state) {
  const { player, elapsed } = state;
  if (elapsed < SHADOW_DELAY_SECONDS || player.pathHistory.length === 0) {
    state.shadowActive = false;
    state.shadowHazard = null;
    return false;
  }

  const targetTime = elapsed - SHADOW_DELAY_SECONDS;
  let sample = player.pathHistory[0];
  for (let i = 0; i < player.pathHistory.length; i++) {
    const entry = player.pathHistory[i];
    if (entry.t <= targetTime) {
      sample = entry;
    } else {
      break;
    }
  }

  state.shadowActive = true;
  state.shadowHazard = {
    x: sample.x,
    y: sample.y,
    w: player.w,
    h: player.h,
    trail: player.pathHistory.filter((p) => p.t <= targetTime).slice(-14)
  };

  if (player.invulnTimer > 0) return false;

  const dx = (player.x + player.w * 0.5) - (sample.x + player.w * 0.5);
  const dy = (player.y + player.h * 0.5) - (sample.y + player.h * 0.5);
  return Math.hypot(dx, dy) < 22;
}
