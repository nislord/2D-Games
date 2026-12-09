import { CHAMBER_HEAT_MAX, createInitialState } from './state.js';
import { sfx } from './audio.js';
import { loadLevel } from './levels.js';
import { updateCollimators } from './collimator.js';
import { castAllRays, updateSparks } from './physics.js';
import { updateAnodes } from './anodes.js';
import { updateApertures } from './apertures.js';
import { initAmbientMotes, updateAmbientMotes, renderScene } from './renderer.js';
import { drawHUD } from './hud.js';
import { attachInput } from './input.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const btnLevel1 = document.getElementById('btn-level-1');
const btnLevel2 = document.getElementById('btn-level-2');
const btnSound = document.getElementById('btn-sound');
const btnRestart = document.getElementById('btn-restart');

const overlay = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const btnStart = document.getElementById('btn-start');
const btnNext = document.getElementById('btn-next');
const statusHint = document.getElementById('status-hint');

const state = createInitialState();
initAmbientMotes(state);
loadLevel(state, 1);

function syncLevelButtons() {
  btnLevel1.classList.toggle('active', state.level === 1);
  btnLevel2.classList.toggle('active', state.level === 2);
  statusHint.textContent = state.statusHint;
}

function showOverlay(kicker, title, desc, startLabel, showNext) {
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

function startLevel(levelNum) {
  loadLevel(state, levelNum);
  state.mode = 'playing';
  syncLevelButtons();
  hideOverlay();
  sfx.ensureCtx();
}

function restartCurrentLevel() {
  startLevel(state.level);
}

function triggerWin() {
  state.mode = 'won';
  sfx.playWin();
  if (state.level === 1) {
    showOverlay(
      'LEVEL 1 COMPLETE',
      'APERTURES ALIGNED',
      'Parallel rays successfully rebounded into every target aperture! Ready for the multi-node chamber with active overheating glass anodes?',
      'Replay Level 1',
      true
    );
  } else {
    showOverlay(
      'ALL STAGES COMPLETE',
      'VACUUM LAB MASTERED',
      'You balanced tungsten-glow filament power, dodged active overheating glass anodes, and aligned all multi-node parallel rays!',
      'Replay Level 2 (Enter)',
      false
    );
  }
}

function triggerLose(reason) {
  state.mode = 'lost';
  state.loseReason = reason;
  sfx.playLose();
  showOverlay(
    'CHAMBER THERMAL OVERLOAD',
    'GLASS ANODE CRITICAL',
    reason,
    'Retry Stage (Enter)',
    false
  );
}

btnLevel1.addEventListener('click', () => startLevel(1));
btnLevel2.addEventListener('click', () => startLevel(2));
btnRestart.addEventListener('click', () => restartCurrentLevel());

btnSound.addEventListener('click', () => {
  state.soundEnabled = !state.soundEnabled;
  sfx.enabled = state.soundEnabled;
  btnSound.textContent = state.soundEnabled ? 'SFX: ON' : 'SFX: OFF';
  btnSound.setAttribute('aria-pressed', String(state.soundEnabled));
});

btnStart.addEventListener('click', () => {
  startLevel(state.level);
});

btnNext.addEventListener('click', () => {
  startLevel(2);
});

attachInput(canvas, state, {
  onRestart: () => restartCurrentLevel(),
  onStartOrRetry: () => startLevel(state.level),
  onNextOrReplay: () => startLevel(state.level === 1 ? 2 : 2),
});

function updateLiveStatusHint() {
  if (state.mode !== 'playing') return;
  const active = state.collimators[state.selectedCollimatorIndex];
  if (!active) return;

  if (state.overheatWarning) {
    statusHint.textContent = 'ALERT: Beam hitting overheating glass anode — move or re-aim!';
  } else if (state.filamentPower < 20) {
    statusHint.textContent = 'Low filament power! Widen slit (E / Wheel down) to recharge cathode.';
  } else if (active.slitWidth > 20) {
    statusHint.textContent = `${active.id} selected — narrow slit (Q / Wheel up) to focus parallel rays`;
  } else {
    statusHint.textContent = `${active.id} focused (parallel) — rebound off angled bumpers into apertures`;
  }
}

let lastTime = performance.now();

function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  updateAmbientMotes(state, dt);

  if (state.mode === 'playing') {
    state.time += dt;
    updateCollimators(state, dt);
    castAllRays(state, dt);
    updateAnodes(state, dt);
    updateApertures(state, dt);
    updateSparks(state, dt);
    updateLiveStatusHint();

    if (state.chamberHeat >= CHAMBER_HEAT_MAX) {
      triggerLose('Chamber thermal load hit 100% from striking glass anodes. Reposition sooner or widen slit while moving!');
    } else if (state.apertures.length > 0 && state.totalAlignedCount >= state.apertures.length) {
      triggerWin();
    }
  } else {
    // Keep rays rendered subtly on title/end screen
    castAllRays(state, dt);
  }

  renderScene(ctx, state);
  drawHUD(ctx, state);

  requestAnimationFrame(tick);
}

syncLevelButtons();
requestAnimationFrame(tick);
