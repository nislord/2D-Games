import { CALIPER_MIN_WIDTH, CALIPER_MAX_WIDTH, PIGMENTS } from './state.js';
import { sound } from './audio.js';

export function createCaliper({ id, lane, x, y, width = 42, pigmentIndex = 0, tolerance = 5 }) {
  return {
    id,
    lane,
    x,
    y,
    width,
    targetWidth: width,
    pigmentIndex,
    tolerance,
    vernierOffset: 0,
    pulse: 0,
    flashColor: null,
    flashTimer: 0,
    lastAdjustedAt: -10
  };
}

export function adjustCaliperWidth(state, caliperIndex, delta) {
  const cal = state.calipers[caliperIndex];
  if (!cal) return false;
  const prev = cal.targetWidth;
  cal.targetWidth = Math.max(CALIPER_MIN_WIDTH, Math.min(CALIPER_MAX_WIDTH, cal.targetWidth + delta));
  if (Math.abs(cal.targetWidth - prev) > 0.01) {
    cal.lastAdjustedAt = state.time;
    state.isAdjustingThisFrame = true;
    sound.playVernierTick();
    return true;
  }
  return false;
}

export function setCaliperWidth(state, caliperIndex, newWidth) {
  const cal = state.calipers[caliperIndex];
  if (!cal) return false;
  const clamped = Math.max(CALIPER_MIN_WIDTH, Math.min(CALIPER_MAX_WIDTH, newWidth));
  if (Math.abs(clamped - cal.targetWidth) > 0.25) {
    cal.targetWidth = clamped;
    cal.lastAdjustedAt = state.time;
    state.isAdjustingThisFrame = true;
    sound.playVernierTick();
    return true;
  }
  return false;
}

export function shiftCaliperPigment(state, caliperIndex, step = 1) {
  const cal = state.calipers[caliperIndex];
  if (!cal) return;
  cal.pigmentIndex = (cal.pigmentIndex + step + PIGMENTS.length) % PIGMENTS.length;
  cal.pulse = 1;
  cal.lastAdjustedAt = state.time;
  state.isAdjustingThisFrame = true;
  sound.playPigmentShift(cal.pigmentIndex);
}

export function setCaliperPigment(state, caliperIndex, pigmentIdx) {
  const cal = state.calipers[caliperIndex];
  if (!cal || pigmentIdx < 0 || pigmentIdx >= PIGMENTS.length) return;
  if (cal.pigmentIndex !== pigmentIdx) {
    cal.pigmentIndex = pigmentIdx;
    cal.pulse = 1;
    cal.lastAdjustedAt = state.time;
    state.isAdjustingThisFrame = true;
    sound.playPigmentShift(cal.pigmentIndex);
  }
}

export function updateCalipers(state, dt) {
  for (const cal of state.calipers) {
    // Smooth spring interpolation toward targetWidth
    const diff = cal.targetWidth - cal.width;
    cal.width += diff * Math.min(1, dt * 18);
    cal.vernierOffset = (cal.width - CALIPER_MIN_WIDTH) / (CALIPER_MAX_WIDTH - CALIPER_MIN_WIDTH);
    if (cal.pulse > 0) cal.pulse = Math.max(0, cal.pulse - dt * 3.2);
    if (cal.flashTimer > 0) cal.flashTimer = Math.max(0, cal.flashTimer - dt);
  }
}
