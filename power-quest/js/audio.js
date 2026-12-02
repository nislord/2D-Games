// Procedural Web Audio API Sound Effects & Chiptune Music
window.PowerAudio = (function () {
  let ctx = null;
  let musicInterval = null;
  let musicStep = 0;
  let currentTheme = 0;
  let musicVol = 0.4;
  let sfxVol = 0.65;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function setVolumes(mVol, sVol) {
    musicVol = Math.max(0, Math.min(1, mVol));
    sfxVol = Math.max(0, Math.min(1, sVol));
  }

  function playTone(freq, duration, type = 'square', vol = 0.2, slideTo = null, delay = 0) {
    const c = ensureContext();
    if (!c || sfxVol <= 0.01) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(vol * sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, vol = 0.2, delay = 0) {
    const c = ensureContext();
    if (!c || sfxVol <= 0.01) return;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = c.createGain();
    const now = c.currentTime + delay;
    gain.gain.setValueAtTime(vol * sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  const sfx = {
    jump() {
      playTone(220, 0.14, 'square', 0.16, 480);
    },
    shoot() {
      playTone(740, 0.09, 'sawtooth', 0.16, 180);
      playNoise(0.05, 0.08);
    },
    reload() {
      playTone(320, 0.07, 'triangle', 0.16, 440, 0);
      playTone(480, 0.09, 'triangle', 0.16, 680, 0.12);
    },
    hit() {
      playTone(180, 0.08, 'sawtooth', 0.18, 90);
    },
    explosion() {
      playNoise(0.28, 0.3);
      playTone(130, 0.25, 'sawtooth', 0.22, 36);
    },
    battery() {
      playTone(440, 0.08, 'sine', 0.2, 660, 0);
      playTone(660, 0.12, 'sine', 0.2, 990, 0.07);
    },
    crystal() {
      playTone(660, 0.07, 'triangle', 0.2, 880, 0);
      playTone(990, 0.1, 'triangle', 0.2, 1320, 0.06);
    },
    ammo() {
      playTone(360, 0.07, 'square', 0.14, 520, 0);
      playTone(520, 0.07, 'square', 0.14, 620, 0.06);
    },
    health() {
      playTone(392, 0.09, 'sine', 0.2, 523, 0);
      playTone(523, 0.12, 'sine', 0.2, 784, 0.08);
    },
    switch() {
      playTone(300, 0.06, 'square', 0.16, 450, 0);
      playTone(540, 0.09, 'square', 0.16, 600, 0.06);
    },
    door() {
      playTone(150, 0.22, 'sawtooth', 0.18, 280);
    },
    portal() {
      playTone(330, 0.14, 'sine', 0.2, 660, 0);
      playTone(495, 0.14, 'sine', 0.2, 990, 0.1);
      playTone(660, 0.22, 'sine', 0.2, 1320, 0.2);
    },
    hurt() {
      playTone(210, 0.16, 'sawtooth', 0.24, 70);
      playNoise(0.1, 0.14);
    },
    emergency() {
      playTone(520, 0.1, 'square', 0.18, 300, 0);
      playTone(520, 0.1, 'square', 0.18, 300, 0.18);
    },
    click() {
      playTone(520, 0.05, 'triangle', 0.14, 640);
    },
    upgrade() {
      playTone(440, 0.08, 'triangle', 0.18, 550, 0);
      playTone(554, 0.08, 'triangle', 0.18, 660, 0.07);
      playTone(659, 0.14, 'triangle', 0.2, 880, 0.14);
    },
    victory() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, idx) => playTone(n, 0.16, 'triangle', 0.22, n * 1.02, idx * 0.12));
    },
    gameover() {
      const notes = [330, 294, 262, 196];
      notes.forEach((n, idx) => playTone(n, 0.18, 'sawtooth', 0.18, n * 0.9, idx * 0.14));
    }
  };

  // Level-themed pentatonic/minor arpeggio patterns
  const melodies = [
    [261.6, 329.6, 392.0, 523.3, 392.0, 329.6, 293.7, 392.0], // 0: Menu / Green Valley
    [220.0, 261.6, 329.6, 293.7, 220.0, 246.9, 293.7, 329.6], // 1: Dark Forest
    [196.0, 233.1, 293.7, 261.6, 196.0, 220.0, 261.6, 311.1], // 2: Underground Cave
    [174.6, 220.0, 261.6, 220.0, 196.0, 246.9, 293.7, 246.9], // 3: Abandoned Factory
    [164.8, 196.0, 246.9, 329.6, 293.7, 246.9, 220.0, 196.0], // 4: Danger Zone
    [220.0, 293.7, 349.2, 440.0, 392.0, 349.2, 329.6, 293.7]  // 5: Final Escape
  ];

  function startMusic(themeIndex = 0) {
    stopMusic();
    currentTheme = themeIndex % melodies.length;
    musicStep = 0;
    musicInterval = setInterval(() => {
      if (musicVol <= 0.01) return;
      const c = ensureContext();
      if (!c || c.state !== 'running') return;
      const pattern = melodies[currentTheme];
      const note = pattern[musicStep % pattern.length];
      const now = c.currentTime;

      // Lead synth
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.055 * musicVol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.28);

      // Bass pulse on even steps
      if (musicStep % 2 === 0) {
        const bass = c.createOscillator();
        const bGain = c.createGain();
        bass.type = 'sine';
        bass.frequency.setValueAtTime(note * 0.5, now);
        bGain.gain.setValueAtTime(0.06 * musicVol, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        bass.connect(bGain);
        bGain.connect(c.destination);
        bass.start(now);
        bass.stop(now + 0.36);
      }

      musicStep++;
    }, 320);
  }

  function stopMusic() {
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
  }

  return {
    ensureContext,
    setVolumes,
    sfx,
    startMusic,
    stopMusic
  };
})();
