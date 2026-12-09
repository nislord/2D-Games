import { isLaneInTargetBand, VESSEL_H, VESSEL_W, VESSEL_X } from './clepsydra.js';
import { GATE_H, GATE_W, GATE_X } from './gates.js';
import { SPILL_ROUTE_X } from './spills.js';
import { state } from './state.js';

export const CANVAS_W = 960;
export const CANVAS_H = 600;

function drawParchmentStudio(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, '#f5ebd4');
  grad.addColorStop(0.55, '#ecdbb7');
  grad.addColorStop(1, '#dfc89b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle calligraphy grid lines
  ctx.strokeStyle = 'rgba(110, 82, 48, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 48; x < CANVAS_W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 76);
    ctx.lineTo(x, CANVAS_H - 22);
    ctx.stroke();
  }
  for (let y = 96; y < CANVAS_H - 20; y += 48) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(CANVAS_W - 24, y);
    ctx.stroke();
  }

  // Outer ink-stroke scroll border
  ctx.strokeStyle = '#3d2e1e';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 72, CANVAS_W - 28, CANVAS_H - 86);
  ctx.strokeStyle = 'rgba(61, 46, 30, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 78, CANVAS_W - 40, CANVAS_H - 98);

  // Draw scroll lane corridors
  for (const lane of state.lanes) {
    const isActive = lane.index === state.activeLane;
    ctx.fillStyle = isActive ? 'rgba(255, 250, 238, 0.55)' : 'rgba(225, 206, 170, 0.42)';
    ctx.strokeStyle = isActive ? '#b86b1b' : 'rgba(90, 68, 42, 0.35)';
    ctx.lineWidth = isActive ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(70, lane.y - 78, CANVAS_W - 140, 156, 12);
    ctx.fill();
    ctx.stroke();

    // Ink-stroke route guide line from vessel to gate
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = isActive ? 'rgba(30, 132, 114, 0.45)' : 'rgba(70, 56, 40, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(VESSEL_X + VESSEL_W / 2 + 10, lane.y);
    ctx.lineTo(GATE_X - 10, lane.y);
    ctx.stroke();
    ctx.restore();

    // Lane label badge
    ctx.fillStyle = isActive ? '#8f4b10' : '#6c5a44';
    ctx.font = '700 11px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(lane.label, 84, lane.y - 56);
  }
}

export function renderScene(ctx, drawHudFn) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawParchmentStudio(ctx);
  if (drawHudFn) {
    drawHudFn(ctx);
  }
}
