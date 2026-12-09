import { PLAY_BOUNDS, MAX_BOUNCES } from './state.js';
import { getBeamSpreadAngle, getParallelism } from './collimator.js';

function intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const denom = dx * vy - dy * vx;
  if (Math.abs(denom) < 1e-7) return null;

  const qpx = x1 - ox;
  const qpy = y1 - oy;
  const t = (qpx * vy - qpy * vx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;

  if (t > 0.5 && u >= 0 && u <= 1) {
    const len = Math.hypot(vx, vy) || 1;
    let nx = -vy / len;
    let ny = vx / len;
    if (dx * nx + dy * ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    return { t, x: ox + dx * t, y: oy + dy * t, nx, ny };
  }
  return null;
}

function intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / 2;
  const t2 = (-b + sqrtDisc) / 2;
  const t = t1 > 0.5 ? t1 : t2 > 0.5 ? t2 : -1;
  if (t <= 0.5) return null;

  return { t, x: ox + dx * t, y: oy + dy * t };
}

function intersectPlayBounds(ox, oy, dx, dy) {
  let bestT = 2000;
  if (dx > 1e-6) bestT = Math.min(bestT, (PLAY_BOUNDS.right - ox) / dx);
  if (dx < -1e-6) bestT = Math.min(bestT, (PLAY_BOUNDS.left - ox) / dx);
  if (dy > 1e-6) bestT = Math.min(bestT, (PLAY_BOUNDS.bottom - oy) / dy);
  if (dy < -1e-6) bestT = Math.min(bestT, (PLAY_BOUNDS.top - oy) / dy);
  return {
    t: Math.max(1, bestT),
    x: ox + dx * Math.max(1, bestT),
    y: oy + dy * Math.max(1, bestT),
  };
}

export function spawnSpark(state, x, y, color, count = 2) {
  if (state.sparks.length > 140) return;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 25 + Math.random() * 65;
    state.sparks.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.25 + Math.random() * 0.22,
      maxLife: 0.45,
      color,
      size: 1.5 + Math.random() * 2,
    });
  }
}

export function updateSparks(state, dt) {
  for (let i = state.sparks.length - 1; i >= 0; i--) {
    const p = state.sparks[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) {
      state.sparks.splice(i, 1);
    }
  }
}

export function castAllRays(state, dt) {
  state.rays = [];

  for (const a of state.anodes) {
    a.hitRays = 0;
  }
  for (const ap of state.apertures) {
    ap.indirectRays = 0;
    ap.directBlocked = false;
    ap.parallelQuality = 0;
  }

  for (let cIdx = 0; cIdx < state.collimators.length; cIdx++) {
    const col = state.collimators[cIdx];
    const parallelism = getParallelism(col.slitWidth);
    const spread = getBeamSpreadAngle(col.slitWidth);
    const perpX = -Math.sin(col.angle);
    const perpY = Math.cos(col.angle);
    const halfOffset = Math.max(3, col.slitWidth * 0.32);

    const offsets = [-1, 0, 1];
    for (const slot of offsets) {
      let ox = col.x + Math.cos(col.angle) * 20 + perpX * slot * halfOffset;
      let oy = col.y + Math.sin(col.angle) * 20 + perpY * slot * halfOffset;
      const rayAngle = col.angle + slot * spread;
      let dx = Math.cos(rayAngle);
      let dy = Math.sin(rayAngle);

      let bounces = 0;
      for (let step = 0; step <= MAX_BOUNCES; step++) {
        const boundHit = intersectPlayBounds(ox, oy, dx, dy);
        let best = { type: 'bound', t: boundHit.t, x: boundHit.x, y: boundHit.y };

        // Check angled bumper walls
        for (const b of state.bumpers) {
          const hit = intersectRaySegment(ox, oy, dx, dy, b.x1, b.y1, b.x2, b.y2);
          if (hit && hit.t < best.t) {
            best = { type: 'bumper', obj: b, ...hit };
          }
        }

        // Check opaque baffles
        for (const bf of state.baffles) {
          const hit = intersectRaySegment(ox, oy, dx, dy, bf.x1, bf.y1, bf.x2, bf.y2);
          if (hit && hit.t < best.t) {
            best = { type: 'baffle', obj: bf, ...hit };
          }
        }

        // Check glass anodes
        for (const an of state.anodes) {
          const hit = intersectRayCircle(ox, oy, dx, dy, an.x, an.y, an.radius);
          if (hit && hit.t < best.t) {
            best = { type: 'anode', obj: an, ...hit };
          }
        }

        // Check target apertures
        for (const ap of state.apertures) {
          const hit = intersectRayCircle(ox, oy, dx, dy, ap.x, ap.y, ap.radius);
          if (hit && hit.t < best.t) {
            best = { type: 'aperture', obj: ap, ...hit };
          }
        }

        state.rays.push({
          x1: ox,
          y1: oy,
          x2: best.x,
          y2: best.y,
          bounces,
          parallelism,
          collimatorIndex: cIdx,
          isParallel: spread === 0,
        });

        if (best.type === 'bumper') {
          bounces += 1;
          best.obj.flash = 0.25;
          const dot = dx * best.nx + dy * best.ny;
          dx = dx - 2 * dot * best.nx;
          dy = dy - 2 * dot * best.ny;
          const norm = Math.hypot(dx, dy) || 1;
          dx /= norm;
          dy /= norm;
          ox = best.x + dx * 0.8;
          oy = best.y + dy * 0.8;
          if (Math.random() < 4 * dt) {
            spawnSpark(state, best.x, best.y, '#ffd166', 1);
          }
          continue;
        }

        if (best.type === 'anode') {
          best.obj.hitRays += 1;
          if (Math.random() < 8 * dt) {
            spawnSpark(state, best.x, best.y, '#ff4769', 1);
          }
        } else if (best.type === 'aperture') {
          if (bounces >= 1) {
            best.obj.indirectRays += 1;
            best.obj.parallelQuality = Math.max(best.obj.parallelQuality, parallelism);
            if (Math.random() < 6 * dt) {
              spawnSpark(state, best.x, best.y, '#5ce1e6', 1);
            }
          } else {
            best.obj.directBlocked = true;
            state.directHitBlockedFlash = 0.35;
          }
        }
        break;
      }
    }
  }

  // Decay bumper flashes & flashes
  for (const b of state.bumpers) {
    if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
  }
  if (state.directHitBlockedFlash > 0) {
    state.directHitBlockedFlash = Math.max(0, state.directHitBlockedFlash - dt);
  }
  if (state.anodeHitFlash > 0) {
    state.anodeHitFlash = Math.max(0, state.anodeHitFlash - dt);
  }
}
