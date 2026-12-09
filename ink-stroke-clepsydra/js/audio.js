class SoundEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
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

  tone(freq, duration, type = 'sine', volume = 0.12, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playDrip() {
    this.tone(720 + Math.random() * 140, 0.06, 'sine', 0.04, 480);
  }

  playSiphonTick() {
    this.tone(320, 0.04, 'triangle', 0.05, 260);
  }

  playGateSuccess() {
    this.tone(523.25, 0.12, 'triangle', 0.14);
    setTimeout(() => this.tone(659.25, 0.14, 'triangle', 0.14), 70);
    setTimeout(() => this.tone(783.99, 0.22, 'sine', 0.15), 140);
  }

  playMisfire() {
    this.tone(180, 0.18, 'sawtooth', 0.12, 95);
  }

  playRedlineWarn() {
    this.tone(440, 0.09, 'square', 0.05, 390);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.tone(n, 0.22, 'triangle', 0.14), i * 95);
    });
  }

  playLose() {
    const notes = [330, 277.18, 220, 164.81];
    notes.forEach((n, i) => {
      setTimeout(() => this.tone(n, 0.22, 'sawtooth', 0.1), i * 110);
    });
  }
}

export const audio = new SoundEngine();
