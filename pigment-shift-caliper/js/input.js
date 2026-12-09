import { CANVAS_W, CANVAS_H } from './state.js';
import { adjustCaliperWidth, setCaliperWidth, shiftCaliperPigment } from './caliper.js';

export function setupInput(canvas, state, onRestart, onStartOrNext) {
  function getCanvasPos(evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((evt.clientY - rect.top) / rect.height) * CANVAS_H
    };
  }

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();

    if (key === 'r') {
      e.preventDefault();
      onRestart();
      return;
    }

    if (state.mode !== 'playing') {
      if (e.key === 'Enter') {
        e.preventDefault();
        onStartOrNext();
      }
      return;
    }

    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'tab'].includes(key)) {
      e.preventDefault();
    }

    state.keys[key] = true;

    if (key === 'q') {
      shiftCaliperPigment(state, state.activeCaliperIndex, -1);
    } else if (key === 'e' || key === ' ') {
      shiftCaliperPigment(state, state.activeCaliperIndex, 1);
    } else if (key === '1') {
      shiftCaliperPigment(state, state.activeCaliperIndex, (0 - state.calipers[state.activeCaliperIndex].pigmentIndex + 3) % 3);
    } else if (key === '2') {
      shiftCaliperPigment(state, state.activeCaliperIndex, (1 - state.calipers[state.activeCaliperIndex].pigmentIndex + 3) % 3);
    } else if (key === '3') {
      shiftCaliperPigment(state, state.activeCaliperIndex, (2 - state.calipers[state.activeCaliperIndex].pigmentIndex + 3) % 3);
    } else if ((key === 'tab' || key === 'w' || key === 's' || key === 'arrowup' || key === 'arrowdown') && state.calipers.length > 1) {
      state.activeCaliperIndex = (state.activeCaliperIndex + 1) % state.calipers.length;
    }
  });

  window.addEventListener('keyup', (e) => {
    state.keys[e.key.toLowerCase()] = false;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (state.mode !== 'playing') return;
    const pos = getCanvasPos(e);
    state.mouse.x = pos.x;
    state.mouse.y = pos.y;
    state.mouse.down = true;

    // Check if clicking a caliper or its pigment ring
    for (let i = 0; i < state.calipers.length; i++) {
      const cal = state.calipers[i];
      if (Math.abs(pos.x - cal.x) <= 46 && Math.abs(pos.y - (cal.y - 78)) <= 16) {
        state.activeCaliperIndex = i;
        shiftCaliperPigment(state, i, 1);
        return;
      }
      if (Math.abs(pos.x - cal.x) <= 50 && Math.abs(pos.y - cal.y) <= 70) {
        state.activeCaliperIndex = i;
        state.mouse.draggingCaliperIndex = i;
        state.mouse.dragStartY = pos.y;
        state.mouse.dragStartWidth = cal.targetWidth;
        return;
      }
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (state.mode !== 'playing' || state.mouse.draggingCaliperIndex < 0) return;
    const pos = getCanvasPos(e);
    const dy = state.mouse.dragStartY - pos.y;
    setCaliperWidth(state, state.mouse.draggingCaliperIndex, state.mouse.dragStartWidth + dy * 0.75);
  });

  window.addEventListener('mouseup', () => {
    state.mouse.down = false;
    state.mouse.draggingCaliperIndex = -1;
  });

  canvas.addEventListener('wheel', (e) => {
    if (state.mode !== 'playing') return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 3 : -3;
    adjustCaliperWidth(state, state.activeCaliperIndex, delta);
  }, { passive: false });
}

export function processContinuousInput(state, dt) {
  if (state.mode !== 'playing') return;
  const fine = state.keys['shift'] ? 0.45 : 1;
  const speed = 52 * fine * dt;

  if (state.keys['a'] || state.keys['arrowleft']) {
    adjustCaliperWidth(state, state.activeCaliperIndex, -speed);
  }
  if (state.keys['d'] || state.keys['arrowright']) {
    adjustCaliperWidth(state, state.activeCaliperIndex, speed);
  }
}
