import { CANVAS_W, PIGMENTS } from './state.js';

export function renderHud(ctx, state, levelConfig) {
  ctx.save();

  // Top HUD bar
  ctx.fillStyle = 'rgba(6, 20, 17, 0.86)';
  ctx.strokeStyle = '#1f5448';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(16, 12, CANVAS_W - 32, 54, 12);
  ctx.fill();
  ctx.stroke();

  // Sorted progress
  ctx.fillStyle = '#00f5d4';
  ctx.font = '800 13px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SORTED: ${state.sortedCount} / ${state.targetCount}`, 32, 34);

  ctx.fillStyle = '#9ac7bc';
  ctx.font = '700 12px Segoe UI, sans-serif';
  ctx.fillText(`SCORE: ${state.score}   MISSED: ${state.missedCount}/${state.maxMissed}`, 32, 53);

  // Tide current indicator
  const tideX = 330;
  const tideText = state.tide.reversingEnabled
    ? (state.tide.phase === 'flood' ? 'TIDE: FLOOD →' : 'TIDE: ← EBB')
    : 'TIDE: CALM FLOOD →';
  ctx.fillStyle = state.tide.telegraphActive ? '#ffd447' : '#e8fff9';
  ctx.font = '800 13px Segoe UI, sans-serif';
  ctx.fillText(tideText, tideX, 34);

  if (state.tide.reversingEnabled) {
    const rem = Math.max(0, state.tide.interval - state.tide.timer).toFixed(1);
    ctx.fillStyle = state.tide.telegraphActive ? '#ffd447' : '#8cb8ae';
    ctx.font = '700 12px Segoe UI, sans-serif';
    ctx.fillText(state.tide.telegraphActive ? `REVERSING IN ${rem}s!` : `Next Shift: ${rem}s`, tideX, 53);
  } else {
    const activeCal = state.calipers[state.activeCaliperIndex];
    const p = activeCal ? PIGMENTS[activeCal.pigmentIndex] : PIGMENTS[0];
    ctx.fillStyle = p.color;
    ctx.font = '700 12px Segoe UI, sans-serif';
    ctx.fillText(`Caliper: ${Math.round(activeCal?.width || 44)}px (${p.label})`, tideX, 53);
  }

  // Predator Overwhelm Meter
  const meterX = 630;
  const meterY = 24;
  const meterW = 290;
  const meterH = 16;

  ctx.fillStyle = '#0a1714';
  ctx.strokeStyle = state.overwhelmAlertFlash > 0 ? '#ff4b5c' : '#2a6155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(meterX, meterY, meterW, meterH, 8);
  ctx.fill();
  ctx.stroke();

  const fillW = Math.max(0, Math.min(1, state.overwhelm / 100)) * (meterW - 4);
  const barColor = state.overwhelm > 75 ? '#ff4b5c' : state.overwhelm > 45 ? '#ffd447' : '#00f5d4';
  ctx.fillStyle = barColor;
  if (fillW > 0) {
    ctx.beginPath();
    ctx.roundRect(meterX + 2, meterY + 2, fillW, meterH - 4, 6);
    ctx.fill();
  }

  ctx.fillStyle = '#e8fff9';
  ctx.font = '800 11px Segoe UI, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`PREDATOR OVERWHELM: ${Math.round(state.overwhelm)}%`, meterX + meterW, 55);

  // Tide reversal telegraph border pulse
  if (state.tide.telegraphActive) {
    ctx.strokeStyle = 'rgba(255, 212, 71, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, CANVAS_W - 8, 592);
  }

  ctx.restore();
}
