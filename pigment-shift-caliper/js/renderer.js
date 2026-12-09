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

export function renderScene(ctx, state, levelConfig) {
  renderBackground(ctx, state);
  renderVineTracks(ctx, state, levelConfig);
}
