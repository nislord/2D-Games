// POWER QUEST: THE LAST BATTERY — Pure HTML5 Canvas & Vanilla JS
// Easy to customize: tweak DRAIN_RATES, WEAPONS, or POWER_LEVELS!
(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // =========================================================================
  // 1. CUSTOMIZABLE GAME CONSTANTS
  // =========================================================================
  const SAVE_KEY = 'power_quest_last_battery_v2';
  const GRAVITY = 1050;
  const DRAIN_RATES = {
    idle: 2.8,       // Passive suit life-support drain per second
    walk: 11.0,      // Walking drain per second (very fast!)
    sprint: 19.0,    // Overdrive sprint drain per second
    jump: 8.5,       // Jump burst cost
    jetBoost: 11.0,  // Mid-air double-jump jet cost
    shield: 12,      // [Q] Energy Shield cost
    emp: 10          // [F] EMP Blast cost
  };

  // =========================================================================
  // 2. SIMPLE WEB AUDIO SYNTHESIZER (No external audio files needed)
  // =========================================================================
  let audioCtx = null;
  let musicTimer = null;
  let musicStep = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  }

  function playTone(freq, dur, type, vol, slideTo) {
    if (!audioCtx || saveData.settings.sfxVol <= 0.01) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(25, slideTo), now + dur);
    gain.gain.setValueAtTime((vol || 0.16) * saveData.settings.sfxVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  const sfx = {
    jump: () => playTone(230, 0.13, 'square', 0.14, 480),
    shoot: () => playTone(700, 0.08, 'sawtooth', 0.14, 180),
    monsterGun: () => playTone(260, 0.15, 'sawtooth', 0.2, 85),
    reload: () => playTone(340, 0.12, 'triangle', 0.15, 620),
    hit: () => playTone(180, 0.07, 'sawtooth', 0.15, 90),
    explosion: () => playTone(120, 0.25, 'sawtooth', 0.24, 35),
    battery: () => playTone(460, 0.14, 'sine', 0.18, 920),
    crystal: () => playTone(680, 0.14, 'triangle', 0.18, 1280),
    pickup: () => playTone(390, 0.12, 'square', 0.14, 740),
    shield: () => playTone(300, 0.22, 'sine', 0.18, 660),
    emp: () => playTone(520, 0.28, 'sawtooth', 0.22, 110),
    switch: () => playTone(420, 0.12, 'square', 0.16, 640),
    hurt: () => playTone(190, 0.18, 'sawtooth', 0.22, 70),
    portal: () => playTone(360, 0.3, 'sine', 0.2, 1100)
  };

  function startMusic() {
    if (musicTimer) clearInterval(musicTimer);
    const notes = [220, 261.6, 329.6, 392, 329.6, 293.7, 246.9, 293.7];
    musicTimer = setInterval(() => {
      if (!audioCtx || audioCtx.state !== 'running' || saveData.settings.musicVol <= 0.01) return;
      const n = notes[musicStep % notes.length];
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n, now);
      gain.gain.setValueAtTime(0.05 * saveData.settings.musicVol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
      musicStep++;
    }, 330);
  }

  // =========================================================================
  // 3. SAVE / LOAD & UPGRADES (localStorage)
  // =========================================================================
  function defaultSave() {
    return {
      hasStarted: false,
      unlockedLevel: 1,
      currentLevel: 1,
      crystals: 0,
      totalScore: 0,
      upgrades: { battery: 0, health: 0, damage: 0, ammo: 0, speed: 0 },
      levelStats: {},
      settings: { musicVol: 0.4, sfxVol: 0.65 }
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const p = JSON.parse(raw);
      return {
        ...defaultSave(),
        ...p,
        upgrades: { ...defaultSave().upgrades, ...(p.upgrades || {}) },
        settings: { ...defaultSave().settings, ...(p.settings || {}) },
        levelStats: p.levelStats || {}
      };
    } catch (e) {
      return defaultSave();
    }
  }

  function writeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (e) {}
  }

  let saveData = loadSave();

  function getStats() {
    const u = saveData.upgrades;
    return {
      maxBattery: 100 + u.battery * 20,
      maxHealth: 100 + u.health * 25,
      damage: 16 + u.damage * 6,
      magSize: 12 + u.ammo * 4,
      startReserve: 36 + u.ammo * 12,
      maxReserve: 64 + u.ammo * 16,
      walkSpeed: Math.round(190 * (1 + u.speed * 0.1)),
      sprintSpeed: Math.round(295 * (1 + u.speed * 0.1))
    };
  }

  // =========================================================================
  // 4. GAME STATE VARIABLES
  // =========================================================================
  let screen = 'menu'; // 'menu' | 'playing' | 'paused' | 'gameover' | 'upgrade'
  let level = null;
  let stats = getStats();
  let camX = 0;
  let shakeTime = 0;
  let elapsedSec = 0;
  let lastTime = 0;

  // Player state
  let player = {};
  let keys = {};
  let mouse = { x: W / 2, y: H / 2 };

  // Dynamic world entities
  let platforms = [];
  let movingPlats = [];
  let spikes = [];
  let electricTraps = [];
  let fallingRocks = [];
  let switches = [];
  let doors = [];
  let falseWalls = [];
  let batteries = [];
  let boosters = [];
  let crystals = [];
  let ammoPacks = [];
  let healthPacks = [];
  let enemies = [];
  let playerBullets = [];
  let enemyBullets = [];
  let particles = [];
  let empRings = [];
  let trails = [];
  let popups = [];

  // Level counters
  let batteriesCollected = 0;
  let enemiesDefeated = 0;
  let score = 0;
  let crystalsEarned = 0;
  let comboCount = 0;
  let comboTimer = 0;
  let promptMsg = '';

  // =========================================================================
  // 5. DOM REFERENCES & UI HANDLERS
  // =========================================================================
  const el = (id) => document.getElementById(id);

  function showOverlay(name) {
    ['menu-overlay', 'levels-overlay', 'settings-overlay', 'pause-overlay', 'gameover-overlay', 'upgrade-overlay'].forEach((id) => {
      el(id).classList.add('hidden');
    });
    if (name) el(name).classList.remove('hidden');
    const inGame = screen === 'playing' || screen === 'paused' || screen === 'gameover';
    el('hud').classList.toggle('hidden', !inGame);
    el('ability-bar').classList.toggle('hidden', !inGame);
  }

  function refreshMenu() {
    el('btn-continue').disabled = !saveData.hasStarted;
    el('btn-continue').textContent = saveData.hasStarted ? `CONTINUE (SECTOR ${saveData.currentLevel})` : 'CONTINUE';
    el('save-summary').textContent = `Crystals: ${saveData.crystals} | Unlocked: ${saveData.unlockedLevel}/6 | Total Score: ${saveData.totalScore}`;
    el('music-val').textContent = `${Math.round(saveData.settings.musicVol * 100)}%`;
    el('sfx-val').textContent = `${Math.round(saveData.settings.sfxVol * 100)}%`;
  }

  el('btn-new').onclick = () => {
    ensureAudio();
    saveData = defaultSave();
    saveData.hasStarted = true;
    writeSave();
    startLevel(1);
  };

  el('btn-continue').onclick = () => {
    if (!saveData.hasStarted) return;
    ensureAudio();
    startLevel(saveData.currentLevel);
  };

  el('btn-levels').onclick = () => {
    ensureAudio();
    const grid = el('levels-grid');
    grid.innerHTML = '';
    window.POWER_LEVELS.forEach((lvl) => {
      const unlocked = lvl.id <= saveData.unlockedLevel;
      const card = document.createElement('div');
      card.className = 'level-card' + (unlocked ? '' : ' locked');
      const st = saveData.levelStats[lvl.id];
      const rankStr = st && st.bestRank ? ` | Rank: ${st.bestRank}` : '';
      card.innerHTML = `<h3>${lvl.name}</h3><p>${unlocked ? (st ? `Best: ${st.bestTime}s | Pts: ${st.bestScore}${rankStr}` : `Target S-Rank: ${lvl.rankTargets.S} pts`) : 'LOCKED'}</p>`;
      if (unlocked) card.onclick = () => startLevel(lvl.id);
      grid.appendChild(card);
    });
    showOverlay('levels-overlay');
  };

  el('btn-levels-back').onclick = () => showOverlay('menu-overlay');
  el('btn-settings').onclick = () => { refreshMenu(); showOverlay('settings-overlay'); };
  el('btn-settings-back').onclick = () => showOverlay('menu-overlay');

  el('btn-music-down').onclick = () => { saveData.settings.musicVol = Math.max(0, +(saveData.settings.musicVol - 0.1).toFixed(1)); writeSave(); refreshMenu(); };
  el('btn-music-up').onclick = () => { saveData.settings.musicVol = Math.min(1, +(saveData.settings.musicVol + 0.1).toFixed(1)); writeSave(); refreshMenu(); };
  el('btn-sfx-down').onclick = () => { saveData.settings.sfxVol = Math.max(0, +(saveData.settings.sfxVol - 0.1).toFixed(1)); writeSave(); refreshMenu(); sfx.pickup(); };
  el('btn-sfx-up').onclick = () => { saveData.settings.sfxVol = Math.min(1, +(saveData.settings.sfxVol + 0.1).toFixed(1)); writeSave(); refreshMenu(); sfx.pickup(); };
  el('btn-reset-save').onclick = () => { saveData = defaultSave(); writeSave(); refreshMenu(); };

  el('btn-resume').onclick = () => { screen = 'playing'; showOverlay(null); };
  el('btn-restart').onclick = () => startLevel(level.id);
  el('btn-pause-menu').onclick = () => { screen = 'menu'; refreshMenu(); showOverlay('menu-overlay'); };
  el('btn-retry').onclick = () => startLevel(level.id);
  el('btn-gameover-menu').onclick = () => { screen = 'menu'; refreshMenu(); showOverlay('menu-overlay'); };
  el('btn-upgrade-menu').onclick = () => { screen = 'menu'; refreshMenu(); showOverlay('menu-overlay'); };
  el('btn-next-level').onclick = () => startLevel(Math.min(6, level.id + 1));

  // =========================================================================
  // 6. LEVEL INITIALIZATION
  // =========================================================================
  function startLevel(levelId) {
    level = window.POWER_LEVELS.find((l) => l.id === levelId) || window.POWER_LEVELS[0];
    saveData.hasStarted = true;
    saveData.currentLevel = level.id;
    writeSave();

    stats = getStats();
    startMusic();

    player = {
      x: level.spawn.x,
      y: level.spawn.y,
      w: 22,
      h: 30,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      canDoubleJump: false,
      health: stats.maxHealth,
      battery: stats.maxBattery,
      mag: stats.magSize,
      reserve: stats.startReserve,
      weapon: 1, // 1 = Pulse Rifle, 2 = Monster Spread-Gun
      reloading: false,
      reloadTimer: 0,
      shootCooldown: 0,
      invulnTimer: 0,
      shieldTimer: 0,
      overchargeTimer: 0,
      emergencyPending: false,
      emergencyTimer: 0,
      safeX: level.spawn.x,
      safeY: level.spawn.y
    };

    platforms = level.platforms.map((p) => ({ ...p }));
    movingPlats = level.movingPlatforms.map((m) => ({
      startX: m.x, startY: m.y, toX: m.toX, toY: m.toY, x: m.x, y: m.y, prevX: m.x, prevY: m.y,
      w: m.w || 96, h: 18, speed: m.speed, progress: 0, dir: 1
    }));
    spikes = level.spikes.map((s) => ({ x: s.x, y: s.y, w: s.w, h: 16 }));
    electricTraps = level.electricTraps.map((e) => ({ x: e.x - 16, y: e.y, w: 32, h: 64, period: e.period, offset: e.offset, isOn: false }));
    fallingRocks = level.fallingRocks.map((r) => ({ x: r.x - 14, y: r.y, w: 28, h: 28, vy: 0, triggered: false, falling: false, shake: 0 }));
    switches = level.switches.map((s) => ({ ...s, w: 24, h: 28, activated: false }));
    doors = level.doors.map((d) => ({ id: d.id, x: d.x - 14, y: d.y, w: 28, h: 96, type: d.type, cost: d.cost || 20, open: false }));
    falseWalls = level.falseWalls.map((f) => ({ ...f, broken: false }));
    batteries = level.batteries.map((b) => ({ x: b.x - 10, y: b.y - 12, w: 20, h: 24, restore: b.type === 'large' ? 50 : 20, isEmergency: false, collected: false }));
    boosters = (level.boosters || []).map((b) => ({ x: b.x - 10, y: b.y - 10, w: 20, h: 20, collected: false }));
    crystals = level.crystals.map((c) => ({ x: c.x - 8, y: c.y - 10, w: 16, h: 20, collected: false }));
    ammoPacks = level.ammoPacks.map((a) => ({ x: a.x - 9, y: a.y - 9, w: 18, h: 18, collected: false }));
    healthPacks = level.healthPacks.map((h) => ({ x: h.x - 9, y: h.y - 9, w: 18, h: 18, collected: false }));

    enemies = level.enemies.map((e) => {
      let w = 28, h = 28, hp = 34 + level.id * 5;
      if (e.type === 'flyer') { w = 28; h = 24; hp = 28 + level.id * 4; }
      if (e.type === 'strong') { w = 36; h = 40; hp = 85 + level.id * 10; }
      if (e.type === 'miniboss') { w = 56; h = 56; hp = 300; }
      if (e.type === 'finalboss') { w = 72; h = 72; hp = 480; }
      return {
        type: e.type, x: e.x - w / 2, y: e.y - h / 2, w, h, hp, maxHp: hp,
        minX: e.minX || e.x - 120, maxX: e.maxX || e.x + 120,
        dir: 1, shootTimer: 1.2, stunTimer: 0, alive: true
      };
    });

    playerBullets = [];
    enemyBullets = [];
    particles = [];
    empRings = [];
    trails = [];
    popups = [];

    camX = 0;
    elapsedSec = 0;
    batteriesCollected = 0;
    enemiesDefeated = 0;
    score = 0;
    crystalsEarned = 0;
    comboCount = 0;
    comboTimer = 0;
    promptMsg = '';

    screen = 'playing';
    showOverlay(null);
    updateHUD();
  }

  // =========================================================================
  // 7. INPUT HANDLING
  // =========================================================================
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (!keys[code]) {
      keys[code] = true;
      if (code === 'Escape' && (screen === 'playing' || screen === 'paused')) {
        screen = screen === 'playing' ? 'paused' : 'playing';
        showOverlay(screen === 'paused' ? 'pause-overlay' : null);
      }
      if (screen === 'playing') {
        if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') handleJump();
        if (code === 'Digit1') { player.weapon = 1; sfx.switch(); }
        if (code === 'Digit2') { player.weapon = 2; sfx.switch(); }
        if (code === 'KeyR') startReload();
        if (code === 'KeyE') handleInteract();
        if (code === 'KeyQ') activateShield();
        if (code === 'KeyF') fireEMP();
      }
    }
  });

  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (screen !== 'playing' || e.button !== 0) return;
    ensureAudio();
    fireWeapon();
  });

  // =========================================================================
  // 8. ABILITIES, WEAPONS & INTERACTIONS
  // =========================================================================
  function handleJump() {
    if (player.battery <= 0) return;
    if (player.onGround) {
      player.vy = -445;
      player.onGround = false;
      if (player.overchargeTimer <= 0) player.battery = Math.max(0, player.battery - DRAIN_RATES.jump);
      sfx.jump();
    } else if (player.canDoubleJump && player.battery >= DRAIN_RATES.jetBoost) {
      player.canDoubleJump = false;
      player.vy = -410;
      if (player.overchargeTimer <= 0) player.battery = Math.max(0, player.battery - DRAIN_RATES.jetBoost);
      spawnParticles(player.x + player.w / 2, player.y + player.h, '#00f5d4', 8);
      sfx.jump();
    }
  }

  function startReload() {
    if (player.reloading || player.mag >= stats.magSize || player.reserve <= 0) return;
    player.reloading = true;
    player.reloadTimer = 0.85;
    sfx.reload();
  }

  function fireWeapon() {
    if (player.reloading || player.shootCooldown > 0) return;
    const ammoCost = player.weapon === 2 ? 2 : 1;
    if (player.mag < ammoCost) {
      startReload();
      return;
    }

    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2 - 2;
    const worldMx = mouse.x + camX;
    const worldMy = mouse.y;
    const baseAngle = Math.atan2(worldMy - py, worldMx - px);
    player.facing = worldMx >= px ? 1 : -1;

    const angles = player.weapon === 2 ? [baseAngle - 0.16, baseAngle, baseAngle + 0.16] : [baseAngle];
    const dmg = player.weapon === 2 ? Math.round(stats.damage * 0.75) : stats.damage;

    angles.forEach((a) => {
      playerBullets.push({
        x: px + Math.cos(a) * 14,
        y: py + Math.sin(a) * 14,
        vx: Math.cos(a) * 640,
        vy: Math.sin(a) * 640,
        dmg,
        life: 1.2,
        isMonster: player.weapon === 2
      });
    });

    player.mag -= ammoCost;
    const fireRateMult = player.overchargeTimer > 0 ? 0.55 : 1;
    player.shootCooldown = (player.weapon === 2 ? 0.34 : 0.17) * fireRateMult;
    if (player.weapon === 2) { sfx.monsterGun(); shakeTime = 0.08; } else { sfx.shoot(); }
    if (player.mag <= 0 && player.reserve > 0) startReload();
  }

  function activateShield() {
    if (player.shieldTimer > 0 || player.battery < DRAIN_RATES.shield) return;
    player.battery -= DRAIN_RATES.shield;
    player.shieldTimer = 3.2;
    sfx.shield();
  }

  function fireEMP() {
    if (player.battery < DRAIN_RATES.emp) return;
    player.battery -= DRAIN_RATES.emp;
    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    empRings.push({ x: cx, y: cy, r: 10, maxR: 185, alpha: 1 });
    sfx.emp();
    shakeTime = 0.15;

    enemies.forEach((en) => {
      if (!en.alive) return;
      const dist = Math.hypot((en.x + en.w / 2) - cx, (en.y + en.h / 2) - cy);
      if (dist <= 185) {
        en.stunTimer = 2.2;
        damageEnemy(en, 35);
      }
    });
  }

  function handleInteract() {
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;

    for (const sw of switches) {
      if (!sw.activated && Math.hypot(px - sw.x, py - sw.y) < 55) {
        sw.activated = true;
        sfx.switch();
        const door = doors.find((d) => d.id === sw.targetDoor);
        if (door && !door.open) {
          door.open = true;
          spawnParticles(door.x + 14, door.y + 48, '#00f5d4', 12);
        }
        return;
      }
    }

    for (const door of doors) {
      if (!door.open && door.type === 'battery' && Math.hypot(px - (door.x + 14), py - (door.y + 48)) < 75) {
        if (player.battery >= door.cost) {
          player.battery -= door.cost;
          door.open = true;
          sfx.switch();
          spawnParticles(door.x + 14, door.y + 48, '#ffd166', 14);
        } else {
          promptMsg = `Need ${door.cost}% Battery!`;
          sfx.hurt();
        }
        return;
      }
    }
  }

  // =========================================================================
  // 9. COLLISION & UPDATE LOOP
  // =========================================================================
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color, life: 0.4 });
    }
  }

  function damagePlayer(amount, knockback) {
    if (player.invulnTimer > 0 || player.shieldTimer > 0 || screen !== 'playing') return;
    player.health = Math.max(0, player.health - amount);
    player.invulnTimer = 0.9;
    shakeTime = 0.16;
    sfx.hurt();
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#ff0054', 8);
    if (knockback) {
      player.vy = -240;
      player.vx = -player.facing * 170;
    }
    if (player.health <= 0) {
      screen = 'gameover';
      showOverlay('gameover-overlay');
    }
  }

  function addPopup(x, y, text, color) {
    popups.push({ x, y, text, color: color || '#ffd166', life: 0.9 });
  }

  function getRank(pts, targets) {
    if (!targets) return 'B';
    if (pts >= targets.S) return 'S';
    if (pts >= targets.A) return 'A';
    if (pts >= targets.B) return 'B';
    if (pts >= targets.C) return 'C';
    return 'D';
  }

  function damageEnemy(en, dmg) {
    en.hp -= dmg;
    sfx.hit();
    if (en.hp <= 0 && en.alive) {
      en.alive = false;
      enemiesDefeated++;
      comboCount++;
      comboTimer = 4.0;
      const mult = Math.min(5, comboCount);
      const basePts = (en.type === 'miniboss' || en.type === 'finalboss') ? 500 : (en.type === 'strong' ? 150 : 100);
      const gained = basePts * mult;
      score += gained;
      addPopup(en.x + en.w / 2, en.y, mult > 1 ? `+${gained} x${mult}!` : `+${gained}`, '#ffd166');
      spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#ff0054', 16);
      shakeTime = 0.12;
      sfx.explosion();
    }
  }

  function update(dt) {
    if (screen !== 'playing') return;

    elapsedSec += dt;
    if (shakeTime > 0) shakeTime -= dt;
    if (player.shootCooldown > 0) player.shootCooldown -= dt;
    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.shieldTimer > 0) player.shieldTimer -= dt;
    if (player.overchargeTimer > 0) player.overchargeTimer -= dt;
    if (comboTimer > 0) { comboTimer -= dt; if (comboTimer <= 0) comboCount = 0; }

    // Reload timer
    if (player.reloading) {
      player.reloadTimer -= dt;
      if (player.reloadTimer <= 0) {
        player.reloading = false;
        const load = Math.min(stats.magSize - player.mag, player.reserve);
        player.mag += load;
        player.reserve -= load;
      }
    }

    // Moving platforms
    movingPlats.forEach((mp) => {
      mp.prevX = mp.x;
      mp.prevY = mp.y;
      const dist = Math.hypot(mp.toX - mp.startX, mp.toY - mp.startY) || 1;
      mp.progress += (mp.speed * dt / dist) * mp.dir;
      if (mp.progress >= 1) { mp.progress = 1; mp.dir = -1; }
      if (mp.progress <= 0) { mp.progress = 0; mp.dir = 1; }
      mp.x = mp.startX + (mp.toX - mp.startX) * mp.progress;
      mp.y = mp.startY + (mp.toY - mp.startY) * mp.progress;
    });

    // Player horizontal movement & harder energy drain
    const left = keys.KeyA || keys.ArrowLeft;
    const right = keys.KeyD || keys.ArrowRight;
    const sprinting = keys.ShiftLeft || keys.ShiftRight;

    if (player.battery <= 0) {
      player.battery = 0;
      player.vx = 0;
      if (!player.emergencyPending) {
        player.emergencyPending = true;
        player.emergencyTimer = 2.0;
      } else {
        player.emergencyTimer -= dt;
        if (player.emergencyTimer <= 0) {
          player.emergencyPending = false;
          batteries.push({ x: player.x, y: Math.max(20, player.y - 120), w: 20, h: 24, restore: 25, isEmergency: true, collected: false, dropY: player.y });
        }
      }
    } else {
      const spd = (sprinting || player.overchargeTimer > 0) ? stats.sprintSpeed : stats.walkSpeed;
      if (left && !right) {
        player.vx = -spd;
        player.facing = -1;
        if (player.overchargeTimer <= 0) player.battery = Math.max(0, player.battery - (sprinting ? DRAIN_RATES.sprint : DRAIN_RATES.walk) * dt);
      } else if (right && !left) {
        player.vx = spd;
        player.facing = 1;
        if (player.overchargeTimer <= 0) player.battery = Math.max(0, player.battery - (sprinting ? DRAIN_RATES.sprint : DRAIN_RATES.walk) * dt);
      } else {
        player.vx = 0;
        if (player.overchargeTimer <= 0) player.battery = Math.max(0, player.battery - DRAIN_RATES.idle * dt);
      }

      if (sprinting && Math.abs(player.vx) > 200 && Math.random() < 0.35) {
        trails.push({ x: player.x, y: player.y, life: 0.18 });
      }
    }

    // Apply gravity & move X then Y with solid collisions
    player.vy += GRAVITY * dt;
    const solids = [...platforms, ...doors.filter((d) => !d.open), ...movingPlats];

    player.x += player.vx * dt;
    player.x = Math.max(0, Math.min(level.width - player.w, player.x));
    for (const s of solids) {
      if (overlap(player, s)) {
        if (player.vx > 0) player.x = s.x - player.w;
        else if (player.vx < 0) player.x = s.x + s.w;
      }
    }

    player.y += player.vy * dt;
    player.onGround = false;
    for (const s of solids) {
      if (overlap(player, s)) {
        if (player.vy > 0) {
          player.y = s.y - player.h;
          player.vy = 0;
          player.onGround = true;
          player.canDoubleJump = true;
          if (s.prevX !== undefined) {
            player.x += s.x - s.prevX;
          }
          if (player.y < 460) { player.safeX = player.x; player.safeY = player.y - 6; }
        } else if (player.vy < 0) {
          player.y = s.y + s.h;
          player.vy = 0;
        }
      }
    }

    // Pit fall
    if (player.y > H + 30) {
      damagePlayer(25, false);
      if (screen === 'playing') {
        player.x = player.safeX;
        player.y = player.safeY;
        player.vy = 0;
      }
    }

    // Bullets
    for (let i = playerBullets.length - 1; i >= 0; i--) {
      const b = playerBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      let hit = b.life <= 0 || solids.some((s) => overlap({ x: b.x - 4, y: b.y - 4, w: 8, h: 8 }, s));
      if (!hit) {
        for (const en of enemies) {
          if (en.alive && overlap({ x: b.x - 4, y: b.y - 4, w: 8, h: 8 }, en)) {
            damageEnemy(en, b.dmg);
            hit = true;
            break;
          }
        }
      }
      if (hit) playerBullets.splice(i, 1);
    }

    for (let i = enemyBullets.length - 1; i >= 0; i--) {
      const b = enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0 || solids.some((s) => overlap({ x: b.x - 4, y: b.y - 4, w: 8, h: 8 }, s))) {
        enemyBullets.splice(i, 1);
      } else if (overlap({ x: b.x - 4, y: b.y - 4, w: 8, h: 8 }, player)) {
        enemyBullets.splice(i, 1);
        damagePlayer(14, false);
      }
    }

    // Enemies AI
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    enemies.forEach((en) => {
      if (!en.alive) return;
      if (en.stunTimer > 0) { en.stunTimer -= dt; return; }

      if (en.type === 'flyer') {
        const d = Math.hypot(px - (en.x + en.w / 2), py - (en.y + en.h / 2));
        if (d < 360) {
          const a = Math.atan2(py - (en.y + en.h / 2), px - (en.x + en.w / 2));
          en.x += Math.cos(a) * 115 * dt;
          en.y += Math.sin(a) * 115 * dt;
        }
      } else {
        const spd = en.type === 'finalboss' ? 135 : (en.type === 'miniboss' ? 120 : (en.type === 'strong' ? 80 : 100));
        en.x += spd * en.dir * dt;
        if (en.x <= en.minX) en.dir = 1;
        if (en.x + en.w >= en.maxX) en.dir = -1;

        if (en.type === 'strong' || en.type === 'miniboss' || en.type === 'finalboss') {
          en.shootTimer -= dt;
          const d = Math.hypot(px - (en.x + en.w / 2), py - (en.y + en.h / 2));
          if (en.shootTimer <= 0 && d < 480) {
            en.shootTimer = en.type === 'finalboss' ? 1.4 : (en.type === 'miniboss' ? 1.6 : 2.1);
            const ba = Math.atan2(py - (en.y + en.h / 2), px - (en.x + en.w / 2));
            const list = en.type === 'finalboss' ? [ba - 0.2, ba, ba + 0.2] : (en.type === 'miniboss' ? [ba - 0.12, ba + 0.12] : [ba]);
            list.forEach((a) => enemyBullets.push({ x: en.x + en.w / 2, y: en.y + en.h / 2, vx: Math.cos(a) * 290, vy: Math.sin(a) * 290, life: 2.2 }));
          }
        }
      }

      if (overlap(player, en)) damagePlayer(16, true);
    });

    // Hazards & False Walls
    spikes.forEach((s) => { if (overlap(player, s)) damagePlayer(15, true); });
    electricTraps.forEach((et) => {
      const cyc = ((elapsedSec * 1000) + et.offset) % et.period;
      et.isOn = cyc < et.period * 0.5;
      if (et.isOn && overlap(player, et)) damagePlayer(18, true);
    });
    fallingRocks.forEach((r) => {
      if (!r.triggered && Math.abs(px - (r.x + 14)) < 68 && py > r.y) { r.triggered = true; r.shake = 0.3; }
      if (r.triggered && !r.falling) { r.shake -= dt; if (r.shake <= 0) r.falling = true; }
      if (r.falling) {
        r.vy += 800 * dt;
        r.y += r.vy * dt;
        if (overlap(player, r)) { r.falling = false; r.y = 9999; damagePlayer(20, true); }
        if (platforms.some((p) => overlap(r, p))) { r.falling = false; r.y = 9999; }
      }
    });
    falseWalls.forEach((fw) => {
      if (!fw.broken && overlap(player, fw)) {
        fw.broken = true;
        spawnParticles(fw.x + 16, fw.y + 48, '#f72585', 10);
      }
    });

    // Pickups
    batteries.forEach((b) => {
      if (b.collected) return;
      if (b.dropY !== undefined && b.y < b.dropY) b.y += 140 * dt;
      if (overlap(player, b)) {
        b.collected = true;
        player.battery = Math.min(stats.maxBattery, player.battery + b.restore);
        player.emergencyPending = false;
        batteriesCollected++;
        score += 50;
        addPopup(b.x + 10, b.y, `+${b.restore}% BAT`, '#00f5d4');
        sfx.battery();
        spawnParticles(b.x + 10, b.y + 12, '#00f5d4', 10);
      }
    });
    boosters.forEach((b) => {
      if (!b.collected && overlap(player, b)) {
        b.collected = true;
        player.overchargeTimer = 8.0;
        score += 100;
        addPopup(b.x + 10, b.y, 'OVERCHARGE +100', '#f72585');
        sfx.pickup();
        spawnParticles(b.x + 10, b.y + 10, '#f72585', 12);
      }
    });
    crystals.forEach((c) => {
      if (!c.collected && overlap(player, c)) {
        c.collected = true;
        crystalsEarned++;
        score += 75;
        addPopup(c.x + 8, c.y, '+75 ◆', '#f72585');
        sfx.crystal();
        spawnParticles(c.x + 8, c.y + 10, '#f72585', 8);
      }
    });
    ammoPacks.forEach((a) => {
      if (!a.collected && overlap(player, a)) {
        a.collected = true;
        player.reserve = Math.min(stats.maxReserve, player.reserve + 16);
        sfx.pickup();
      }
    });
    healthPacks.forEach((h) => {
      if (!h.collected && overlap(player, h)) {
        h.collected = true;
        player.health = Math.min(stats.maxHealth, player.health + 30);
        sfx.pickup();
      }
    });

    // Particles, EMP rings, trails
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = empRings.length - 1; i >= 0; i--) {
      const r = empRings[i];
      r.r += 480 * dt; r.alpha = Math.max(0, 1 - r.r / r.maxR);
      if (r.r >= r.maxR) empRings.splice(i, 1);
    }
    for (let i = trails.length - 1; i >= 0; i--) {
      trails[i].life -= dt;
      if (trails[i].life <= 0) trails.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      popups[i].y -= 38 * dt;
      popups[i].life -= dt;
      if (popups[i].life <= 0) popups.splice(i, 1);
    }

    // Prompts & Exit Portal
    promptMsg = player.battery <= 0 ? 'BATTERY DEPLETED! EMERGENCY CELL INCOMING...' : '';
    switches.forEach((sw) => {
      if (!sw.activated && Math.hypot(px - sw.x, py - sw.y) < 55) promptMsg = '[E] Hack Terminal';
    });
    doors.forEach((d) => {
      if (!d.open && Math.hypot(px - (d.x + 14), py - (d.y + 48)) < 75) {
        promptMsg = d.type === 'battery' ? `[E] Power Door (-${d.cost}% BAT)` : 'Locked Door - Find Terminal!';
      }
    });

    const portalBox = { x: level.portal.x - 24, y: level.portal.y - 32, w: 48, h: 64 };
    const bossAlive = enemies.some((e) => e.alive && (e.type === 'miniboss' || e.type === 'finalboss'));
    if (overlap(player, portalBox)) {
      if (level.portal.requiresBoss && bossAlive) {
        promptMsg = 'Defeat the Boss to unlock Warp Gate!';
      } else {
        completeLevel();
      }
    }

    // Camera follow
    const targetCam = Math.max(0, Math.min(level.width - W, player.x - W * 0.42));
    camX += (targetCam - camX) * Math.min(1, dt * 8);

    updateHUD();
  }

  function completeLevel() {
    sfx.portal();
    saveData.crystals += crystalsEarned;
    const t = Math.round(elapsedSec);
    const timeBonus = Math.max(0, 260 - t) * 2;
    const lvlScore = score + timeBonus;
    const rank = getRank(lvlScore, level.rankTargets);
    saveData.totalScore += lvlScore;
    saveData.unlockedLevel = Math.max(saveData.unlockedLevel, Math.min(6, level.id + 1));
    saveData.currentLevel = Math.min(6, level.id + 1);
    const prev = saveData.levelStats[level.id];
    const rankOrder = { D: 0, C: 1, B: 2, A: 3, S: 4 };
    saveData.levelStats[level.id] = {
      bestTime: prev ? Math.min(prev.bestTime, t) : t,
      bestScore: prev ? Math.max(prev.bestScore, lvlScore) : lvlScore,
      bestRank: prev && prev.bestRank && rankOrder[prev.bestRank] > rankOrder[rank] ? prev.bestRank : rank
    };
    writeSave();

    screen = 'upgrade';
    const isFinal = level.id >= 6;
    el('upgrade-title').textContent = isFinal ? 'ORBITAL ESCAPE COMPLETE!' : `SECTOR ${level.id} CLEARED!`;
    el('upgrade-summary').textContent = `Time: ${t}s | Time Bonus: +${timeBonus} | Total Sector Score: ${lvlScore}`;

    const rt = level.rankTargets || { C: 400, B: 800, A: 1200, S: 1600 };
    el('points-table').innerHTML = `
      <thead>
        <tr>
          <th>ENEMIES</th>
          <th>BATTERIES</th>
          <th>CRYSTALS</th>
          <th>TIME BONUS</th>
          <th>RANK TARGETS (C / B / A / S)</th>
          <th>YOUR RANK</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${enemiesDefeated}</td>
          <td>${batteriesCollected}</td>
          <td>${crystalsEarned}◆</td>
          <td>+${timeBonus}</td>
          <td>${rt.C} / ${rt.B} / ${rt.A} / ${rt.S}</td>
          <td class="rank-badge">${rank}</td>
        </tr>
      </tbody>
    `;

    el('btn-next-level').classList.toggle('hidden', isFinal);
    renderUpgrades();
    showOverlay('upgrade-overlay');
  }

  function renderUpgrades() {
    el('upgrade-crystals').textContent = `Available Data Crystals: ${saveData.crystals}◆`;
    const list = el('upgrade-list');
    list.innerHTML = '';
    const defs = [
      { key: 'battery', label: 'Max Battery Capacity (+20%)' },
      { key: 'health', label: 'Max Exo-Suit Health (+25 HP)' },
      { key: 'damage', label: 'Weapon Damage (+6 DMG)' },
      { key: 'ammo', label: 'Ammo Capacity (+4 Mag / +12 Res)' },
      { key: 'speed', label: 'Thruster Speed (+10%)' }
    ];
    defs.forEach((d) => {
      const tier = saveData.upgrades[d.key] || 0;
      const maxed = tier >= 5;
      const cost = 4 + tier * 4;
      const canBuy = !maxed && saveData.crystals >= cost;
      const row = document.createElement('div');
      row.className = 'upgrade-row';
      row.innerHTML = `<span>${d.label} [Lv ${tier}/5]</span>`;
      const btn = document.createElement('button');
      btn.className = 'btn small';
      btn.textContent = maxed ? 'MAXED' : `UPGRADE (${cost}◆)`;
      btn.disabled = !canBuy;
      btn.onclick = () => {
        if (saveData.crystals >= cost && tier < 5) {
          saveData.crystals -= cost;
          saveData.upgrades[d.key] = tier + 1;
          writeSave();
          sfx.crystal();
          renderUpgrades();
        }
      };
      row.appendChild(btn);
      list.appendChild(row);
    });
  }

  function updateHUD() {
    el('hp-fill').style.width = `${Math.max(0, (player.health / stats.maxHealth) * 100)}%`;
    el('hp-text').textContent = `${Math.ceil(player.health)}/${stats.maxHealth}`;
    const batPct = Math.max(0, (player.battery / stats.maxBattery) * 100);
    el('bat-fill').style.width = `${batPct}%`;
    el('bat-fill').style.background = batPct > 35 ? '#00f5d4' : (batPct > 15 ? '#ffd166' : '#e63946');
    el('bat-text').textContent = `${Math.ceil(player.battery)}%`;

    el('weapon-text').textContent = player.weapon === 2 ? 'GUN: MONSTER SHOTGUN [2]' : 'GUN: PULSE RIFLE [1]';
    el('ammo-text').textContent = player.reloading ? 'RELOADING...' : `AMMO: ${player.mag}/${stats.magSize} [${player.reserve}]`;

    const cEl = el('combo-text');
    cEl.classList.toggle('hidden', comboCount < 2);
    cEl.textContent = `COMBO x${Math.min(5, comboCount)}`;

    const bEl = el('boost-text');
    bEl.classList.toggle('hidden', player.overchargeTimer <= 0);
    bEl.textContent = `OVERCHARGE ${Math.ceil(player.overchargeTimer)}s`;

    const curRank = getRank(score, level.rankTargets);
    el('sector-text').textContent = level.name;
    el('stats-text').textContent = `◆ ${crystalsEarned} | PTS: ${score} | RANK: ${curRank} | ${Math.floor(elapsedSec)}s`;
    el('prompt-msg').textContent = promptMsg;
  }

  // =========================================================================
  // 10. CANVAS RENDERING (Smooth Layered Scenery — No Blocky Background Lines)
  // =========================================================================
  function drawRidge(parallax, baseY, amp, step, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W + step; x += step) {
      const wx = x + camX * parallax;
      const y = baseY - Math.abs(Math.sin(wx * 0.0045) * amp + Math.cos(wx * 0.011) * (amp * 0.45));
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
  }

  function drawStageBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, level.skyTop);
    grad.addColorStop(1, level.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const t = elapsedSec;
    const bg = level.bgType || 'biodome';

    // Soft nebula / horizon glow (no blocky lines!)
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.35, 30, W * 0.5, H * 0.35, 420);
    glow.addColorStop(0, level.accent + '28');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    if (bg === 'biodome') {
      // Soft rolling jungle ridges + glass dome silhouette + glowing fireflies
      drawRidge(0.14, 410, 95, 24, '#082927');
      drawRidge(0.28, 455, 65, 20, '#0d3b36');
      ctx.strokeStyle = 'rgba(0, 245, 212, 0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2 - (camX * 0.05) % 400, H + 40, 420, Math.PI, 0);
      ctx.stroke();
    } else if (bg === 'spores') {
      // Twin alien moons + smooth violet alien hills + bioluminescent spore caps
      ctx.fillStyle = 'rgba(224, 64, 251, 0.25)';
      ctx.beginPath(); ctx.arc(210 - camX * 0.03, 105, 44, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(168, 85, 247, 0.2)';
      ctx.beginPath(); ctx.arc(740 - camX * 0.05, 82, 24, 0, Math.PI * 2); ctx.fill();
      drawRidge(0.15, 405, 100, 24, '#1a0b33');
      drawRidge(0.3, 455, 60, 20, '#27114a');
    } else if (bg === 'cryo') {
      // Soft northern aurora wave + jagged icy peaks
      ctx.fillStyle = 'rgba(56, 189, 248, 0.10)';
      ctx.beginPath();
      ctx.moveTo(0, 120);
      for (let x = 0; x <= W; x += 40) {
        ctx.lineTo(x, 105 + Math.sin(x * 0.012 + t * 1.4) * 22);
      }
      ctx.lineTo(W, 170);
      ctx.lineTo(0, 170);
      ctx.closePath();
      ctx.fill();
      drawRidge(0.16, 395, 120, 32, '#071d3b');
      drawRidge(0.32, 450, 75, 24, '#0c2c57');
    } else if (bg === 'foundry') {
      // Warm molten horizon + layered industrial skyline ridges
      const lava = ctx.createLinearGradient(0, H - 150, 0, H);
      lava.addColorStop(0, 'rgba(255, 140, 0, 0)');
      lava.addColorStop(1, 'rgba(255, 90, 0, 0.26)');
      ctx.fillStyle = lava;
      ctx.fillRect(0, H - 150, W, 150);
      drawRidge(0.15, 400, 85, 36, '#1f140f');
      drawRidge(0.3, 450, 55, 28, '#2d1c14');
    } else if (bg === 'meltdown') {
      // Pulsing crimson reactor atmosphere + volcanic crags
      const pulse = 0.08 + Math.abs(Math.sin(t * 2.4)) * 0.12;
      ctx.fillStyle = `rgba(255, 42, 84, ${pulse})`;
      ctx.fillRect(0, 0, W, H);
      drawRidge(0.15, 395, 110, 28, '#2b0610');
      drawRidge(0.32, 450, 68, 22, '#420a18');
    } else if (bg === 'orbital') {
      // Deep-space starfield + ringed planet + distant dark horizon
      for (let i = 0; i < 55; i++) {
        const sx = ((i * 97) - camX * 0.06 + W * 3) % W;
        const sy = (i * 53) % (H - 130);
        ctx.fillStyle = i % 4 === 0 ? '#00f5d4' : '#ffffff';
        ctx.globalAlpha = 0.4 + Math.abs(Math.sin(t * 2 + i)) * 0.5;
        ctx.fillRect(sx, sy, 2, 2);
      }
      ctx.globalAlpha = 1;
      const px = 690 - camX * 0.03;
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath(); ctx.arc(px, 125, 52, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(px, 125, 90, 17, -0.22, 0, Math.PI * 2); ctx.stroke();
      drawRidge(0.2, 450, 48, 30, '#091230');
    }

    // Soft drifting ambient particles (spores / snow / embers / starlight)
    ctx.fillStyle = level.accent;
    for (let i = 0; i < 22; i++) {
      const mx = ((i * 113 + t * (14 + (i % 4) * 6)) - camX * 0.25 + W * 4) % W;
      const my = ((i * 71 + Math.sin(t + i) * 22) + H) % (H - 40);
      ctx.globalAlpha = 0.25 + (i % 3) * 0.15;
      ctx.beginPath(); ctx.arc(mx, my, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    if (!level || screen === 'menu') {
      ctx.fillStyle = '#050816';
      ctx.fillRect(0, 0, W, H);
      return;
    }

    drawStageBackground();

    ctx.save();
    const sx = shakeTime > 0 ? (Math.random() - 0.5) * 8 : 0;
    const sy = shakeTime > 0 ? (Math.random() - 0.5) * 8 : 0;
    ctx.translate(-camX + sx, sy);

    // Platforms with metallic rivets & neon circuit trim
    platforms.forEach((p) => {
      ctx.fillStyle = level.plate;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = level.accent;
      ctx.fillRect(p.x, p.y, p.w, 4);
      ctx.fillStyle = level.trim || level.accent;
      for (let rx = p.x + 12; rx < p.x + p.w - 8; rx += 32) {
        ctx.fillRect(rx, p.y + 10, 4, 4);
      }
    });

    // Moving platforms with hover thrusters
    movingPlats.forEach((mp) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(mp.x, mp.y, mp.w, mp.h);
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(mp.x, mp.y, mp.w, 3);
      ctx.fillStyle = '#ffbe0b';
      ctx.fillRect(mp.x + 8, mp.y + mp.h, 12, 4);
      ctx.fillRect(mp.x + mp.w - 20, mp.y + mp.h, 12, 4);
    });

    // Spikes & Electric traps
    ctx.fillStyle = '#ff0054';
    spikes.forEach((s) => {
      for (let x = s.x; x < s.x + s.w; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, s.y + 16); ctx.lineTo(x + 8, s.y); ctx.lineTo(x + 16, s.y + 16);
        ctx.fill();
      }
    });
    electricTraps.forEach((et) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(et.x + 4, et.y, 24, 6);
      ctx.fillRect(et.x + 4, et.y + 58, 24, 6);
      if (et.isOn) {
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(et.x + 12, et.y + 6, 8, 52);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(et.x + 14, et.y + 6, 4, 52);
      }
    });

    // Falling rocks
    ctx.fillStyle = '#38bdf8';
    fallingRocks.forEach((r) => { if (r.y < H) ctx.fillRect(r.x, r.y, r.w, r.h); });

    // Switches & Doors
    switches.forEach((sw) => {
      ctx.fillStyle = '#334155';
      ctx.fillRect(sw.x - 10, sw.y - 12, 20, 24);
      ctx.fillStyle = sw.activated ? '#00f5d4' : '#ef4444';
      ctx.fillRect(sw.x - 4, sw.y - 6, 8, 8);
    });
    doors.forEach((d) => {
      if (d.open) return;
      ctx.fillStyle = d.type === 'battery' ? '#1e293b' : '#334155';
      ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.fillStyle = d.type === 'battery' ? '#ffd166' : '#ef4444';
      ctx.fillRect(d.x + 8, d.y + 36, 12, 24);
    });
    falseWalls.forEach((fw) => {
      if (fw.broken) return;
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = level.plate;
      ctx.fillRect(fw.x, fw.y, fw.w, fw.h);
      ctx.globalAlpha = 1;
    });

    // Pickups with glowing aura rings
    const bob = Math.sin(elapsedSec * 4) * 3;
    batteries.forEach((b) => {
      if (b.collected) return;
      const col = b.isEmergency ? '#ffbe0b' : (b.restore >= 50 ? '#38bdf8' : '#00f5d4');
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.2;
      ctx.beginPath(); ctx.arc(b.x + 10, b.y + 12 + bob, 16, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(b.x, b.y + 2 + bob, b.w, b.h - 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(b.x + 5, b.y - 2 + bob, b.w - 10, 4);
      ctx.fillStyle = col;
      ctx.fillRect(b.x + 3, b.y + 5 + bob, b.w - 6, b.h - 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x + 6, b.y + 8 + bob, b.w - 12, 4);
    });
    boosters.forEach((b) => {
      if (b.collected) return;
      ctx.fillStyle = '#f72585';
      ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.arc(b.x + 10, b.y + 10 + bob, 16, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#f72585';
      ctx.fillRect(b.x, b.y + bob, b.w, b.h);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(b.x + 5, b.y + 5 + bob, 10, 10);
    });
    crystals.forEach((c) => {
      if (c.collected) return;
      ctx.fillStyle = '#f72585';
      ctx.beginPath();
      ctx.moveTo(c.x + 8, c.y + bob);
      ctx.lineTo(c.x + 16, c.y + 10 + bob);
      ctx.lineTo(c.x + 8, c.y + 20 + bob);
      ctx.lineTo(c.x, c.y + 10 + bob);
      ctx.fill();
    });
    ammoPacks.forEach((a) => {
      if (a.collected) return;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(a.x, a.y + bob, a.w, a.h);
      ctx.fillStyle = '#ffb703';
      ctx.fillRect(a.x + 2, a.y + 2 + bob, a.w - 4, a.h - 4);
    });
    healthPacks.forEach((h) => {
      if (h.collected) return;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(h.x, h.y + bob, h.w, h.h);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(h.x + 7, h.y + 3 + bob, 4, 12);
      ctx.fillRect(h.x + 3, h.y + 7 + bob, 12, 4);
    });

    // Animated Warp Portal
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(level.portal.x, level.portal.y, 24, 34, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(114, 9, 183, 0.75)';
    ctx.beginPath(); ctx.ellipse(level.portal.x, level.portal.y, 18, 28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(level.portal.x, level.portal.y, 7 + Math.sin(elapsedSec * 6) * 2, 16, 0, 0, Math.PI * 2); ctx.fill();

    // Overdrive trails
    trails.forEach((t) => {
      ctx.globalAlpha = t.life * 2;
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(t.x, t.y, player.w, player.h);
      ctx.globalAlpha = 1;
    });

    // Laser sight
    const aimAngle = Math.atan2(mouse.y - (player.y + player.h / 2 - 2), (mouse.x + camX) - (player.x + player.w / 2));
    if (player.battery > 0) {
      ctx.strokeStyle = player.weapon === 2 ? 'rgba(255, 209, 102, 0.4)' : 'rgba(0, 245, 212, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(player.x + player.w / 2, player.y + player.h / 2 - 2);
      ctx.lineTo(mouse.x + camX, mouse.y);
      ctx.stroke();
    }

    // Detailed Cyber Exo-Suit Player
    if (player.invulnTimer <= 0 || Math.floor(player.invulnTimer * 15) % 2 === 0) {
      // Jetpack + thrust flame
      const jx = player.facing > 0 ? player.x - 4 : player.x + player.w;
      ctx.fillStyle = '#334155';
      ctx.fillRect(jx, player.y + 8, 4, 12);
      if (!player.onGround && player.vy < 0) {
        ctx.fillStyle = '#ffbe0b';
        ctx.fillRect(jx, player.y + 20, 4, 7);
      }
      // Helmet & Body
      ctx.fillStyle = '#334155';
      ctx.fillRect(player.x + 2, player.y, player.w - 4, 11);
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(player.facing > 0 ? player.x + 11 : player.x + 3, player.y + 3, 8, 4);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(player.x, player.y + 11, player.w, 13);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(player.x + 5, player.y + 13, player.w - 10, 6);
      // Legs
      const step = Math.abs(player.vx) > 10 ? Math.sin(elapsedSec * 18) * 3 : 0;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(player.x + 3, player.y + 24, 6, 6 + step);
      ctx.fillRect(player.x + player.w - 9, player.y + 24, 6, 6 - step);
      // Aiming Weapon Barrel
      ctx.save();
      ctx.translate(player.x + player.w / 2, player.y + 15);
      ctx.rotate(aimAngle);
      ctx.fillStyle = player.weapon === 2 ? '#ffd166' : '#64748b';
      ctx.fillRect(0, -2, 16, 4);
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(14, -2, 3, 4);
      ctx.restore();
    }

    // Energy Shield bubble
    if (player.shieldTimer > 0) {
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(player.x + player.w / 2, player.y + player.h / 2, 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Detailed Enemies & Bosses + Enemy Health Bars
    enemies.forEach((en) => {
      if (!en.alive) return;
      const bodyCol = en.stunTimer > 0 ? '#38bdf8' : (en.type === 'flyer' ? '#6b21a8' : (en.type === 'strong' ? '#9a3412' : (en.type === 'miniboss' || en.type === 'finalboss' ? '#7f1d1d' : '#1e293b')));
      ctx.fillStyle = bodyCol;
      ctx.fillRect(en.x, en.y, en.w, en.h);
      ctx.strokeStyle = en.type === 'finalboss' ? '#00f5d4' : '#ff0054';
      ctx.lineWidth = 2;
      ctx.strokeRect(en.x, en.y, en.w, en.h);

      // Visor / Core
      ctx.fillStyle = en.stunTimer > 0 ? '#ffffff' : '#ff0054';
      ctx.fillRect(en.x + 5, en.y + 6, en.w - 10, 5);
      if (en.type === 'flyer') {
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(en.x - 4, en.y + 2, 6, 3);
        ctx.fillRect(en.x + en.w - 2, en.y + 2, 6, 3);
      } else if (en.type === 'miniboss' || en.type === 'finalboss') {
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(en.x + en.w / 2 - 8, en.y + en.h / 2, 16, 12);
      }

      if (en.hp < en.maxHp) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(en.x, en.y - 8, en.w, 4);
        ctx.fillStyle = '#00f5d4';
        ctx.fillRect(en.x, en.y - 8, en.w * (en.hp / en.maxHp), 4);
      }
    });

    // Bullets, EMP rings & Particles
    playerBullets.forEach((b) => {
      ctx.fillStyle = b.isMonster ? '#ffd166' : '#00f5d4';
      ctx.fillRect(b.x - 4, b.y - 4, 8, 8);
    });
    enemyBullets.forEach((b) => {
      ctx.fillStyle = '#ff0054';
      ctx.fillRect(b.x - 4, b.y - 4, 8, 8);
    });
    empRings.forEach((r) => {
      ctx.strokeStyle = `rgba(0, 245, 212, ${r.alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.stroke();
    });
    particles.forEach((p) => {
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 4, 4);
    });

    // Floating score & battery popups
    ctx.font = 'bold 13px Courier New, monospace';
    ctx.textAlign = 'center';
    popups.forEach((p) => {
      ctx.globalAlpha = Math.min(1, p.life * 1.4);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    });
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';

    ctx.restore();

    // Low Battery pulsing warning vignette
    if (player.battery > 0 && player.battery <= 25) {
      const warnAlpha = 0.14 + Math.abs(Math.sin(elapsedSec * 7)) * 0.18;
      ctx.strokeStyle = `rgba(255, 42, 84, ${warnAlpha})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, W, H);
    }
  }

  // =========================================================================
  // 11. MAIN LOOP
  // =========================================================================
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0.016);
    lastTime = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  refreshMenu();
  showOverlay('menu-overlay');
  requestAnimationFrame(loop);
})();
