import { CANVAS_HEIGHT, CANVAS_WIDTH, HUD_HEIGHT } from './state.js';

export function spawnParticles(particles, x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 140;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 35,
      life: 0.4 + Math.random() * 0.45,
      maxLife: 0.85,
      size: 2 + Math.random() * 3,
      color
    });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

export function drawKilnBackground(ctx, state) {
  const grad = ctx.createLinearGradient(0, HUD_HEIGHT, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, '#1c0f0c');
  grad.addColorStop(0.55, '#2b1510');
  grad.addColorStop(1, '#47180c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Kiln brick masonry arches in background
  ctx.save();
  ctx.strokeStyle = 'rgba(138, 72, 45, 0.22)';
  ctx.lineWidth = 2;
  for (let row = HUD_HEIGHT + 24; row < CANVAS_HEIGHT - 30; row += 42) {
    ctx.beginPath();
    ctx.moveTo(18, row);
    ctx.lineTo(CANVAS_WIDTH - 18, row);
    ctx.stroke();
    const offset = ((row / 42) % 2) * 32;
    for (let col = 18 + offset; col < CANVAS_WIDTH - 18; col += 64) {
      ctx.beginPath();
      ctx.moveTo(col, row);
      ctx.lineTo(col, row + 42);
      ctx.stroke();
    }
  }

  // Kiln chamber side walls
  ctx.fillStyle = '#3b1e15';
  ctx.fillRect(0, HUD_HEIGHT, 18, CANVAS_HEIGHT - HUD_HEIGHT);
  ctx.fillRect(CANVAS_WIDTH - 18, HUD_HEIGHT, 18, CANVAS_HEIGHT - HUD_HEIGHT);

  // Glowing molten ember bed at bottom
  const pulse = 0.75 + Math.sin(state.elapsed * 3.5) * 0.25;
  const lavaGrad = ctx.createLinearGradient(0, CANVAS_HEIGHT - 34, 0, CANVAS_HEIGHT);
  lavaGrad.addColorStop(0, 'rgba(255, 87, 34, 0)');
  lavaGrad.addColorStop(1, `rgba(255, 95, 25, ${0.55 * pulse})`);
  ctx.fillStyle = lavaGrad;
  ctx.fillRect(18, CANVAS_HEIGHT - 34, CANVAS_WIDTH - 36, 34);
  ctx.restore();
}

export function drawExitGate(ctx, gate, elapsed) {
  ctx.save();
  const cx = gate.x + gate.w * 0.5;
  const cy = gate.y + gate.h * 0.5;
  const glow = gate.unlocked ? 0.8 + Math.sin(elapsed * 5) * 0.2 : 0.25;

  // Kiln arch frame
  ctx.fillStyle = '#4f2c1f';
  ctx.strokeStyle = gate.unlocked ? '#ffd166' : '#7d4d3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(gate.x, gate.y, gate.w, gate.h, [24, 24, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Inner portal
  ctx.fillStyle = gate.unlocked
    ? `rgba(79, 209, 197, ${0.75 * glow})`
    : 'rgba(20, 10, 8, 0.85)';
  ctx.beginPath();
  ctx.roundRect(gate.x + 8, gate.y + 10, gate.w - 16, gate.h - 14, [18, 18, 2, 2]);
  ctx.fill();

  ctx.fillStyle = gate.unlocked ? '#ffffff' : '#b89f8d';
  ctx.font = 'bold 10px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(gate.unlocked ? 'EXIT OPEN' : 'LOCKED', cx, gate.y - 6);
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
