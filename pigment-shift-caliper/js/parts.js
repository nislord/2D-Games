import { CANVAS_W, PIGMENTS } from './state.js';
import { sound } from './audio.js';

const SHAPES = ['pod', 'gear', 'prism'];
const WIDTH_PRESETS = [24, 34, 44, 54, 66];

export function spawnPart(state, levelConfig) {
  const laneCount = levelConfig.lanes.length;
  const laneIdx = Math.floor(Math.random() * laneCount);
  const lane = levelConfig.lanes[laneIdx];

  const dir = state.tide.direction;
  const startX = dir > 0 ? -36 : CANVAS_W + 36;
  const width = WIDTH_PRESETS[Math.floor(Math.random() * WIDTH_PRESETS.length)];
  const pigmentIndex = Math.floor(Math.random() * PIGMENTS.length);
  const shape = SHAPES[state.nextPartId % SHAPES.length];

  state.parts.push({
    id: state.nextPartId++,
    lane: laneIdx,
    x: startX,
    y: lane.y,
    vx: dir * state.tide.speed,
    width,
    pigmentIndex,
    shape,
    rotation: Math.random() * Math.PI * 2,
    resolved: false,
    sorted: false,
    fade: 1
  });
}

function emitParticles(state, x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 55 + Math.random() * 120;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 2.5 + Math.random() * 3,
      color,
      life: 0.55 + Math.random() * 0.3,
      maxLife: 0.85
    });
  }
}

export function updateParts(state, levelConfig, dt) {
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnPart(state, levelConfig);
    state.spawnTimer = state.spawnInterval;
  }

  for (let i = state.parts.length - 1; i >= 0; i--) {
    const part = state.parts[i];
    const targetVx = state.tide.direction * state.tide.speed;
    part.vx += (targetVx - part.vx) * Math.min(1, dt * 6);
    part.x += part.vx * dt;
    part.rotation += dt * 1.4 * state.tide.direction;

    if (part.resolved) {
      part.fade -= dt * 2.2;
      if (part.fade <= 0 || part.x < -80 || part.x > CANVAS_W + 80) {
        state.parts.splice(i, 1);
      }
      continue;
    }

    // Check collision / sorting against the lane's caliper
    const cal = state.calipers[part.lane];
    if (cal && Math.abs(part.x - cal.x) <= 14) {
      part.resolved = true;
      const pigmentMatch = part.pigmentIndex === cal.pigmentIndex;
      const widthDiff = Math.abs(cal.width - part.width);
      const widthMatch = widthDiff <= cal.tolerance;

      if (pigmentMatch && widthMatch) {
        part.sorted = true;
        state.sortedCount += 1;
        state.streak += 1;
        state.bestStreak = Math.max(state.bestStreak, state.streak);
        const pts = 100 + (state.streak - 1) * 25;
        state.score += pts;
        state.overwhelm = Math.max(0, state.overwhelm - 4);
        cal.flashColor = PIGMENTS[cal.pigmentIndex].color;
        cal.flashTimer = 0.35;
        emitParticles(state, cal.x, cal.y, PIGMENTS[cal.pigmentIndex].color, 16);
        state.floatingTexts.push({
          x: cal.x,
          y: cal.y - 46,
          text: state.streak > 1 ? `EXACT +${pts} (x${state.streak})` : `SORTED +${pts}`,
          color: '#00f5d4',
          life: 1.0,
          maxLife: 1.0
        });
        sound.playSortSuccess(state.streak);
      } else {
        part.sorted = false;
        state.missedCount += 1;
        state.streak = 0;
        state.overwhelm = Math.min(100, state.overwhelm + 14);
        state.overwhelmAlertFlash = 0.5;
        cal.flashColor = '#ff4b5c';
        cal.flashTimer = 0.4;
        emitParticles(state, cal.x, cal.y, '#ff4b5c', 12);
        let reason = 'MIS-SORT!';
        if (!pigmentMatch) reason = 'WRONG PIGMENT!';
        else if (cal.width < part.width) reason = 'TOO NARROW!';
        else reason = 'TOO WIDE!';
        state.floatingTexts.push({
          x: cal.x,
          y: cal.y - 46,
          text: reason,
          color: '#ff6b7a',
          life: 1.1,
          maxLife: 1.1
        });
        sound.playMisSort();
      }
    } else if (part.x < -90 || part.x > CANVAS_W + 90) {
      state.parts.splice(i, 1);
    }
  }
}
