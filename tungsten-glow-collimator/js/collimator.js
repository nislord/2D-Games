import {
  PLAY_BOUNDS,
  SLIT_MIN,
  SLIT_MAX,
  SLIT_PARALLEL_THRESHOLD,
  SLIT_NEUTRAL,
  FILAMENT_MAX,
} from './state.js';
import { sfx } from './audio.js';

export function getParallelism(slitWidth) {
  if (slitWidth <= SLIT_PARALLEL_THRESHOLD) return 1;
  const t = (slitWidth - SLIT_PARALLEL_THRESHOLD) / (SLIT_MAX - SLIT_PARALLEL_THRESHOLD);
  return Math.max(0.15, 1 - t * 0.85);
}

export function getBeamSpreadAngle(slitWidth) {
  if (slitWidth <= SLIT_PARALLEL_THRESHOLD) return 0;
  const t = (slitWidth - SLIT_PARALLEL_THRESHOLD) / (SLIT_MAX - SLIT_PARALLEL_THRESHOLD);
  return t * 0.24; // up to ~13.7 degrees divergence per outer ray
}

export function adjustCollimatorSlit(collimator, delta) {
  if (!collimator) return;
  const prev = collimator.slitWidth;
  collimator.slitWidth = Math.max(SLIT_MIN, Math.min(SLIT_MAX, collimator.slitWidth + delta));
  if (Math.abs(collimator.slitWidth - prev) > 0.05) {
    sfx.playSlitAdjust(delta < 0);
  }
}

export function clampCollimatorPosition(c) {
  const minX = c.minX ?? PLAY_BOUNDS.left + 32;
  const maxX = c.maxX ?? PLAY_BOUNDS.right - 32;
  const minY = c.minY ?? PLAY_BOUNDS.top + 32;
  const maxY = c.maxY ?? PLAY_BOUNDS.bottom - 32;
  c.x = Math.max(minX, Math.min(maxX, c.x));
  c.y = Math.max(minY, Math.min(maxY, c.y));
}

export function updateCollimators(state, dt) {
  const active = state.collimators[state.selectedCollimatorIndex];
  if (active) {
    const moveSpeed = 230;
    const rotSpeed = 1.85;
    const slitSpeed = 34;

    let dx = 0;
    let dy = 0;
    if (state.keys['KeyA'] || state.keys['ArrowLeft']) dx -= 1;
    if (state.keys['KeyD'] || state.keys['ArrowRight']) dx += 1;
    if (state.keys['KeyW'] || state.keys['ArrowUp']) dy -= 1;
    if (state.keys['KeyS'] || state.keys['ArrowDown']) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      active.x += (dx / len) * moveSpeed * dt;
      active.y += (dy / len) * moveSpeed * dt;
      clampCollimatorPosition(active);
    }

    if (state.keys['KeyZ'] || state.keys['KeyJ']) {
      active.angle -= rotSpeed * dt;
    }
    if (state.keys['KeyC'] || state.keys['KeyL']) {
      active.angle += rotSpeed * dt;
    }

    if (state.keys['KeyQ']) {
      adjustCollimatorSlit(active, -slitSpeed * dt);
    }
    if (state.keys['KeyE']) {
      adjustCollimatorSlit(active, slitSpeed * dt);
    }
  }

  // Narrow-driven resource management
  let netDrain = -3.8; // gentle baseline cathode recovery
  for (const c of state.collimators) {
    if (c.slitWidth < SLIT_NEUTRAL) {
      netDrain += (SLIT_NEUTRAL - c.slitWidth) * 0.34;
    } else {
      netDrain -= (c.slitWidth - SLIT_NEUTRAL) * 0.32;
    }
    c.glowIntensity = 0.45 + 0.55 * getParallelism(c.slitWidth);
  }

  state.filamentPower = Math.max(0, Math.min(FILAMENT_MAX, state.filamentPower - netDrain * dt));

  // Auto-relax slit if filament power is depleted
  if (state.filamentPower <= 0.5) {
    for (const c of state.collimators) {
      if (c.slitWidth < SLIT_NEUTRAL) {
        c.slitWidth = Math.min(SLIT_NEUTRAL, c.slitWidth + 24 * dt);
      }
    }
  }
}
