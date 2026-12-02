class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
    this.panelGroup = null;
  }

  create() {
    PowerTextures.generateAll(this);
    const save = PowerSave.load();
    PowerAudio.setVolumes(save.settings.musicVol, save.settings.sfxVol);
    PowerAudio.startMusic(0);

    const W = this.scale.width;
    const H = this.scale.height;

    // Background gradient & cybernetic tech-grid
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x030612, 0x030612, 0x0b1d2e, 0x0b1d2e, 1);
    bg.fillRect(0, 0, W, H);

    bg.lineStyle(1, 0x00f5d4, 0.08);
    for (let gx = 0; gx < W; gx += 48) bg.lineBetween(gx, 0, gx, H);
    for (let gy = 0; gy < H; gy += 48) bg.lineBetween(0, gy, W, gy);

    for (let i = 0; i < 40; i++) {
      const sx = Phaser.Math.Between(0, W);
      const sy = Phaser.Math.Between(0, H - 120);
      const star = this.add.rectangle(sx, sy, 3, 3, 0x00f5d4, Phaser.Math.FloatBetween(0.15, 0.7));
      this.tweens.add({
        targets: star,
        alpha: 0.08,
        duration: Phaser.Math.Between(900, 2200),
        yoyo: true,
        repeat: -1
      });
    }

    // Sci-Fi Reactor Deck floor
    bg.fillStyle(0x07101d, 1);
    bg.fillRect(0, H - 110, W, 110);
    for (let x = 0; x < W; x += 32) {
      this.add.image(x + 16, H - 48, 'tile_1').setOrigin(0.5);
      this.add.image(x + 16, H - 16, 'tile_1').setOrigin(0.5);
    }

    // Animated hero & floating battery showcase
    const hero = this.add.image(155, H - 80, 'player_idle_0').setScale(2.5);
    this.tweens.add({
      targets: hero,
      y: H - 84,
      duration: 700,
      yoyo: true,
      repeat: -1
    });

    const bat = this.add.image(W - 155, H - 108, 'battery_large').setScale(2.5);
    this.tweens.add({
      targets: bat,
      y: H - 122,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Title Banner
    this.add.text(W / 2, 68, 'POWER QUEST', {
      fontFamily: 'Courier New, monospace',
      fontSize: '54px',
      fontStyle: 'bold',
      color: '#00f5d4',
      stroke: '#071024',
      strokeThickness: 8
    }).setOrigin(0.5);

    this.add.text(W / 2, 116, 'THE LAST BATTERY', {
      fontFamily: 'Courier New, monospace',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffd166',
      stroke: '#071024',
      strokeThickness: 5
    }).setOrigin(0.5);

    // Main Menu Buttons
    this.mainButtons = this.add.container(0, 0);

    const btnYStart = 185;
    const btnGap = 54;

    this.createMenuButton(this.mainButtons, W / 2, btnYStart, 'NEW GAME', 0x06d6a0, () => {
      PowerAudio.ensureContext();
      PowerAudio.sfx.click();
      const fresh = PowerSave.resetProgress();
      fresh.hasStarted = true;
      fresh.currentLevel = 1;
      fresh.unlockedLevel = 1;
      PowerSave.save(fresh);
      this.scene.start('GameScene', { levelId: 1 });
    });

    const contColor = save.hasStarted ? 0x3a86ff : 0x334155;
    this.createMenuButton(this.mainButtons, W / 2, btnYStart + btnGap, `CONTINUE (LVL ${save.currentLevel})`, contColor, () => {
      if (!save.hasStarted) return;
      PowerAudio.ensureContext();
      PowerAudio.sfx.click();
      this.scene.start('GameScene', { levelId: save.currentLevel });
    }, !save.hasStarted);

    this.createMenuButton(this.mainButtons, W / 2, btnYStart + btnGap * 2, 'LEVEL SELECTION', 0x9b5de5, () => {
      PowerAudio.ensureContext();
      PowerAudio.sfx.click();
      this.openLevelSelect();
    });

    this.createMenuButton(this.mainButtons, W / 2, btnYStart + btnGap * 3, 'SETTINGS', 0xf77f00, () => {
      PowerAudio.ensureContext();
      PowerAudio.sfx.click();
      this.openSettings();
    });

    // Save summary
    this.add.text(W / 2, 422, `Crystals: ${save.crystals}   |   Unlocked: ${save.unlockedLevel}/6   |   Total Score: ${save.totalScore}`, {
      fontFamily: 'Courier New, monospace',
      fontSize: '15px',
      color: '#98c1d9'
    }).setOrigin(0.5);

    // Controls legend
    this.add.text(W / 2, H - 96, 'A/D = Move | Space x2 = Jet-Boost | Shift = Overdrive | Click = Aim & Shoot | R = Reload | E = Hack | Esc = Pause', {
      fontFamily: 'Courier New, monospace',
      fontSize: '11px',
      color: '#00f5d4',
      backgroundColor: '#050c1a',
      padding: { x: 8, y: 6 }
    }).setOrigin(0.5);
  }

  createMenuButton(container, x, y, label, colorHex, onClick, disabled = false) {
    const bg = this.add.rectangle(x, y, 280, 42, colorHex, disabled ? 0.35 : 0.92)
      .setStrokeStyle(2, disabled ? 0x475569 : 0xffffff);
    const txt = this.add.text(x, y, label, {
      fontFamily: 'Courier New, monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: disabled ? '#94a3b8' : '#06101f'
    }).setOrigin(0.5);

    if (!disabled) {
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerover', () => {
        bg.setScale(1.04);
        txt.setScale(1.04);
      });
      bg.on('pointerout', () => {
        bg.setScale(1);
        txt.setScale(1);
      });
      bg.on('pointerdown', onClick);
    }
    container.add([bg, txt]);
  }

  clearPanel() {
    if (this.panelGroup) {
      this.panelGroup.destroy(true);
      this.panelGroup = null;
    }
  }

  openLevelSelect() {
    this.clearPanel();
    const save = PowerSave.load();
    const W = this.scale.width;
    const H = this.scale.height;

    this.panelGroup = this.add.container(0, 0);
    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x040711, 0.85).setInteractive();
    const box = this.add.rectangle(W / 2, H / 2, 740, 440, 0x0f172a).setStrokeStyle(3, 0x00f5d4);
    const title = this.add.text(W / 2, 115, 'SELECT LEVEL', {
      fontFamily: 'Courier New, monospace',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#00f5d4'
    }).setOrigin(0.5);

    this.panelGroup.add([overlay, box, title]);

    window.PowerLevels.forEach((lvl, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = W / 2 - 175 + col * 350;
      const cy = 190 + row * 95;
      const unlocked = lvl.id <= save.unlockedLevel;

      const card = this.add.rectangle(cx, cy, 315, 76, unlocked ? 0x1e293b : 0x111827)
        .setStrokeStyle(2, unlocked ? 0x38bdf8 : 0x334155);
      const lTitle = this.add.text(cx - 140, cy - 18, `LVL ${lvl.id}: ${lvl.name}`, {
        fontFamily: 'Courier New, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: unlocked ? '#ffffff' : '#64748b'
      });

      const stat = save.levelStats[lvl.id];
      const subStr = unlocked
        ? (stat ? `Best: ${stat.bestTime}s | Score: ${stat.bestScore}` : 'Ready to explore')
        : 'LOCKED - Complete previous level';
      const lSub = this.add.text(cx - 140, cy + 8, subStr, {
        fontFamily: 'Courier New, monospace',
        fontSize: '12px',
        color: unlocked ? '#94a3b8' : '#475569'
      });

      this.panelGroup.add([card, lTitle, lSub]);

      if (unlocked) {
        card.setInteractive({ useHandCursor: true });
        card.on('pointerover', () => card.setStrokeStyle(2, 0xffd166));
        card.on('pointerout', () => card.setStrokeStyle(2, 0x38bdf8));
        card.on('pointerdown', () => {
          PowerAudio.sfx.click();
          save.hasStarted = true;
          save.currentLevel = lvl.id;
          PowerSave.save(save);
          this.scene.start('GameScene', { levelId: lvl.id });
        });
      }
    });

    this.createMenuButton(this.panelGroup, W / 2, 480, 'BACK', 0xe63946, () => {
      PowerAudio.sfx.click();
      this.clearPanel();
    });
  }

  openSettings() {
    this.clearPanel();
    const save = PowerSave.load();
    const W = this.scale.width;
    const H = this.scale.height;

    this.panelGroup = this.add.container(0, 0);
    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x040711, 0.85).setInteractive();
    const box = this.add.rectangle(W / 2, H / 2, 520, 380, 0x0f172a).setStrokeStyle(3, 0xf77f00);
    const title = this.add.text(W / 2, 145, 'SETTINGS', {
      fontFamily: 'Courier New, monospace',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    const musicTxt = this.add.text(W / 2, 215, `Music Volume: ${Math.round(save.settings.musicVol * 100)}%`, {
      fontFamily: 'Courier New, monospace',
      fontSize: '18px',
      color: '#ffffff'
    }).setOrigin(0.5);

    const sfxTxt = this.add.text(W / 2, 290, `SFX Volume: ${Math.round(save.settings.sfxVol * 100)}%`, {
      fontFamily: 'Courier New, monospace',
      fontSize: '18px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.panelGroup.add([overlay, box, title, musicTxt, sfxTxt]);

    const addSmallBtn = (x, y, label, cb) => {
      const b = this.add.rectangle(x, y, 48, 32, 0x3a86ff).setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
      const t = this.add.text(x, y, label, { fontFamily: 'Courier New, monospace', fontSize: '18px', fontStyle: 'bold', color: '#fff' }).setOrigin(0.5);
      b.on('pointerdown', cb);
      this.panelGroup.add([b, t]);
    };

    addSmallBtn(W / 2 - 160, 215, '-', () => {
      save.settings.musicVol = Math.max(0, +(save.settings.musicVol - 0.1).toFixed(1));
      PowerSave.save(save);
      PowerAudio.setVolumes(save.settings.musicVol, save.settings.sfxVol);
      musicTxt.setText(`Music Volume: ${Math.round(save.settings.musicVol * 100)}%`);
    });
    addSmallBtn(W / 2 + 160, 215, '+', () => {
      save.settings.musicVol = Math.min(1, +(save.settings.musicVol + 0.1).toFixed(1));
      PowerSave.save(save);
      PowerAudio.setVolumes(save.settings.musicVol, save.settings.sfxVol);
      musicTxt.setText(`Music Volume: ${Math.round(save.settings.musicVol * 100)}%`);
    });

    addSmallBtn(W / 2 - 160, 290, '-', () => {
      save.settings.sfxVol = Math.max(0, +(save.settings.sfxVol - 0.1).toFixed(1));
      PowerSave.save(save);
      PowerAudio.setVolumes(save.settings.musicVol, save.settings.sfxVol);
      PowerAudio.sfx.click();
      sfxTxt.setText(`SFX Volume: ${Math.round(save.settings.sfxVol * 100)}%`);
    });
    addSmallBtn(W / 2 + 160, 290, '+', () => {
      save.settings.sfxVol = Math.min(1, +(save.settings.sfxVol + 0.1).toFixed(1));
      PowerSave.save(save);
      PowerAudio.setVolumes(save.settings.musicVol, save.settings.sfxVol);
      PowerAudio.sfx.click();
      sfxTxt.setText(`SFX Volume: ${Math.round(save.settings.sfxVol * 100)}%`);
    });

    this.createMenuButton(this.panelGroup, W / 2, 365, 'RESET SAVE DATA', 0x9b2226, () => {
      PowerAudio.sfx.hurt();
      PowerSave.resetProgress();
      this.scene.restart();
    });

    this.createMenuButton(this.panelGroup, W / 2, 430, 'CLOSE', 0x06d6a0, () => {
      PowerAudio.sfx.click();
      this.clearPanel();
    });
  }
}
