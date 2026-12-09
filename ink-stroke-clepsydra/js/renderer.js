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

function drawClepsydras(ctx) {
  for (const lane of state.lanes) {
    const isActive = lane.index === state.activeLane;
    const vx = VESSEL_X - VESSEL_W / 2;
    const vy = lane.y - VESSEL_H / 2;
    const inTarget = isLaneInTargetBand(lane);

    // Siphon overhead pipe & valve dial
    ctx.strokeStyle = '#3c2c1e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(VESSEL_X - 65, vy - 24);
    ctx.lineTo(VESSEL_X, vy - 24);
    ctx.lineTo(VESSEL_X, vy - 10);
    ctx.stroke();

    // Siphon valve knob
    const valveX = VESSEL_X - 42;
    const valveY = vy - 24;
    ctx.fillStyle = isActive ? '#d98a2b' : '#8c775c';
    ctx.strokeStyle = '#241a10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(valveX, valveY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Valve needle angle based on siphon rate (0..1)
    const angle = -Math.PI * 0.75 + lane.siphon * Math.PI * 1.5;
    ctx.strokeStyle = '#1b1713';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(valveX, valveY);
    ctx.lineTo(valveX + Math.cos(angle) * 9, valveY + Math.sin(angle) * 9);
    ctx.stroke();

    // Siphon percentage label
    ctx.fillStyle = '#3d2e1e';
    ctx.font = '700 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`SIPHON ${Math.round(lane.siphon * 100)}%`, VESSEL_X - 42, vy - 41);

    // Glass clepsydra vessel body
    ctx.fillStyle = 'rgba(255, 253, 247, 0.78)';
    ctx.strokeStyle = lane.overflowFlash > 0 ? '#c8372d' : isActive ? '#241a10' : '#5e4c3a';
    ctx.lineWidth = isActive ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.roundRect(vx, vy, VESSEL_W, VESSEL_H, 10);
    ctx.fill();
    ctx.stroke();

    // Water/ink fill inside vessel
    const fillH = Math.max(0, Math.min(VESSEL_H - 4, lane.level * (VESSEL_H - 4)));
    const fillY = vy + VESSEL_H - 2 - fillH;
    const inkGrad = ctx.createLinearGradient(0, fillY, 0, vy + VESSEL_H);
    if (inTarget) {
      inkGrad.addColorStop(0, '#2ca892');
      inkGrad.addColorStop(1, '#165e52');
    } else {
      inkGrad.addColorStop(0, '#3a6289');
      inkGrad.addColorStop(1, '#1c334a');
    }
    ctx.fillStyle = inkGrad;
    ctx.beginPath();
    ctx.roundRect(vx + 3, fillY, VESSEL_W - 6, fillH, [0, 0, 7, 7]);
    ctx.fill();

    // Target band bracket on vessel
    const bandTop = vy + VESSEL_H - lane.targetBand[1] * VESSEL_H;
    const bandBot = vy + VESSEL_H - lane.targetBand[0] * VESSEL_H;
    ctx.fillStyle = inTarget ? 'rgba(30, 132, 114, 0.28)' : 'rgba(217, 138, 43, 0.22)';
    ctx.fillRect(vx - 6, bandTop, VESSEL_W + 12, bandBot - bandTop);
    ctx.strokeStyle = inTarget ? '#1e8472' : '#d98a2b';
    ctx.lineWidth = 2;
    ctx.strokeRect(vx - 6, bandTop, VESSEL_W + 12, bandBot - bandTop);

    // Current level readout
    ctx.fillStyle = inTarget ? '#146354' : '#3d2e1e';
    ctx.font = '800 12px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(lane.level * 100)}%`, VESSEL_X, vy + VESSEL_H + 17);
  }

  // Animated water-drip particles
  ctx.fillStyle = '#247ba0';
  for (const d of state.drips) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderScene(ctx, drawHudFn) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawParchmentStudio(ctx);
  drawClepsydras(ctx);
  if (drawHudFn) {
    drawHudFn(ctx);
  }
}
