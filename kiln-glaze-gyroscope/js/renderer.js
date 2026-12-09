import { CANVAS_HEIGHT, CANVAS_WIDTH, HUD_HEIGHT } from './state.js';
import { getCrackEndpoints } from './hazards.js';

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

  // Ambient rising kiln sparks
  for (let i = 0; i < 14; i++) {
    const sx = 40 + ((i * 73) % (CANVAS_WIDTH - 80)) + Math.sin(state.elapsed * 1.4 + i) * 14;
    const sy = CANVAS_HEIGHT - 20 - ((state.elapsed * (28 + (i % 5) * 7) + i * 47) % (CANVAS_HEIGHT - HUD_HEIGHT - 30));
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 190, 90, 0.35)' : 'rgba(255, 100, 40, 0.35)';
    ctx.fillRect(sx, sy, 2.5, 2.5);
  }

  // Jolt imminent telegraph border
  if (state.phase === 'playing' && state.joltTimer <= 1.0) {
    const warnAlpha = 0.22 + Math.abs(Math.sin(state.elapsed * 16)) * 0.35;
    ctx.strokeStyle = `rgba(255, 77, 109, ${warnAlpha})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(21, HUD_HEIGHT + 3, CANVAS_WIDTH - 42, CANVAS_HEIGHT - HUD_HEIGHT - 6);
  }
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

export function drawGyroTethers(ctx, gyroNodes, platforms) {
  ctx.save();
  ctx.setLineDash([5, 6]);
  for (const node of gyroNodes) {
    ctx.strokeStyle = node.stabilized
      ? 'rgba(127, 230, 170, 0.45)'
      : 'rgba(255, 174, 66, 0.28)';
    ctx.lineWidth = node.stabilized ? 2 : 1.5;
    for (const p of platforms) {
      if (p.nodeId !== node.id) continue;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y);
      ctx.lineTo(p.x + p.w * 0.5, p.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawGyroNodes(ctx, gyroNodes, selectedIndex) {
  for (let i = 0; i < gyroNodes.length; i++) {
    const node = gyroNodes[i];
    const isSelected = i === selectedIndex;
    ctx.save();
    ctx.translate(node.x, node.y);

    // Selection halo
    if (isSelected) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(0, 0, node.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Target precession notch on outer ring
    const tx = Math.cos(node.targetAngle) * (node.radius + 3);
    const ty = Math.sin(node.targetAngle) * (node.radius + 3);
    ctx.fillStyle = '#7fe6aa';
    ctx.beginPath();
    ctx.arc(tx, ty, 5, 0, Math.PI * 2);
    ctx.fill();

    // Outer gimbal ring
    ctx.save();
    ctx.rotate(node.outerAngle);
    ctx.strokeStyle = node.stabilized ? '#7fe6aa' : '#8c5a3c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, node.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d9b38c';
    ctx.fillRect(-node.radius - 4, -3, 8, 6);
    ctx.fillRect(node.radius - 4, -3, 8, 6);
    ctx.restore();

    // Inner glaze ring
    ctx.save();
    ctx.rotate(node.innerAngle);
    ctx.strokeStyle = node.color;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, node.radius * 0.66, 0, Math.PI * 2);
    ctx.stroke();

    // Precession needle
    ctx.strokeStyle = '#fff5e6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(node.radius * 0.85, 0);
    ctx.stroke();
    ctx.restore();

    // Center ceramic core
    ctx.fillStyle = node.stabilized ? '#7fe6aa' : '#2a1812';
    ctx.strokeStyle = node.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f7ead9';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `[${i + 1}] ${node.name} ${Math.round(node.alignment * 100)}%`,
      0,
      node.radius + 24
    );
    ctx.restore();
  }
}

export function drawPlatforms(ctx, platforms) {
  for (const p of platforms) {
    ctx.save();
    const cx = p.x + p.w * 0.5;
    const cy = p.y + p.h * 0.5;
    ctx.translate(cx, cy);
    ctx.rotate(p.tilt);

    if (p.tilting) {
      ctx.fillStyle = p.stabilized ? '#2b5e4e' : '#5e2f22';
      ctx.strokeStyle = p.stabilized ? '#7fe6aa' : '#ffae42';
    } else {
      ctx.fillStyle = '#4a2b20';
      ctx.strokeStyle = '#9c6644';
    }

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h, 5);
    ctx.fill();
    ctx.stroke();

    // Ceramic tile seams
    ctx.strokeStyle = 'rgba(255, 235, 205, 0.2)';
    ctx.lineWidth = 1;
    for (let sx = -p.w * 0.5 + 24; sx < p.w * 0.5; sx += 24) {
      ctx.beginPath();
      ctx.moveTo(sx, -p.h * 0.5 + 2);
      ctx.lineTo(sx, p.h * 0.5 - 2);
      ctx.stroke();
    }

    // Pivot bolt for tilting platforms
    if (p.tilting) {
      ctx.fillStyle = p.stabilized ? '#7fe6aa' : '#ffd166';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export function drawSeals(ctx, seals, elapsed) {
  for (const s of seals) {
    if (s.collected) continue;
    const bob = Math.sin(elapsed * 4 + s.x) * 3;
    ctx.save();
    ctx.translate(s.x, s.y + bob);
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, s.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a2511';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawThermalCracks(ctx, thermalCracks, elapsed) {
  if (!thermalCracks || thermalCracks.length === 0) return;
  ctx.save();
  for (const c of thermalCracks) {
    if (!c.active) continue;
    const { x1, y1, x2, y2 } = getCrackEndpoints(c);
    const pulse = 0.7 + Math.sin(elapsed * 10 + c.x) * 0.3;

    // Outer heat glow
    ctx.strokeStyle = `rgba(255, 87, 34, ${0.45 * pulse})`;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Jagged molten core
    ctx.strokeStyle = '#ffeb99';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    const mx = (x1 + x2) * 0.5 + Math.sin(elapsed * 14) * 4;
    const my = (y1 + y2) * 0.5 + Math.cos(elapsed * 14) * 4;
    ctx.lineTo(mx, my);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawTrailingShadow(ctx, shadowHazard, elapsed) {
  if (!shadowHazard) return;
  ctx.save();

  // Retrace trail
  if (shadowHazard.trail && shadowHazard.trail.length > 1) {
    ctx.strokeStyle = 'rgba(20, 12, 24, 0.55)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    shadowHazard.trail.forEach((pt, idx) => {
      const cx = pt.x + shadowHazard.w * 0.5;
      const cy = pt.y + shadowHazard.h * 0.5;
      if (idx === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
  }

  const sx = shadowHazard.x + shadowHazard.w * 0.5;
  const sy = shadowHazard.y + shadowHazard.h * 0.5;
  const pulse = 1 + Math.sin(elapsed * 8) * 0.08;

  ctx.translate(sx, sy);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(18, 10, 22, 0.9)';
  ctx.strokeStyle = '#ff4d6d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-shadowHazard.w * 0.5, -shadowHazard.h * 0.5, shadowHazard.w, shadowHazard.h, 8);
  ctx.fill();
  ctx.stroke();

  // Glowing shadow eyes
  ctx.fillStyle = '#ff4d6d';
  ctx.fillRect(-6, -7, 4, 4);
  ctx.fillRect(2, -7, 4, 4);
  ctx.restore();
}

export function drawPlayer(ctx, player) {
  if (!player) return;
  ctx.save();
  if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 14) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const cx = player.x + player.w * 0.5;
  const cy = player.y + player.h * 0.5;
  ctx.translate(cx, cy);

  // Artisan tunic / apron
  ctx.fillStyle = '#d96b27';
  ctx.strokeStyle = '#ffe4c4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-11, -4, 22, 21, 5);
  ctx.fill();
  ctx.stroke();

  // Ceramic kiln mask / head
  ctx.fillStyle = '#f5ebe0';
  ctx.strokeStyle = '#5c3424';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -10, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Visor eyes facing movement direction
  ctx.fillStyle = '#2b1510';
  const eyeOffset = player.facing * 3;
  ctx.fillRect(eyeOffset - 3, -12, 3, 4);
  ctx.fillRect(eyeOffset + 2, -12, 3, 4);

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
