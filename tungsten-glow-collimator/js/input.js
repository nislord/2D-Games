import { CANVAS_W, CANVAS_H } from './state.js';
import { adjustCollimatorSlit, clampCollimatorPosition } from './collimator.js';
import { sfx } from './audio.js';

function getCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

export function attachInput(canvas, state, callbacks) {
  window.addEventListener('keydown', (e) => {
    state.keys[e.code] = true;

    if (e.code === 'KeyR') {
      e.preventDefault();
      callbacks.onRestart();
      return;
    }

    if (e.code === 'Enter') {
      if (state.mode === 'title' || state.mode === 'lost') {
        e.preventDefault();
        callbacks.onStartOrRetry();
        return;
      }
      if (state.mode === 'won') {
        e.preventDefault();
        callbacks.onNextOrReplay();
        return;
      }
    }

    if (state.mode !== 'playing') return;

    if (e.code === 'Tab') {
      e.preventDefault();
      if (state.collimators.length > 1) {
        state.selectedCollimatorIndex = (state.selectedCollimatorIndex + 1) % state.collimators.length;
        sfx.playNodeSwitch();
      }
    } else if (e.code === 'Digit1' && state.collimators.length >= 1) {
      state.selectedCollimatorIndex = 0;
      sfx.playNodeSwitch();
    } else if (e.code === 'Digit2' && state.collimators.length >= 2) {
      state.selectedCollimatorIndex = 1;
      sfx.playNodeSwitch();
    }
  });

  window.addEventListener('keyup', (e) => {
    state.keys[e.code] = false;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (state.mode !== 'playing') return;
    const pt = getCanvasCoords(canvas, e.clientX, e.clientY);
    state.mouse.x = pt.x;
    state.mouse.y = pt.y;
    state.mouse.down = true;

    // 1. Check aim handles first
    for (let i = 0; i < state.collimators.length; i++) {
      const c = state.collimators[i];
      const hx = c.x + Math.cos(c.angle) * 36;
      const hy = c.y + Math.sin(c.angle) * 36;
      if (Math.hypot(pt.x - hx, pt.y - hy) <= 18) {
        if (state.selectedCollimatorIndex !== i) {
          state.selectedCollimatorIndex = i;
          sfx.playNodeSwitch();
        }
        state.dragTarget = { type: 'aim', index: i };
        return;
      }
    }

    // 2. Check collimator bodies
    for (let i = 0; i < state.collimators.length; i++) {
      const c = state.collimators[i];
      if (Math.hypot(pt.x - c.x, pt.y - c.y) <= 28) {
        if (state.selectedCollimatorIndex !== i) {
          state.selectedCollimatorIndex = i;
          sfx.playNodeSwitch();
        }
        state.dragTarget = {
          type: 'collimator',
          index: i,
          offsetX: c.x - pt.x,
          offsetY: c.y - pt.y,
        };
        return;
      }
    }

    // 3. Otherwise aim active collimator toward cursor
    state.dragTarget = { type: 'aim', index: state.selectedCollimatorIndex };
    const active = state.collimators[state.selectedCollimatorIndex];
    if (active) {
      active.angle = Math.atan2(pt.y - active.y, pt.x - active.x);
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (state.mode !== 'playing' || !state.dragTarget) return;
    const pt = getCanvasCoords(canvas, e.clientX, e.clientY);
    state.mouse.x = pt.x;
    state.mouse.y = pt.y;

    const c = state.collimators[state.dragTarget.index];
    if (!c) return;

    if (state.dragTarget.type === 'collimator') {
      c.x = pt.x + state.dragTarget.offsetX;
      c.y = pt.y + state.dragTarget.offsetY;
      clampCollimatorPosition(c);
    } else if (state.dragTarget.type === 'aim') {
      c.angle = Math.atan2(pt.y - c.y, pt.x - c.x);
    }
  });

  window.addEventListener('mouseup', () => {
    state.mouse.down = false;
    state.dragTarget = null;
  });

  canvas.addEventListener('wheel', (e) => {
    if (state.mode !== 'playing') return;
    e.preventDefault();
    const active = state.collimators[state.selectedCollimatorIndex];
    if (!active) return;
    const delta = e.deltaY > 0 ? 3 : -3;
    adjustCollimatorSlit(active, delta);
  }, { passive: false });
}
