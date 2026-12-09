import { CANVAS_W, FILAMENT_MAX, CHAMBER_HEAT_MAX, SLIT_PARALLEL_THRESHOLD } from './state.js';
import { getParallelism } from './collimator.js';

function drawMeter(ctx, x, y, w, h, ratio, label, valueText, fillColor) {
  ctx.save();
  ctx.fillStyle = '#0d1422';
  ctx.strokeStyle = '#2a3b59';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#9bb0d4';
  ctx.font = '700 11px Segoe UI, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 10, y + 16);

  ctx.fillStyle = '#eef4ff';
  ctx.textAlign = 'right';
  ctx.fillText(valueText, x + w - 10, y + 16);

  // Bar track
  const barX = x + 10;
  const barY = y + 23;
  const barW = w - 20;
  const barH = 10;
  ctx.fillStyle = '#182338';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 5);
  ctx.fill();

  const clamped = Math.max(0, Math.min(1, ratio));
  if (clamped > 0) {
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(6, barW * clamped), barH, 5);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHUD(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 15, 25, 0.9)';
  ctx.fillRect(0, 0, CANVAS_W, 80);

  ctx.strokeStyle = '#22324d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 80);
  ctx.lineTo(CANVAS_W, 80);
  ctx.stroke();

  // 1. Filament Power (Narrow-driven resource)
  const filRatio = state.filamentPower / FILAMENT_MAX;
  const filColor = filRatio < 0.25 ? '#ff5c77' : '#ff9e2c';
  drawMeter(
    ctx,
    24,
    18,
    210,
    42,
    filRatio,
    'FILAMENT POWER',
    `${Math.round(state.filamentPower)}%`,
    filColor
  );

  // 2. Chamber Heat (Anode thermal load)
  const heatRatio = state.chamberHeat / CHAMBER_HEAT_MAX;
  const heatColor = heatRatio > 0.7 ? '#ff3b5c' : heatRatio > 0.4 ? '#ff8c42' : '#5ce1e6';
  drawMeter(
    ctx,
    250,
    18,
    210,
    42,
    heatRatio,
    'CHAMBER THERMAL',
    `${Math.round(state.chamberHeat)}%`,
    heatColor
  );

  // 3. Active Collimator Slit & Parallelism
  const active = state.collimators[state.selectedCollimatorIndex];
  const slitVal = active ? Math.round(active.slitWidth) : 0;
  const parallelPct = active ? Math.round(getParallelism(active.slitWidth) * 100) : 0;
  const isParallel = active && active.slitWidth <= SLIT_PARALLEL_THRESHOLD;
  drawMeter(
    ctx,
    476,
    18,
    220,
    42,
    parallelPct / 100,
    active ? `${active.id} SLIT: ${slitVal}px` : 'SLIT',
    isParallel ? 'PARALLEL 100%' : `FOCUS ${parallelPct}%`,
    isParallel ? '#5ce1e6' : '#ffd166'
  );

  // 4. Target Apertures Aligned
  const totalAp = state.apertures.length || 1;
  const aligned = state.totalAlignedCount;
  drawMeter(
    ctx,
    712,
    18,
    224,
    42,
    aligned / totalAp,
    `LEVEL ${state.level} APERTURES`,
    `${aligned} / ${totalAp} LOCKED`,
    '#48e58d'
  );

  // Contextual alert banners inside top of chamber
  if (state.overheatWarning) {
    ctx.fillStyle = 'rgba(255, 59, 92, 0.92)';
    ctx.font = '800 12px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WARNING: BEAM STRIKING OVERHEATING GLASS ANODE — REPOSITION!', CANVAS_W * 0.5, 110);
  } else if (state.directHitBlockedFlash > 0) {
    ctx.fillStyle = 'rgba(255, 209, 102, 0.92)';
    ctx.font = '800 12px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DIRECT RAYS BLOCKED — BOUNCE OFF AN ANGLED BUMPER WALL!', CANVAS_W * 0.5, 110);
  }

  ctx.restore();
}
