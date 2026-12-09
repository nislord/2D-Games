import { audio } from './audio.js';
import { isLaneInTargetBand, VESSEL_X } from './clepsydra.js';
import { LEVELS } from './levels.js';
import { addPressure, relievePressure } from './pressure.js';
import { checkProjectileSpillCollision, isRouteBlockedBySpill } from './spills.js';
import { state } from './state.js';

export const GATE_X = 770;
export const GATE_W = 54;
export const GATE_H = 104;

export function spawnBurstParticles(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const speed = 55 + Math.random() * 145;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
      radius: 3 + Math.random() * 4,
      color,
    });
  }
}

export function triggerGateOpen(laneIndex) {
  if (state.mode !== 'playing') return;
  const lane = state.lanes[laneIndex];
  const cfg = LEVELS[state.levelId] || LEVELS[1];
  if (!lane || lane.gateCooldown > 0) return;

  lane.gateCooldown = 0.45;

  if (!isLaneInTargetBand(lane)) {
    lane.gateFlash = 0.35;
    state.misfires += 1;
    addPressure(cfg.pressurePenaltyMisfire);
    audio.playMisfire();
    spawnBurstParticles(VESSEL_X + 40, lane.y, '#c8372d', 10);
    state.statusMessage = `${lane.label}: Vessel level off-target! Pressure +${cfg.pressurePenaltyMisfire}%`;
    state.statusColor = '#c8372d';
    return;
  }

  if (isRouteBlockedBySpill(laneIndex)) {
    state.statusMessage = `${lane.label}: Blotting ink spill on route — timing risky!`;
    state.statusColor = '#d98a2b';
  }

  // Launch seal projectile from vessel toward gate aperture
  state.projectiles.push({
    laneIndex,
    x: VESSEL_X + 46,
    y: lane.y,
    vx: 560,
    radius: 13,
  });
  lane.gateFlash = 0.25;
}

export function updateGates(dt) {
  const cfg = LEVELS[state.levelId] || LEVELS[1];

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const proj = state.projectiles[i];
    proj.x += proj.vx * dt;

    // Sprite collision with blotting ink spill
    const hitSpill = checkProjectileSpillCollision(proj);
    if (hitSpill) {
      state.projectiles.splice(i, 1);
      state.misfires += 1;
      addPressure(cfg.pressurePenaltyMisfire);
      audio.playMisfire();
      spawnBurstParticles(proj.x, proj.y, '#1b1713', 16);
      state.statusMessage = 'Blotting ink spill intercepted the seal! Pressure spiked!';
      state.statusColor = '#c8372d';
      continue;
    }

    // Sprite collision with gate aperture
    if (proj.x + proj.radius >= GATE_X - 6) {
      state.projectiles.splice(i, 1);
      state.sealsCleared += 1;
      relievePressure(cfg.pressureReliefOnSeal);
      audio.playGateSuccess();
      spawnBurstParticles(GATE_X + 10, proj.y, '#1e8472', 18);
      state.sealStamps.push({
        x: GATE_X + 64,
        y: proj.y + (Math.random() - 0.5) * 18,
        life: 1.1,
      });
      state.statusMessage = `Gate seal matched! (${state.sealsCleared}/${state.targetSeals}) Pressure -${cfg.pressureReliefOnSeal}%`;
      state.statusColor = '#1e8472';
    }
  }

  // Update burst particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    p.life -= dt;
    if (p.life <= 0) {
      state.particles.splice(i, 1);
    }
  }

  // Update seal stamps
  for (let i = state.sealStamps.length - 1; i >= 0; i--) {
    state.sealStamps[i].life -= dt;
    if (state.sealStamps[i].life <= 0) {
      state.sealStamps.splice(i, 1);
    }
  }
}
