import { sound } from './audio.js';

export function updateTides(state, dt) {
  const tide = state.tide;
  tide.wavePhase += dt * tide.direction * (tide.speed * 0.04);

  if (!tide.reversingEnabled) return;

  tide.timer += dt;
  const timeLeft = tide.interval - tide.timer;

  if (timeLeft <= 2.2 && timeLeft > 0) {
    tide.telegraphActive = true;
    tide.telegraphRemaining = timeLeft;
  } else {
    tide.telegraphActive = false;
    tide.telegraphRemaining = 0;
  }

  if (tide.timer >= tide.interval) {
    tide.timer = 0;
    tide.telegraphActive = false;
    tide.direction *= -1;
    tide.phase = tide.direction > 0 ? 'flood' : 'ebb';
    sound.playTideReverse();

    // Gently nudge lingering parts in the new current direction
    for (const part of state.parts) {
      if (!part.resolved) {
        part.vx = tide.direction * tide.speed;
      }
    }

    state.floatingTexts.push({
      x: 480,
      y: 112,
      text: tide.phase === 'flood' ? 'FLOOD CURRENT →' : '← EBB CURRENT',
      color: '#00f5d4',
      life: 1.5,
      maxLife: 1.5
    });
  }
}
