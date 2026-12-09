class KilnAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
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

  playTone(freq, duration, type = 'sine', gainPeak = 0.12, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this.playTone(240, 0.14, 'triangle', 0.1, 440);
  }

  playPrecess() {
    this.playTone(320, 0.06, 'sine', 0.04, 360);
  }

  playStabilize() {
    this.playTone(520, 0.18, 'triangle', 0.11, 780);
  }

  playJolt() {
    this.playTone(95, 0.34, 'sawtooth', 0.14, 48);
  }

  playSeal() {
    this.playTone(587, 0.12, 'sine', 0.11, 880);
    setTimeout(() => this.playTone(880, 0.16, 'triangle', 0.09, 1174), 70);
  }

  playWin() {
    [440, 554, 659, 880].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.22, 'triangle', 0.11), idx * 90);
    });
  }

  playLose() {
    this.playTone(220, 0.38, 'sawtooth', 0.12, 75);
  }
}

export const kilnAudio = new KilnAudio();
