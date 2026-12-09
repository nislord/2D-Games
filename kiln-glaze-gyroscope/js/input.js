import { CANVAS_HEIGHT, CANVAS_WIDTH } from './state.js';
import { setNodeAngleFromPointer } from './gyroscope.js';

export function createInputController(canvas, getState, callbacks) {
  const input = {
    left: false,
    right: false,
    jump: false,
    precessLeft: false,
    precessRight: false,
    draggingNodeIndex: -1
  };

  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT
    };
  }

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) {
      e.preventDefault();
    }

    if (code === 'KeyA' || code === 'ArrowLeft') input.left = true;
    if (code === 'KeyD' || code === 'ArrowRight') input.right = true;
    if (code === 'KeyW' || code === 'ArrowUp' || code === 'Space') input.jump = true;
    if (code === 'KeyQ' || code === 'KeyJ') input.precessLeft = true;
    if (code === 'KeyE' || code === 'KeyL') input.precessRight = true;

    const state = getState();
    if (code === 'Tab' && state.gyroNodes.length > 0) {
      state.selectedNodeIndex = (state.selectedNodeIndex + 1) % state.gyroNodes.length;
    }
    if (code === 'Digit1' && state.gyroNodes.length >= 1) state.selectedNodeIndex = 0;
    if (code === 'Digit2' && state.gyroNodes.length >= 2) state.selectedNodeIndex = 1;
    if (code === 'Digit3' && state.gyroNodes.length >= 3) state.selectedNodeIndex = 2;

    if (code === 'KeyR') {
      callbacks.onRestart();
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'KeyA' || code === 'ArrowLeft') input.left = false;
    if (code === 'KeyD' || code === 'ArrowRight') input.right = false;
    if (code === 'KeyW' || code === 'ArrowUp' || code === 'Space') input.jump = false;
    if (code === 'KeyQ' || code === 'KeyJ') input.precessLeft = false;
    if (code === 'KeyE' || code === 'KeyL') input.precessRight = false;
  });

  canvas.addEventListener('mousedown', (e) => {
    const state = getState();
    if (state.phase !== 'playing') return;
    const pt = toCanvasCoords(e.clientX, e.clientY);
    for (let i = 0; i < state.gyroNodes.length; i++) {
      const node = state.gyroNodes[i];
      if (Math.hypot(pt.x - node.x, pt.y - node.y) <= node.radius + 18) {
        state.selectedNodeIndex = i;
        input.draggingNodeIndex = i;
        setNodeAngleFromPointer(node, pt.x, pt.y);
        return;
      }
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (input.draggingNodeIndex < 0) return;
    const state = getState();
    const node = state.gyroNodes[input.draggingNodeIndex];
    if (node && state.phase === 'playing') {
      const pt = toCanvasCoords(e.clientX, e.clientY);
      setNodeAngleFromPointer(node, pt.x, pt.y);
    }
  });

  window.addEventListener('mouseup', () => {
    input.draggingNodeIndex = -1;
  });

  return input;
}
