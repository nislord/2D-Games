class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.lastAnodeWarn = 0;
    this.lastSlitTick = 0;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, duration = 0.1, type = 'sine', gainPeak = 0.08, slideTo = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSlitAdjust(narrowing) {
    const now = performance.now();
    if (now - this.lastSlitTick < 55) return;
    this.lastSlitTick = now;
    this.playTone(narrowing ? 540 : 340, 0.055, 'triangle', 0.04, narrowing ? 680 : 280);
  }

  playNodeSwitch() {
    this.playTone(440, 0.07, 'sine', 0.05, 620);
  }

  playApertureLock() {
    this.playTone(587.33, 0.14, 'triangle', 0.08, 880);
    setTimeout(() => this.playTone(880, 0.18, 'sine', 0.07, 1174.66), 70);
  }

  playAnodeWarning() {
    const now = performance.now();
    if (now - this.lastAnodeWarn < 450) return;
    this.lastAnodeWarn = now;
    this.playTone(170, 0.14, 'sawtooth', 0.055, 130);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.22, 'triangle', 0.08), i * 85);
    });
  }

  playLose() {
    const notes = [280, 220, 155];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.24, 'sawtooth', 0.065, n * 0.78), i * 110);
    });
  }
}

export const sfx = new SoundEngine();
