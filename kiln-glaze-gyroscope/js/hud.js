import { CANVAS_WIDTH, HUD_HEIGHT, SHADOW_DELAY_SECONDS, THERMAL_OVERWHELM_LIMIT } from './state.js';
import { getOverallStability } from './gyroscope.js';

function drawBar(ctx, x, y, w, h, ratio, fillColor, label) {
  ctx.fillStyle = '#120a07';
  ctx.strokeStyle = '#6b3f2b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.stroke();

  const clamped = Math.max(0, Math.min(1, ratio));
  if (clamped > 0) {
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, Math.max(4, (w - 4) * clamped), h - 4, 3);
    ctx.fill();
  }

  ctx.fillStyle = '#f7ead9';
  ctx.font = 'bold 11px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 5);
}

export function drawHUD(ctx, state, levelConfig) {
  ctx.save();
  ctx.fillStyle = 'rgba(22, 12, 9, 0.94)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, HUD_HEIGHT);
  ctx.strokeStyle = '#5c3424';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, HUD_HEIGHT);
  ctx.lineTo(CANVAS_WIDTH, HUD_HEIGHT);
  ctx.stroke();

  // Level & HP
  ctx.fillStyle = '#ffae42';
  ctx.font = 'bold 14px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(levelConfig.name, 18, 24);

  const hpText = state.player
    ? `HP: ${'♥'.repeat(state.player.hp)}${'♡'.repeat(Math.max(0, state.player.maxHp - state.player.hp))}`
    : 'HP: ♥♥♥';
  ctx.fillStyle = '#ff7b7b';
  ctx.font = 'bold 13px Segoe UI, sans-serif';
  ctx.fillText(hpText, 18, 46);

  // Seals & Score
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`Seals: ${state.sealsCollected}/${state.totalSeals}`, 115, 46);
  ctx.fillStyle = '#8ce8ff';
  ctx.fillText(`Score: ${state.score}`, 215, 46);

  // Gyroscope Stability Gauge
  const stability = getOverallStability(state.gyroNodes);
  drawBar(
    ctx,
    330,
    28,
    170,
    18,
    stability,
    stability > 0.78 ? '#7fe6aa' : '#ffae42',
    `Gyro Stability: ${Math.round(stability * 100)}%`
  );

  // External Jolt Countdown
  const joltRatio = 1 - Math.max(0, state.joltTimer) / state.joltInterval;
  const joltSoon = state.joltTimer <= 1.2;
  drawBar(
    ctx,
    525,
    28,
    165,
    18,
    joltRatio,
    joltSoon ? '#ff4d6d' : '#ff8a3d',
    joltSoon ? 'JOLT IMMINENT!' : `Next Jolt: ${state.joltTimer.toFixed(1)}s`
  );

  // Level 2 Thermal Crack Overwhelm & Shadow status
  if (levelConfig.hasThermalCracks) {
    const overwhelmRatio = state.thermalOverwhelm / THERMAL_OVERWHELM_LIMIT;
    drawBar(
      ctx,
      715,
      28,
      225,
      18,
      overwhelmRatio,
      overwhelmRatio > 0.75 ? '#ff3b30' : '#ff7043',
      `Thermal Cracks: ${Math.round(overwhelmRatio * 100)}%`
    );

    const shadowLabel = state.shadowActive
      ? 'Shadow Retrace: ACTIVE (3.0s)'
      : `Shadow Spawns: ${Math.max(0, SHADOW_DELAY_SECONDS - state.elapsed).toFixed(1)}s`;
    ctx.fillStyle = state.shadowActive ? '#ff4d6d' : '#b89f8d';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.fillText(shadowLabel, 715, 58);
  } else {
    ctx.fillStyle = '#7fe6aa';
    ctx.font = 'bold 12px Segoe UI, sans-serif';
    ctx.fillText('Thermal Cracks: DORMANT (Lvl 1)', 715, 36);
    ctx.fillStyle = '#b89f8d';
    ctx.font = '11px Segoe UI, sans-serif';
    ctx.fillText('Q/E or Drag Rings to Stabilize', 715, 54);
  }

  if (state.phase === 'playing' && state.exitGate && state.exitGate.unlocked) {
    ctx.fillStyle = '#7fe6aa';
    ctx.font = 'bold 12px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GYROSCOPE STABLE — REACH THE KILN EXIT ARCH!', CANVAS_WIDTH * 0.5, HUD_HEIGHT + 18);
  }

  ctx.restore();
}
