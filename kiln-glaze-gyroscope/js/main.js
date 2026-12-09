import { createInitialState } from './state.js';
import { LEVELS } from './levels.js';
import { kilnAudio } from './audio.js';
import { applyJoltToGyroNode, precessNode, updateGyroNodes } from './gyroscope.js';
import { applyExternalJolt, updatePlatforms } from './platforms.js';
import { updatePlayer } from './player.js';
import { updateThermalCracks, updateTrailingShadow } from './hazards.js';
import {
  drawExitGate,
  drawGyroNodes,
  drawGyroTethers,
  drawKilnBackground,
  drawParticles,
  drawPlatforms,
  drawPlayer,
  drawSeals,
  drawThermalCracks,
  drawTrailingShadow,
  spawnParticles,
  updateParticles
} from './renderer.js';
import { drawHUD } from './hud.js';
import { createInputController } from './input.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const overlayEl = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const btnStart = document.getElementById('btn-start');
const btnNext = document.getElementById('btn-next');
const btnRestart = document.getElementById('btn-restart');
const btnSound = document.getElementById('btn-sound');
const btnLevel1 = document.getElementById('btn-level-1');
const btnLevel2 = document.getElementById('btn-level-2');
const statusHint = document.getElementById('status-hint');

let state = createInitialState(0);

function loadLevel(levelIndex, autoPlay = false) {
  const levelConfig = LEVELS[levelIndex];
  const prevSound = state.soundEnabled;
  state = createInitialState(levelIndex);
  state.soundEnabled = prevSound;
  state.joltInterval = levelConfig.joltInterval;
  state.joltTimer = levelConfig.joltInterval;

  const built = levelConfig.build();
  state.player = built.player;
  state.gyroNodes = built.gyroNodes;
  state.platforms = built.platforms;
  state.seals = built.seals;
  state.totalSeals = built.seals.length;
  state.thermalCracks = built.thermalCracks;
  state.exitGate = built.exitGate;

  btnLevel1.classList.toggle('active', levelIndex === 0);
  btnLevel2.classList.toggle('active', levelIndex === 1);
  statusHint.textContent = levelConfig.subtitle;

  if (autoPlay) {
    state.phase = 'playing';
    overlayEl.classList.remove('visible');
  } else {
    showTitleOverlay(levelConfig);
  }
}

function showTitleOverlay(levelConfig) {
  state.phase = 'title';
  overlayKicker.textContent = `POTTERY KILN • LEVEL ${levelConfig.id}`;
  overlayTitle.textContent = levelConfig.name.toUpperCase();
  overlayDesc.textContent =
    levelConfig.id === 1
      ? 'Learn to precess gimbal rings inside the two-node gyroscope to stabilize tilting platforms against external jolts. Thermal crack lines are dormant in this chamber.'
      : 'High-pressure finale: stabilize tilting platforms against external jolts while moving thermal crack lines and a 3-second trailing shadow hazard pursue you!';
  btnStart.textContent = 'Enter Chamber';
  btnStart.classList.remove('hidden');
  btnNext.classList.add('hidden');
  overlayEl.classList.add('visible');
}

function showEndOverlay(won, reason = '') {
  state.phase = won ? 'won' : 'lost';
  const isFinalLevel = state.levelIndex >= LEVELS.length - 1;

  overlayKicker.textContent = won ? 'CHAMBER STABILIZED' : 'KILN FAILURE';
  overlayTitle.textContent = won
    ? isFinalLevel
      ? 'KILN MASTERED!'
      : 'LEVEL 1 COMPLETE!'
    : 'CHAMBER OVERWHELMED';
  overlayDesc.textContent = won
    ? `You stabilized the kiln-glaze gyroscope in ${state.elapsed.toFixed(1)}s with Score ${state.score}!`
    : reason;

  btnStart.textContent = 'Retry Level (R)';
  btnStart.classList.remove('hidden');
  if (won && !isFinalLevel) {
    btnNext.classList.remove('hidden');
  } else {
    btnNext.classList.add('hidden');
  }
  overlayEl.classList.add('visible');
}

const input = createInputController(canvas, () => state, {
  onRestart: () => loadLevel(state.levelIndex, true)
});

btnStart.addEventListener('click', () => {
  if (state.phase === 'title') {
    state.phase = 'playing';
    overlayEl.classList.remove('visible');
  } else {
    loadLevel(state.levelIndex, true);
  }
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Enter' && state.phase !== 'playing') {
    btnStart.click();
  }
});

btnNext.addEventListener('click', () => {
  const nextIdx = Math.min(LEVELS.length - 1, state.levelIndex + 1);
  loadLevel(nextIdx, true);
});

btnRestart.addEventListener('click', () => loadLevel(state.levelIndex, true));
btnLevel1.addEventListener('click', () => loadLevel(0, false));
btnLevel2.addEventListener('click', () => loadLevel(1, false));

btnSound.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  kilnAudio.enabled = state.soundEnabled;
  btnSound.textContent = state.soundEnabled ? 'SFX: ON' : 'SFX: OFF';
  btnSound.setAttribute('aria-pressed', String(state.soundEnabled));
});

