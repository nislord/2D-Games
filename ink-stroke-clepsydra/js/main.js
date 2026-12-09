import { audio } from './audio.js';
import { updateClepsydras } from './clepsydra.js';
import { updateGates } from './gates.js';
import { drawHud } from './hud.js';
import { bindInput, processHeldInput } from './input.js';
import { LEVELS } from './levels.js';
import { updatePressure } from './pressure.js';
import { renderScene } from './renderer.js';
import { updateSpills } from './spills.js';
import { resetStateForLevel, state } from './state.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const overlay = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlay-kicker');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const btnStart = document.getElementById('btn-start');
const btnNext = document.getElementById('btn-next');
const btnLevel1 = document.getElementById('btn-level-1');
const btnLevel2 = document.getElementById('btn-level-2');
const btnSound = document.getElementById('btn-sound');
const btnRestart = document.getElementById('btn-restart');
const statusHint = document.getElementById('status-hint');

let lastTime = performance.now();

function updateLevelButtons() {
  btnLevel1.classList.toggle('active', state.levelId === 1);
  btnLevel2.classList.toggle('active', state.levelId === 2);
}

function showOverlay(kicker, title, desc, showNext = false) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayDesc.textContent = desc;
  btnStart.classList.toggle('hidden', showNext);
  btnNext.classList.toggle('hidden', !showNext);
  overlay.classList.add('visible');
}

function hideOverlay() {
  overlay.classList.remove('visible');
}

function startLevel(levelId, autoPlay = true) {
  resetStateForLevel(levelId);
  updateLevelButtons();
  const cfg = LEVELS[levelId] || LEVELS[1];
  statusHint.textContent = cfg.name;

  if (autoPlay) {
    state.mode = 'playing';
    btnStart.textContent = 'Enter Studio (Enter)';
    hideOverlay();
  } else {
    state.mode = 'title';
    btnStart.textContent = 'Enter Studio (Enter)';
    showOverlay(
      'SCROLL PARCHMENT STUDIO',
      'INK-STROKE CLEPSYDRA',
      'Operate ink-stroke clepsydra rigs across scroll parchment studios. Meter water-drip siphons inside each unit and time gate openings to matching vessel levels without letting the central pressure gauge exceed its critical redline.',
      false
    );
  }
}

function handleWin() {
  state.mode = 'won';
  audio.playWin();
  if (state.levelId === 1) {
    showOverlay(
      'TUTORIAL STUDIO CLEARED',
      'CLEPSYDRA ALIGNED!',
      `All ${state.targetSeals} gate seals matched with ${Math.round(state.pressure)}% pressure. Ready for the Split-Lane Parchment Studio with cycling blotting ink spills?`,
      true
    );
  } else {
    showOverlay(
      'GRAND STUDIO MASTERED',
      'ALL SEALS COMPLETED!',
      `You mastered both split-lane clepsydra rigs under cycling ink spills with ${state.misfires} misfires and ${Math.ceil(state.timeLeft)}s remaining!`,
      false
    );
    btnStart.textContent = 'Play Again (Enter)';
  }
}

function handleLose(reason) {
  state.mode = 'lost';
  audio.playLose();
  showOverlay(
    'STUDIO BREACH',
    'PRESSURE REDLINE EXCEEDED',
    reason,
    false
  );
  btnStart.textContent = 'Retry Level (Enter)';
}

function step(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (state.mode === 'playing') {
    state.elapsed += dt;
    state.timeLeft -= dt;

    processHeldInput(dt);
    updateClepsydras(dt);
    updateSpills(dt);
    updateGates(dt);

    const redlined = updatePressure(dt);
    if (redlined) {
      handleLose('The central pressure gauge exceeded its critical redline! Meter siphons and seal gates sooner.');
    } else if (state.sealsCleared >= state.targetSeals) {
      handleWin();
    } else if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      handleLose('Time expired before all parchment gate seals could be opened.');
    }

    if (state.statusMessage) {
      statusHint.textContent = state.statusMessage;
    }
  }

  renderScene(ctx, drawHud);
  requestAnimationFrame(step);
}

btnStart.addEventListener('click', () => {
  startLevel(state.levelId, true);
});

btnNext.addEventListener('click', () => {
  startLevel(2, true);
});

btnLevel1.addEventListener('click', () => {
  startLevel(1, true);
});

btnLevel2.addEventListener('click', () => {
  startLevel(2, true);
});

btnRestart.addEventListener('click', () => {
  startLevel(state.levelId, true);
});

btnSound.addEventListener('click', () => {
  audio.enabled = !audio.enabled;
  btnSound.textContent = audio.enabled ? 'SFX: ON' : 'SFX: OFF';
  btnSound.setAttribute('aria-pressed', String(audio.enabled));
});

bindInput(canvas, {
  onRestart: () => startLevel(state.levelId, true),
  onStartOrNext: () => {
    if (state.mode === 'won' && state.levelId === 1) {
      startLevel(2, true);
    } else {
      startLevel(state.levelId, true);
    }
  },
});

startLevel(1, false);
requestAnimationFrame(step);
