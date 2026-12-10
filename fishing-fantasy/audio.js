// Procedural Web Audio API SFX for FISHING FANTASY

const VOICE_STORAGE_KEY = 'fishing_fantasy_voices_v1';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.cachedVoice = null;
    this.customVoices = this._loadCustomVoices();
    this._initVoices();
  }

  _loadCustomVoices() {
    try {
      const raw = localStorage.getItem(VOICE_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  saveCustomVoice(creatureId, dataUrl) {
    this.customVoices[creatureId] = dataUrl;
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, JSON.stringify(this.customVoices));
    } catch (e) {
      console.warn('Voice storage full', e);
    }
  }

  removeCustomVoice(creatureId) {
    delete this.customVoices[creatureId];
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, JSON.stringify(this.customVoices));
    } catch {}
  }

  hasCustomVoice(creatureId) {
    return Boolean(this.customVoices[creatureId]);
  }

  _initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickBest = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return;
      const en = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
      // Prefer high-quality neural / online / Google voices over robotic SAPI voices
      const priority = [
        (v) => /natural|neural|online/i.test(v.name) && /aria|jenny|guy|ryan|sonia|libby|davis|tony/i.test(v.name),
        (v) => /natural|neural|online/i.test(v.name),
        (v) => /google us english|google uk english/i.test(v.name),
        (v) => /samantha|alex|daniel|karen/i.test(v.name),
        (v) => !v.localService
      ];
      for (const match of priority) {
        const found = en.find(match);
        if (found) {
          this.cachedVoice = found;
          return;
        }
      }
      this.cachedVoice = en[0] || voices[0] || null;
    };
    pickBest();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = pickBest;
    }
  }

  _ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, dur, type = 'square', vol = 0.08, delay = 0, slideTo = null) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playCast() {
    this._tone(240, 0.16, 'triangle', 0.09, 0, 620);
  }

  playSplash() {
    this._tone(190, 0.12, 'sawtooth', 0.06, 0, 75);
    this._tone(320, 0.1, 'sine', 0.07, 0.04, 140);
  }

  playBite() {
    this._tone(740, 0.08, 'square', 0.1, 0);
    this._tone(980, 0.12, 'square', 0.1, 0.09);
  }

  playReelTick() {
    this._tone(420, 0.03, 'triangle', 0.03, 0, 500);
  }

  playCatch(rarity) {
    if (rarity === 'Legendary') {
      const notes = [523, 659, 784, 1046, 1318, 1568];
      notes.forEach((n, i) => this._tone(n, 0.16, 'square', 0.09, i * 0.08));
    } else if (rarity === 'Epic') {
      [440, 554, 659, 880].forEach((n, i) => this._tone(n, 0.14, 'triangle', 0.09, i * 0.08));
    } else {
      [440, 587, 740].forEach((n, i) => this._tone(n, 0.11, 'triangle', 0.08, i * 0.07));
    }
  }

  playEscape() {
    this._tone(320, 0.14, 'sawtooth', 0.07, 0, 140);
    this._tone(210, 0.18, 'sawtooth', 0.06, 0.12, 90);
  }

  playCoin() {
    this._tone(987, 0.07, 'square', 0.07, 0);
    this._tone(1318, 0.14, 'square', 0.07, 0.07);
  }

  playLevelUp() {
    [523, 659, 784, 1046].forEach((n, i) => this._tone(n, 0.14, 'square', 0.08, i * 0.09));
  }

  playNewDiscovery() {
    [587, 740, 880, 1175, 1480].forEach((n, i) => this._tone(n, 0.15, 'triangle', 0.1, i * 0.07));
  }

  playSecret() {
    [659, 880, 1175, 1318, 1760].forEach((n, i) => this._tone(n, 0.18, 'sine', 0.1, i * 0.08));
  }

  playTravel() {
    this._tone(330, 0.18, 'sine', 0.08, 0, 660);
    this._tone(495, 0.22, 'sine', 0.07, 0.12, 880);
  }

  speakFishName(text, creatureId = null) {
    if (!this.enabled) return;
    if (creatureId && this.customVoices[creatureId]) {
      try {
        const audio = new Audio(this.customVoices[creatureId]);
        audio.volume = 1.0;
        audio.play().catch(() => {});
        return;
      } catch {}
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.0;
      utter.pitch = 1.0;
      utter.volume = 0.92;
      if (!this.cachedVoice) this._initVoices();
      if (this.cachedVoice) utter.voice = this.cachedVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis restrictions
    }
  }
}

const SFX = new SoundEngine();
