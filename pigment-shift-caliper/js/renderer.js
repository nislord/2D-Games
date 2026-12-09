import { CANVAS_W, CANVAS_H, PIGMENTS } from './state.js';

export function renderBackground(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, '#071b16');
  grad.addColorStop(0.5, '#09241e');
  grad.addColorStop(1, '#04100d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle radial canopy glow
  const glow = ctx.createRadialGradient(CANVAS_W * 0.5, CANVAS_H * 0.48, 40, CANVAS_W * 0.5, CANVAS_H * 0.48, 460);
  glow.addColorStop(0, 'rgba(0, 245, 212, 0.07)');
  glow.addColorStop(0.6, 'rgba(255, 79, 216, 0.03)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Hanging chromatic jungle vines
  for (const vine of state.vines) {
    const sway = Math.sin(state.time * vine.swaySpeed + vine.phase) * vine.swayAmp;
    ctx.save();
    ctx.strokeStyle = 'rgba(24, 92, 74, 0.42)';
    ctx.lineWidth = vine.thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(vine.x, 0);
    ctx.bezierCurveTo(
      vine.x + sway * 0.7, CANVAS_H * 0.3,
      vine.x - sway, CANVAS_H * 0.65,
      vine.x + sway * 0.5, CANVAS_H
    );
    ctx.stroke();
    ctx.restore();
  }

  // Ambient bioluminescent spores
  for (const sp of state.ambientSpores) {
    const pColor = PIGMENTS[sp.hue].color;
    const x = sp.x + Math.sin(state.time * 1.3 + sp.phase) * 10;
    const y = ((sp.y + state.time * sp.speedY) % CANVAS_H + CANVAS_H) % CANVAS_H;
    ctx.save();
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(state.time * 2.5 + sp.phase);
    ctx.fillStyle = pColor;
    ctx.beginPath();
    ctx.arc(x, y, sp.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function renderVineTracks(ctx, state, levelConfig) {
  const dir = state.tide.direction;
  const phase = state.tide.wavePhase;

  for (const lane of levelConfig.lanes) {
    // Main vine conduit band
    ctx.save();
    ctx.fillStyle = 'rgba(13, 44, 36, 0.72)';
    ctx.strokeStyle = state.tide.telegraphActive ? '#ffd447' : '#246b5a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(24, lane.y - 44, CANVAS_W - 48, 88, 16);
    ctx.fill();
    ctx.stroke();

    // Animated tide current chevrons
    ctx.strokeStyle = dir > 0 ? 'rgba(0, 245, 212, 0.28)' : 'rgba(255, 79, 216, 0.28)';
    ctx.lineWidth = 2;
    const step = 70;
    const offset = ((phase * 28) % step + step) % step;
    for (let x = 40 + offset; x < CANVAS_W - 45; x += step) {
      ctx.beginPath();
      if (dir > 0) {
        ctx.moveTo(x - 8, lane.y - 12);
        ctx.lineTo(x + 4, lane.y);
        ctx.lineTo(x - 8, lane.y + 12);
      } else {
        ctx.moveTo(x + 8, lane.y - 12);
        ctx.lineTo(x - 4, lane.y);
        ctx.lineTo(x + 8, lane.y + 12);
      }
      ctx.stroke();
    }

    // Lane label
    ctx.fillStyle = 'rgba(190, 235, 224, 0.55)';
    ctx.font = '700 11px Segoe UI, sans-serif';
    ctx.fillText(lane.label, 38, lane.y - 26);
    ctx.restore();
  }
}

export function renderCalipers(ctx, state) {
  state.calipers.forEach((cal, idx) => {
    const isActive = idx === state.activeCaliperIndex;
    const pigment = PIGMENTS[cal.pigmentIndex];
    const halfW = cal.width * 0.5;

    ctx.save();

    // Active selection halo
    if (isActive) {
      ctx.strokeStyle = 'rgba(232, 255, 249, 0.5)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.roundRect(cal.x - 42, cal.y - 68, 84, 136, 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Caliper vertical vernier rail
    ctx.fillStyle = '#183d34';
    ctx.strokeStyle = isActive ? '#e8fff9' : '#357868';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cal.x - 10, cal.y - 54, 20, 108, 6);
    ctx.fill();
    ctx.stroke();

    // Tolerance laser band between jaws
    ctx.fillStyle = pigment.glow;
    ctx.fillRect(cal.x - 14, cal.y - halfW, 28, cal.width);

    // Exact tolerance brackets
    ctx.strokeStyle = cal.flashTimer > 0 && cal.flashColor ? cal.flashColor : pigment.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cal.x - 18, cal.y - halfW);
    ctx.lineTo(cal.x + 18, cal.y - halfW);
    ctx.moveTo(cal.x - 18, cal.y + halfW);
    ctx.lineTo(cal.x + 18, cal.y + halfW);
    ctx.stroke();

    // Upper & lower vernier jaws
    const drawJaw = (jawY, sign) => {
      ctx.fillStyle = pigment.dark;
      ctx.strokeStyle = pigment.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cal.x - 20, jawY);
      ctx.lineTo(cal.x + 20, jawY);
      ctx.lineTo(cal.x + 12, jawY + sign * 14);
      ctx.lineTo(cal.x - 12, jawY + sign * 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawJaw(cal.y - halfW, -1);
    drawJaw(cal.y + halfW, 1);

    // Pigment selector ring above caliper
    const ringY = cal.y - 78;
    PIGMENTS.forEach((p, pIdx) => {
      const px = cal.x + (pIdx - 1) * 20;
      const selected = pIdx === cal.pigmentIndex;
      ctx.fillStyle = p.color;
      ctx.globalAlpha = selected ? 1 : 0.35;
      ctx.beginPath();
      ctx.arc(px, ringY, selected ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;

    // Width numeric readout
    ctx.fillStyle = '#e8fff9';
    ctx.font = '800 12px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(cal.width)}px`, cal.x, cal.y + 72);

    ctx.restore();
  });
}

export function renderPartsAndParticles(ctx, state) {
  for (const part of state.parts) {
    const pigment = PIGMENTS[part.pigmentIndex];
    const halfH = part.width * 0.5;

    ctx.save();
    ctx.globalAlpha = Math.max(0, part.fade);
    ctx.translate(part.x, part.y);

    // Part body sized to exact part.width vertically so player can visually gauge tolerance!
    ctx.fillStyle = pigment.dark;
    ctx.strokeStyle = pigment.color;
    ctx.lineWidth = 2.5;

    if (part.shape === 'pod') {
      ctx.beginPath();
      ctx.roundRect(-16, -halfH, 32, part.width, 10);
      ctx.fill();
      ctx.stroke();
    } else if (part.shape === 'gear') {
      ctx.beginPath();
      ctx.roundRect(-14, -halfH, 28, part.width, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(9, halfH * 0.45), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -halfH);
      ctx.lineTo(17, 0);
      ctx.lineTo(0, halfH);
      ctx.lineTo(-17, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Width tick badge
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${part.width}`, 0, 0);

    ctx.restore();
  }

  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const ft of state.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = ft.color;
    ctx.font = '800 13px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}

export function renderPredatorEyes(ctx, state) {
  for (const eye of state.predators) {
    ctx.save();
    ctx.translate(eye.x, eye.y);

    // Subtle gaze cone when open
    if (eye.state === 'open') {
      ctx.save();
      ctx.rotate(eye.pupilAngle);
      const cone = ctx.createLinearGradient(0, 0, 170, 0);
      cone.addColorStop(0, eye.alertPulse > 0 ? 'rgba(255, 75, 92, 0.36)' : 'rgba(255, 212, 71, 0.18)');
      cone.addColorStop(1, 'rgba(255, 75, 92, 0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(170, -42);
      ctx.lineTo(170, 42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Camouflage leaf-pod socket
    ctx.fillStyle = '#0d2b22';
    ctx.strokeStyle = eye.state === 'open'
      ? (eye.alertPulse > 0 ? '#ff4b5c' : '#ffd447')
      : eye.state === 'opening' ? '#ffb703' : '#1e5244';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye opening
    const openH = 12 * eye.openAmount;
    if (openH > 0.6) {
      ctx.fillStyle = eye.state === 'open' ? '#ffcf33' : '#d98a1e';
      ctx.beginPath();
      ctx.ellipse(0, 0, 19, openH, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tracking slit pupil
      const px = Math.cos(eye.pupilAngle) * 5;
      const py = Math.sin(eye.pupilAngle) * Math.min(3, openH * 0.4);
      ctx.fillStyle = '#180508';
      ctx.beginPath();
      ctx.ellipse(px, py, 3.5, Math.max(2, openH * 0.85), 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Closed camouflaged slit
      ctx.strokeStyle = '#2c6e5c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
    }

    if (eye.state === 'opening') {
      ctx.fillStyle = '#ffd447';
      ctx.font = '800 10px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WAKING', 0, -22);
    } else if (eye.state === 'open') {
      ctx.fillStyle = eye.alertPulse > 0 ? '#ff4b5c' : '#ffd447';
      ctx.font = '800 10px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(eye.alertPulse > 0 ? 'SPOTTED!' : 'WATCHING', 0, -22);
    }

    ctx.restore();
  }
}

export function renderScene(ctx, state, levelConfig) {
  renderBackground(ctx, state);
  renderVineTracks(ctx, state, levelConfig);
  renderPredatorEyes(ctx, state);
  renderPartsAndParticles(ctx, state);
  renderCalipers(ctx, state);
}
