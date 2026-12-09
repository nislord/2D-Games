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

export function drawCollimators(ctx, state) {
  for (let i = 0; i < state.collimators.length; i++) {
    const c = state.collimators[i];
    const isSelected = i === state.selectedCollimatorIndex;

    ctx.save();
    ctx.translate(c.x, c.y);

    // Selection ring & aim handle
    if (isSelected) {
      ctx.strokeStyle = 'rgba(92, 225, 230, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.rotate(c.angle);

    // Tungsten cathode glow
    const glowGrad = ctx.createRadialGradient(-8, 0, 2, -8, 0, 26);
    glowGrad.addColorStop(0, `rgba(255, 214, 112, ${0.85 * c.glowIntensity})`);
    glowGrad.addColorStop(0.5, `rgba(255, 158, 44, ${0.42 * c.glowIntensity})`);
    glowGrad.addColorStop(1, 'rgba(255, 158, 44, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(-8, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    // Vacuum emitter body
    ctx.fillStyle = '#1b263b';
    ctx.strokeStyle = isSelected ? '#5ce1e6' : '#4a5f82';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-22, -16, 26, 32, 7);
    ctx.fill();
    ctx.stroke();

    // Glowing tungsten filament coil
    ctx.strokeStyle = COLORS.tungstenHot;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-14, -7);
    ctx.lineTo(-9, 0);
    ctx.lineTo(-14, 7);
    ctx.stroke();

    // Adjustable slit jaws (gap = slitWidth)
    const halfGap = c.slitWidth * 0.5;
    ctx.fillStyle = '#2d3b55';
    ctx.strokeStyle = COLORS.tungstenCore;
    ctx.lineWidth = 2;

    // Top jaw
    ctx.beginPath();
    ctx.roundRect(6, -halfGap - 9, 16, 9, 3);
    ctx.fill();
    ctx.stroke();

    // Bottom jaw
    ctx.beginPath();
    ctx.roundRect(6, halfGap, 16, 9, 3);
    ctx.fill();
    ctx.stroke();

    // Aim handle dot
    ctx.fillStyle = isSelected ? '#5ce1e6' : '#8ea0c0';
    ctx.beginPath();
    ctx.arc(36, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Node ID badge
    ctx.save();
    ctx.fillStyle = isSelected ? '#5ce1e6' : '#8ea0c0';
    ctx.font = '800 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.id, c.x, c.y + 42);
    ctx.restore();
  }
}

export function drawRaysAndSparks(ctx, state) {
  ctx.save();
  ctx.lineCap = 'round';

  for (const r of state.rays) {
    const isIndirect = r.bounces >= 1;
    const baseColor = isIndirect && r.isParallel
      ? COLORS.parallelRay
      : isIndirect
      ? '#ffd166'
      : COLORS.wideRay;

    const alpha = isIndirect ? 0.88 : 0.62;
    ctx.strokeStyle = baseColor;
    ctx.globalAlpha = alpha * (0.45 + 0.55 * r.parallelism);
    ctx.lineWidth = r.isParallel ? 2.6 : 2.0;
    ctx.shadowColor = baseColor;
    ctx.shadowBlur = r.isParallel ? 12 : 5;

    ctx.beginPath();
    ctx.moveTo(r.x1, r.y1);
    ctx.lineTo(r.x2, r.y2);
    ctx.stroke();

    // Crisp bright inner core for parallel rays
    if (r.isParallel) {
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(r.x1, r.y1);
      ctx.lineTo(r.x2, r.y2);
      ctx.stroke();
    }
  }

  // Rebound & anode sparks
  ctx.shadowBlur = 0;
  for (const s of state.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawAnodes(ctx, state) {
  ctx.save();
  for (const an of state.anodes) {
    const pulse = 0.5 + 0.5 * Math.sin(state.time * 7);
    const haloColor = an.thermalState === 'overheating'
      ? `rgba(255, 59, 92, ${0.38 + 0.25 * pulse})`
      : an.thermalState === 'warming'
      ? 'rgba(255, 140, 66, 0.28)'
      : 'rgba(58, 124, 165, 0.22)';

    const borderColor = an.thermalState === 'overheating'
      ? COLORS.anodeHot
      : an.thermalState === 'warming'
      ? COLORS.anodeWarm
      : COLORS.anodeCool;

    // Patrol track hint if moving
    if (an.moveAmp > 0) {
      ctx.strokeStyle = 'rgba(255, 71, 105, 0.16)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      if (an.moveAxis === 'x') {
        ctx.moveTo(an.baseX - an.moveAmp, an.baseY);
        ctx.lineTo(an.baseX + an.moveAmp, an.baseY);
      } else {
        ctx.moveTo(an.baseX, an.baseY - an.moveAmp);
        ctx.lineTo(an.baseX, an.baseY + an.moveAmp);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Thermal halo
    const haloR = an.radius + 16 + (an.thermalState === 'overheating' ? pulse * 6 : 0);
    const grad = ctx.createRadialGradient(an.x, an.y, an.radius * 0.3, an.x, an.y, haloR);
    grad.addColorStop(0, haloColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(an.x, an.y, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Glass bulb body
    ctx.fillStyle = 'rgba(14, 22, 36, 0.85)';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = an.hitRays > 0 ? 4 : 2.8;
    ctx.beginPath();
    ctx.arc(an.x, an.y, an.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner anode core plate
    ctx.fillStyle = borderColor;
    ctx.beginPath();
    ctx.roundRect(an.x - 8, an.y - 10, 16, 20, 4);
    ctx.fill();

    // Glass highlight arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(an.x, an.y, an.radius - 5, -Math.PI * 0.8, -Math.PI * 0.35);
    ctx.stroke();

    // Status label
    ctx.fillStyle = an.thermalState === 'overheating' ? '#ff99ab' : '#9fb3d6';
    ctx.font = '800 10px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    const tag = an.thermalState === 'overheating' ? 'OVERHEAT!' : an.thermalState === 'warming' ? 'WARMING' : 'ANODE';
    ctx.fillText(tag, an.x, an.y - an.radius - 8);
  }
  ctx.restore();
  // Guided starter hint inside Level 1 chamber
  if (state.level === 1 && state.mode === 'playing' && state.totalAlignedCount === 0) {
    ctx.save();
    ctx.fillStyle = 'rgba(142, 247, 255, 0.72)';
    ctx.font = '600 12px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('TIP: Narrow slit with Q / Wheel until rays turn cyan, then rebound off angled bumpers into A & B.', PLAY_BOUNDS.left + 18, PLAY_BOUNDS.bottom - 14);
    ctx.restore();
  }
}

export function renderScene(ctx, state) {
  drawLabBackground(ctx, state);
  drawBafflesAndBumpers(ctx, state);
  drawRaysAndSparks(ctx, state);
  drawAnodes(ctx, state);
  drawApertures(ctx, state);
  drawCollimators(ctx, state);
}
