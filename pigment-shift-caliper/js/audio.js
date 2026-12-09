class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.lastTickTime = 0;
  }

  ensureContext() {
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

  setEnabled(flag) {
    this.enabled = flag;
  }

  playTone(freq, duration, type = 'sine', gainVal = 0.08, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playVernierTick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = performance.now();
    if (now - this.lastTickTime < 45) return;
    this.lastTickTime = now;
    this.playTone(620, 0.03, 'triangle', 0.035, 480);
  }

  playPigmentShift(pigmentIdx) {
    const freqs = [523.25, 659.25, 783.99];
    const f = freqs[pigmentIdx % freqs.length];
    this.playTone(f, 0.11, 'sine', 0.07, f * 1.15);
  }

  playSortSuccess(streak = 1) {
    const base = 440 + Math.min(streak, 8) * 35;
    this.playTone(base, 0.14, 'triangle', 0.09, base * 1.25);
    setTimeout(() => this.playTone(base * 1.5, 0.18, 'sine', 0.07), 55);
  }

  playMisSort() {
    this.playTone(170, 0.22, 'sawtooth', 0.08, 95);
  }

  playTideReverse() {
    this.playTone(220, 0.35, 'sine', 0.07, 130);
    setTimeout(() => this.playTone(150, 0.3, 'triangle', 0.06, 260), 160);
  }

  playPredatorAlert() {
    this.playTone(280, 0.16, 'square', 0.065, 190);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.24, 'triangle', 0.09), i * 90);
    });
  }

  playLose() {
    const notes = [330, 277.18, 220, 146.83];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.28, 'sawtooth', 0.07), i * 110);
    });
  }
}

export const sound = new SoundEngine();
