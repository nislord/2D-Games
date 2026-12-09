import { CANVAS_W, CANVAS_H, PLAY_BOUNDS, COLORS } from './state.js';

export function initAmbientMotes(state) {
  state.ambientMotes = [];
  for (let i = 0; i < 34; i++) {
    state.ambientMotes.push({
      x: PLAY_BOUNDS.left + Math.random() * (PLAY_BOUNDS.right - PLAY_BOUNDS.left),
      y: PLAY_BOUNDS.top + Math.random() * (PLAY_BOUNDS.bottom - PLAY_BOUNDS.top),
      r: 0.8 + Math.random() * 1.6,
      vy: -6 - Math.random() * 10,
      alpha: 0.12 + Math.random() * 0.25,
    });
  }
}

export function updateAmbientMotes(state, dt) {
  for (const m of state.ambientMotes) {
    m.y += m.vy * dt;
    if (m.y < PLAY_BOUNDS.top + 4) {
      m.y = PLAY_BOUNDS.bottom - 4;
      m.x = PLAY_BOUNDS.left + Math.random() * (PLAY_BOUNDS.right - PLAY_BOUNDS.left);
    }
  }
}

export function drawLabBackground(ctx, state) {
  const bg = ctx.createRadialGradient(CANVAS_W * 0.5, CANVAS_H * 0.55, 60, CANVAS_W * 0.5, CANVAS_H * 0.5, 580);
  bg.addColorStop(0, '#101829');
  bg.addColorStop(1, COLORS.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle laboratory grid inside vacuum chamber
  ctx.save();
  ctx.strokeStyle = 'rgba(110, 165, 225, 0.06)';
  ctx.lineWidth = 1;
  for (let x = PLAY_BOUNDS.left; x <= PLAY_BOUNDS.right; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, PLAY_BOUNDS.top);
    ctx.lineTo(x, PLAY_BOUNDS.bottom);
    ctx.stroke();
  }
  for (let y = PLAY_BOUNDS.top; y <= PLAY_BOUNDS.bottom; y += 40) {
    ctx.beginPath();
    ctx.moveTo(PLAY_BOUNDS.left, y);
    ctx.lineTo(PLAY_BOUNDS.right, y);
    ctx.stroke();
  }
  ctx.restore();

  // Vacuum tube glass envelope frame
  const w = PLAY_BOUNDS.right - PLAY_BOUNDS.left;
  const h = PLAY_BOUNDS.bottom - PLAY_BOUNDS.top;
  ctx.save();
  ctx.strokeStyle = state.anodeHitFlash > 0 ? 'rgba(255, 71, 105, 0.7)' : 'rgba(127, 216, 255, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(PLAY_BOUNDS.left, PLAY_BOUNDS.top, w, h, 24);
  ctx.stroke();

  // Glass specular highlight along top edge
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(PLAY_BOUNDS.left + 26, PLAY_BOUNDS.top + 6);
  ctx.lineTo(PLAY_BOUNDS.right - 26, PLAY_BOUNDS.top + 6);
  ctx.stroke();
  ctx.restore();

  // Ambient cathode dust motes
  ctx.save();
  for (const m of state.ambientMotes) {
    ctx.fillStyle = `rgba(255, 185, 95, ${m.alpha})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawBafflesAndBumpers(ctx, state) {
  // Opaque direct-ray baffles
  ctx.save();
  for (const bf of state.baffles) {
    ctx.strokeStyle = '#33415c';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bf.x1, bf.y1);
    ctx.lineTo(bf.x2, bf.y2);
    ctx.stroke();

    ctx.strokeStyle = '#627496';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(bf.x1, bf.y1);
    ctx.lineTo(bf.x2, bf.y2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  // Angled bumper walls (reflective)
  ctx.save();
  for (const b of state.bumpers) {
    const glow = b.flash > 0 ? 1 : 0.35;
    ctx.shadowColor = COLORS.bumperGlow;
    ctx.shadowBlur = b.flash > 0 ? 18 : 6;
    ctx.strokeStyle = b.flash > 0 ? '#ffe599' : COLORS.bumperMetal;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2, b.y2);
    ctx.stroke();

    // Inner tungsten-mirror edge
    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(255, 209, 102, ${glow})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2, b.y2);
    ctx.stroke();

    // End caps
    ctx.fillStyle = '#dbe7ff';
    for (const pt of [[b.x1, b.y1], [b.x2, b.y2]]) {
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (b.label) {
      const mx = (b.x1 + b.x2) * 0.5;
      const my = (b.y1 + b.y2) * 0.5 - 12;
      ctx.fillStyle = 'rgba(219, 231, 255, 0.65)';
      ctx.font = '700 10px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, mx, my);
    }
  }
  ctx.restore();
}

export function drawApertures(ctx, state) {
  ctx.save();
  for (const ap of state.apertures) {
    const progress = ap.charge / 100;
    const ringColor = ap.locked
      ? COLORS.apertureLocked
      : ap.indirectRays > 0
      ? COLORS.apertureCharging
      : COLORS.apertureIdle;

    // Outer glow when charging or locked
    if (ap.locked || ap.indirectRays > 0) {
      ctx.shadowColor = ringColor;
      ctx.shadowBlur = ap.locked ? 20 : 12;
    }

    // Outer aperture housing
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ap.x, ap.y, ap.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Charge arc
    if (progress > 0) {
      ctx.strokeStyle = ap.locked ? '#8effba' : '#8ef7ff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(ap.x, ap.y, ap.radius + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.stroke();
    }

    // Inner core
    ctx.shadowBlur = 0;
    ctx.fillStyle = ap.locked ? 'rgba(72, 229, 141, 0.25)' : 'rgba(18, 28, 46, 0.85)';
    ctx.beginPath();
    ctx.arc(ap.x, ap.y, ap.radius - 4, 0, Math.PI * 2);
    ctx.fill();

    // Label
    ctx.fillStyle = ap.locked ? '#c9ffe0' : '#eef4ff';
    ctx.font = '800 14px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ap.locked ? `${ap.label} ✓` : ap.label, ap.x, ap.y);

    if (ap.directBlocked) {
      ctx.fillStyle = '#ff6b81';
      ctx.font = '700 10px Segoe UI, sans-serif';
      ctx.fillText('BOUNCE ONLY', ap.x, ap.y + ap.radius + 16);
    }
  }
  ctx.restore();
}

export function renderScene(ctx, state) {
  drawLabBackground(ctx, state);
  drawBafflesAndBumpers(ctx, state);
  drawApertures(ctx, state);
}
