import { MAX_PLATFORM_TILT } from './state.js';

export function createPlatform({
  id,
  x,
  y,
  w,
  h = 18,
  tilting = false,
  nodeId = null,
  tilt = 0
}) {
  return {
    id,
    x,
    y,
    w,
    h,
    tilting,
    nodeId,
    tilt,
    tiltVel: 0,
    stabilized: !tilting
  };
}

export function getPlatformSurfaceY(platform, worldX) {
  const cx = platform.x + platform.w * 0.5;
  const dx = worldX - cx;
  return platform.y + Math.tan(platform.tilt) * dx;
}

export function applyExternalJolt(platforms, gyroNodes, joltCount) {
  const direction = joltCount % 2 === 0 ? 1 : -1;
  for (let i = 0; i < platforms.length; i++) {
    const p = platforms[i];
    if (!p.tilting) continue;
    const node = gyroNodes.find((n) => n.id === p.nodeId);
    const resistance = node && node.stabilized ? 0.25 : 1.0;
    const sign = (i % 2 === 0 ? 1 : -1) * direction;
    p.tiltVel += sign * (0.42 + Math.min(0.22, joltCount * 0.03)) * resistance;
  }
}

export function updatePlatforms(platforms, gyroNodes, dt) {
  for (const p of platforms) {
    if (!p.tilting) continue;
    const node = gyroNodes.find((n) => n.id === p.nodeId);
    if (node && node.stabilized) {
      p.stabilized = true;
      // Gyroscopic stabilization pulls the platform back to level (0 rad)
      p.tilt += (0 - p.tilt) * Math.min(1, 7.5 * dt);
      p.tiltVel *= 0.72;
    } else {
      p.stabilized = false;
      const alignment = node ? node.alignment : 0;
      // Unstabilized platforms drift slightly based on misalignment
      const driftTorque = (1 - alignment) * 0.18 * (p.tilt >= 0 ? 1 : -1);
      p.tiltVel += driftTorque * dt;
      p.tilt += p.tiltVel * dt;
      p.tiltVel *= 0.96;
      if (p.tilt > MAX_PLATFORM_TILT) {
        p.tilt = MAX_PLATFORM_TILT;
        p.tiltVel = 0;
      } else if (p.tilt < -MAX_PLATFORM_TILT) {
        p.tilt = -MAX_PLATFORM_TILT;
        p.tiltVel = 0;
      }
    }
  }
}
