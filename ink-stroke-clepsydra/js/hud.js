import { isLaneInTargetBand } from './clepsydra.js';
import { CANVAS_W } from './renderer.js';
import { state } from './state.js';

export function drawHud(ctx) {
  // Top ink-bar header
  ctx.fillStyle = '#241c15';
  ctx.fillRect(0, 0, CANVAS_W, 62);
  ctx.strokeStyle = '#6b4e32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(CANVAS_W, 62);
  ctx.stroke();

  // Seals progress
  ctx.fillStyle = '#f6eedc';
  ctx.font = '800 15px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SEALS: ${state.sealsCleared} / ${state.targetSeals}`, 22, 26);

  ctx.fillStyle = '#b9a88c';
  ctx.font = '600 12px Segoe UI, sans-serif';
  ctx.fillText(`MISFIRES: ${state.misfires}`, 22, 46);

  // Active lane readout
  const lane = state.lanes[state.activeLane];
  if (lane) {
    const inTarget = isLaneInTargetBand(lane);
    ctx.textAlign = 'center';
    ctx.fillStyle = inTarget ? '#8be0cb' : '#f3b562';
    ctx.font = '800 14px Segoe UI, sans-serif';
    ctx.fillText(
      `${lane.label} — LEVEL ${Math.round(lane.level * 100)}% (TARGET ${Math.round(lane.targetBand[0] * 100)}-${Math.round(lane.targetBand[1] * 100)}%)`,
      CANVAS_W / 2,
      26
    );
    ctx.fillStyle = '#d8c5a3';
    ctx.font = '600 12px Segoe UI, sans-serif';
    ctx.fillText(
      inTarget ? 'MATCHED! Press SPACE or click GATE to open' : 'Meter siphon (A/D or Wheel) to align vessel level',
      CANVAS_W / 2,
      46
    );
  }

  // Timer & Pressure summary on right
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  ctx.textAlign = 'right';
  ctx.fillStyle = secs <= 15 ? '#ff7d73' : '#f6eedc';
  ctx.font = '800 15px Segoe UI, sans-serif';
  ctx.fillText(`TIME: ${secs}s`, CANVAS_W - 22, 26);

  const pColor = state.pressure >= 78 ? '#ff7d73' : '#8be0cb';
  ctx.fillStyle = pColor;
  ctx.font = '700 12px Segoe UI, sans-serif';
  ctx.fillText(`PRESSURE: ${Math.round(state.pressure)}% / ${state.pressureCritical}%`, CANVAS_W - 22, 46);

  // Live status banner at bottom of parchment
  if (state.statusMessage) {
    ctx.textAlign = 'center';
    ctx.fillStyle = state.statusColor || '#3d2e1e';
    ctx.font = '700 13px Segoe UI, sans-serif';
    ctx.fillText(state.statusMessage, CANVAS_W / 2, 578);
  }
}
