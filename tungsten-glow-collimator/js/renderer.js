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

export function renderScene(ctx, state) {
  drawLabBackground(ctx, state);
}
