import { adjustSiphon } from './clepsydra.js';
import { GATE_X, triggerGateOpen } from './gates.js';
import { CANVAS_H, CANVAS_W } from './renderer.js';
import { state } from './state.js';

const heldKeys = new Set();
let isDragging = false;
let lastDragX = 0;

export function bindInput(canvas, { onRestart, onStartOrNext }) {
  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();

    if (key === 'r') {
      e.preventDefault();
      onRestart();
      return;
    }

    if (key === 'enter') {
      if (state.mode !== 'playing') {
        e.preventDefault();
        onStartOrNext();
      }
      return;
    }

    if (state.mode !== 'playing') return;

    if (key === ' ') {
      e.preventDefault();
      triggerGateOpen(state.activeLane);
      return;
    }

    if (key === 'w' || key === 'arrowup' || key === 's' || key === 'arrowdown' || key === 'tab') {
      if (state.lanes.length > 1) {
        e.preventDefault();
        state.activeLane = (state.activeLane + 1) % state.lanes.length;
      }
      return;
    }

    if (key === 'q') {
      adjustSiphon(state.activeLane, -0.08);
      return;
    }

    if (key === 'e') {
      adjustSiphon(state.activeLane, 0.08);
      return;
    }

    if (['a', 'd', 'arrowleft', 'arrowright'].includes(key)) {
      e.preventDefault();
      heldKeys.add(key);
    }
  });

  window.addEventListener('keyup', (e) => {
    heldKeys.delete(e.key.toLowerCase());
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      if (state.mode !== 'playing') return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.06 : -0.06;
      adjustSiphon(state.activeLane, delta);
    },
    { passive: false }
  );

  canvas.addEventListener('mousedown', (e) => {
    if (state.mode !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

    // Pick closest lane
    let clickedLane = state.activeLane;
    let bestDist = Infinity;
    for (const lane of state.lanes) {
      const dist = Math.abs(cy - lane.y);
      if (dist < bestDist) {
        bestDist = dist;
        clickedLane = lane.index;
      }
    }
    state.activeLane = clickedLane;

    // If clicked near the gate on the right, open gate
    if (cx >= GATE_X - 30) {
      triggerGateOpen(clickedLane);
      return;
    }

    isDragging = true;
    lastDragX = cx;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging || state.mode !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const dx = cx - lastDragX;
    lastDragX = cx;
    if (Math.abs(dx) > 1) {
      adjustSiphon(state.activeLane, dx * 0.0032);
    }
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });
}

export function processHeldInput(dt) {
  if (state.mode !== 'playing') return;
  const speed = 0.55 * dt;
  if (heldKeys.has('a') || heldKeys.has('arrowleft')) {
    adjustSiphon(state.activeLane, -speed);
  }
  if (heldKeys.has('d') || heldKeys.has('arrowright')) {
    adjustSiphon(state.activeLane, speed);
  }
}
