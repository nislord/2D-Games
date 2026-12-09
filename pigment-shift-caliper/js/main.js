import { createInitialState } from './state.js';
import { LEVELS, loadLevel } from './levels.js';
import { sound } from './audio.js';
import { updateCalipers } from './caliper.js';
import { updateTides } from './tides.js';
import { updateParts } from './parts.js';
import { updatePredators } from './predators.js';
import { renderScene } from './renderer.js';
import { renderHud } from './hud.js';
import { setupInput, processContinuousInput } from './input.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const overlay = document.getElementById('overlay');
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

const state = createInitialState(0);
let currentLevelCfg = loadLevel(state, 0);

function updateLevelButtons() {
  btnLevel1.classList.toggle('active', state.levelIndex === 0);
  btnLevel2.classList.toggle('active', state.levelIndex === 1);
  statusHint.textContent = currentLevelCfg.hint;
}

function showOverlay(kicker, title, desc, showNext = false, startLabel = 'Retry Stage') {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayDesc.textContent = desc;
  btnStart.textContent = startLabel;
  btnNext.classList.toggle('hidden', !showNext);
  overlay.classList.add('visible');
}

function hideOverlay() {
  overlay.classList.remove('visible');
}

function startLevel(idx, autoPlay = true) {
  currentLevelCfg = loadLevel(state, idx);
  updateLevelButtons();
  if (autoPlay) {
    state.mode = 'playing';
    hideOverlay();
  } else {
    state.mode = 'title';
    showOverlay(
      currentLevelCfg.kicker,
      currentLevelCfg.name.toUpperCase(),
      'Match incoming part pigment and exact width tolerance. Freeze caliper adjustments whenever camouflage predator eyes open!',
      false,
      'Enter Jungle Vines'
    );
  }
}

function restartCurrentLevel() {
  startLevel(state.levelIndex, true);
}

function handleStartOrNext() {
  if (state.mode === 'won' && state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1, true);
  } else {
    restartCurrentLevel();
  }
}

btnStart.addEventListener('click', () => {
  sound.ensureContext();
  restartCurrentLevel();
});

btnNext.addEventListener('click', () => {
  sound.ensureContext();
  if (state.levelIndex < LEVELS.length - 1) {
    startLevel(state.levelIndex + 1, true);
  }
});

btnRestart.addEventListener('click', () => {
  sound.ensureContext();
  restartCurrentLevel();
});

btnLevel1.addEventListener('click', () => {
  sound.ensureContext();
  startLevel(0, true);
});

btnLevel2.addEventListener('click', () => {
  sound.ensureContext();
  startLevel(1, true);
});

btnSound.addEventListener('click', () => {
  const next = !sound.enabled;
  sound.setEnabled(next);
  btnSound.textContent = next ? 'SFX: ON' : 'SFX: OFF';
  btnSound.setAttribute('aria-pressed', String(next));
});

setupInput(canvas, state, restartCurrentLevel, handleStartOrNext);
updateLevelButtons();

function updateEffects(dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.y -= 28 * dt;
    ft.life -= dt;
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }
}

function checkWinLose() {
  if (state.sortedCount >= state.targetCount) {
    state.mode = 'won';
    sound.playWin();
    const hasNext = state.levelIndex < LEVELS.length - 1;
    showOverlay(
      hasNext ? 'STAGE CLEARED' : 'ALL STAGES MASTERED',
      hasNext ? 'LEVEL 1 COMPLETE!' : 'CHROMATIC VINES MASTERED!',
      `Sorted ${state.sortedCount} parts with a best streak of ${state.bestStreak} and score ${state.score}.`,
      hasNext,
      'Play Again'
    );
  } else if (state.overwhelm >= 100) {
    state.mode = 'lost';
    state.loseReason = 'Camouflage predator eyes overwhelmed the stage!';
    sound.playLose();
    showOverlay('PREDATOR OVERWHELM', 'STAGE OVERWHELMED', state.loseReason, false, 'Instant Retry (R)');
  } else if (state.missedCount >= state.maxMissed) {
    state.mode = 'lost';
    state.loseReason = `Too many mis-sorted parts (${state.missedCount}/${state.maxMissed}) jammed the vine network.`;
    sound.playLose();
    showOverlay('CALIBRATION FAILED', 'VINE NETWORK JAMMED', state.loseReason, false, 'Instant Retry (R)');
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  state.time += dt;

  if (state.mode === 'playing') {
    processContinuousInput(state, dt);
    updateCalipers(state, dt);
    updateTides(state, dt);
    updateParts(state, currentLevelCfg, dt);
    updatePredators(state, dt);
    updateEffects(dt);
    checkWinLose();
    state.isAdjustingThisFrame = false;

    const anyWatching = state.predators.some((eye) => eye.state === 'open');
    if (anyWatching) {
      statusHint.textContent = 'WARNING: Predator eye OPEN — pause caliper adjustments!';
    } else if (state.tide.telegraphActive) {
      statusHint.textContent = `TIDE SHIFTING in ${state.tide.telegraphRemaining.toFixed(1)}s — prepare for reversal!`;
    } else {
      statusHint.textContent = currentLevelCfg.hint;
    }
  }

  renderScene(ctx, state, currentLevelCfg);
  renderHud(ctx, state, currentLevelCfg);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