function damagePlayer(reasonIfDead) {
  const p = state.player;
  if (!p || p.invulnTimer > 0) return;
  p.hp -= 1;
  p.invulnTimer = 1.15;
  state.shakeIntensity = 9;
  spawnParticles(state.particles, p.x + p.w * 0.5, p.y + p.h * 0.5, '#ff4d6d', 16);
  kilnAudio.playLose();
  if (p.hp <= 0) {
    showEndOverlay(false, reasonIfDead);
  }
}

function update(dt) {
  if (state.phase !== 'playing') return;
  const levelConfig = LEVELS[state.levelIndex];
  state.elapsed += dt;
  state.shakeIntensity = Math.max(0, state.shakeIntensity - 26 * dt);

  // Gimbal precession via keyboard
  const activeNode = state.gyroNodes[state.selectedNodeIndex];
  if (activeNode) {
    if (input.precessLeft) {
      precessNode(activeNode, -1, dt);
    } else if (input.precessRight) {
      precessNode(activeNode, 1, dt);
    }
  }

  // External Jolt countdown & trigger
  state.joltTimer -= dt;
  if (state.joltTimer <= 0) {
    state.joltCount += 1;
    state.joltTimer = state.joltInterval;
    state.shakeIntensity = 12;
    kilnAudio.playJolt();

    applyExternalJolt(state.platforms, state.gyroNodes, state.joltCount);
    state.gyroNodes.forEach((node, idx) => {
      const shift = (idx % 2 === 0 ? 1 : -1) * (0.45 + (state.joltCount % 3) * 0.15);
      applyJoltToGyroNode(node, shift);
    });
  }

  updateGyroNodes(state.gyroNodes, dt);
  updatePlatforms(state.platforms, state.gyroNodes, dt);

  const fellInEmbers = updatePlayer(state.player, input, state.platforms, state.elapsed, dt);
  if (fellInEmbers) {
    kilnAudio.playLose();
    showEndOverlay(false, 'You fell into the molten kiln embers!');
    return;
  }

  // Glaze seal collection
  const px = state.player.x + state.player.w * 0.5;
  const py = state.player.y + state.player.h * 0.5;
  for (const s of state.seals) {
    if (!s.collected && Math.hypot(px - s.x, py - s.y) < s.r + 18) {
      s.collected = true;
      state.sealsCollected += 1;
      state.score += 250;
      spawnParticles(state.particles, s.x, s.y, '#ffd166', 14);
      kilnAudio.playSeal();
    }
  }

  // Level 2 hazards: moving thermal crack lines + 3s trailing shadow
  if (levelConfig.hasThermalCracks) {
    const crackRes = updateThermalCracks(state, dt);
    if (crackRes.overwhelmed) {
      kilnAudio.playLose();
      showEndOverlay(false, 'Thermal crack lines overwhelmed the kiln chamber!');
      return;
    }
    if (crackRes.hitPlayer) {
      damagePlayer('Scorched by moving thermal crack lines!');
      if (state.phase !== 'playing') return;
    }
  }

  if (levelConfig.hasTrailingShadow) {
    const shadowHit = updateTrailingShadow(state);
    if (shadowHit) {
      damagePlayer('Caught by the 3-second trailing shadow hazard!');
      if (state.phase !== 'playing') return;
    }
  }

  // Unlock exit gate when all seals collected AND all gyro nodes stabilized
  const allNodesStable = state.gyroNodes.every((n) => n.stabilized);
  state.exitGate.unlocked = state.sealsCollected >= state.totalSeals && allNodesStable;

  if (state.exitGate.unlocked) {
    const g = state.exitGate;
    if (
      px >= g.x &&
      px <= g.x + g.w &&
      py >= g.y &&
      py <= g.y + g.h
    ) {
      state.score += Math.max(100, Math.round(600 - state.elapsed * 8));
      kilnAudio.playWin();
      showEndOverlay(true);
      return;
    }
  }

  updateParticles(state.particles, dt);
}

function render() {
  const levelConfig = LEVELS[state.levelIndex];
  ctx.save();
  if (state.shakeIntensity > 0.2) {
    const sx = (Math.random() - 0.5) * state.shakeIntensity;
    const sy = (Math.random() - 0.5) * state.shakeIntensity;
    ctx.translate(sx, sy);
  }

  drawKilnBackground(ctx, state);
  drawGyroTethers(ctx, state.gyroNodes, state.platforms);
  drawExitGate(ctx, state.exitGate, state.elapsed);
  drawPlatforms(ctx, state.platforms);
  drawSeals(ctx, state.seals, state.elapsed);
  drawThermalCracks(ctx, state.thermalCracks, state.elapsed);
  drawTrailingShadow(ctx, state.shadowHazard, state.elapsed);
  drawGyroNodes(ctx, state.gyroNodes, state.selectedNodeIndex);
  drawPlayer(ctx, state.player);
  drawParticles(ctx, state.particles);
  ctx.restore();

  drawHUD(ctx, state, levelConfig);
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

loadLevel(0, false);
requestAnimationFrame(loop);
