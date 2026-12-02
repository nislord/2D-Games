class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.levelId = (data && data.levelId) ? data.levelId : 1;
    this.levelData = window.PowerLevels.find((l) => l.id === this.levelId) || window.PowerLevels[0];
  }

  create() {
    const save = PowerSave.load();
    save.hasStarted = true;
    save.currentLevel = this.levelId;
    PowerSave.save(save);

    this.stats = PowerSave.getPlayerStats(save);
    PowerAudio.setVolumes(save.settings.musicVol, save.settings.sfxVol);
    PowerAudio.startMusic(this.levelId - 1);

    // State
    this.isPaused = false;
    this.isGameOver = false;
    this.isLevelComplete = false;
    this.health = this.stats.maxHealth;
    this.battery = this.stats.maxBattery;
    this.mag = this.stats.magSize;
    this.reserve = this.stats.startReserve;
    this.isReloading = false;
    this.reloadTimer = 0;
    this.shootCooldown = 0;
    this.shootAnimTimer = 0;
    this.invulnTimer = 0;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.canDoubleJump = false;
    this.trailTimer = 0;
    this.emergencyPending = false;
    this.emergencyTimer = 0;
    this.lastSafePos = { x: this.levelData.spawn.x, y: this.levelData.spawn.y };

    // Level stats
    this.elapsedSec = 0;
    this.batteriesCollected = 0;
    this.enemiesDefeated = 0;
    this.score = 0;
    this.crystalsEarned = 0;
    this.bossAlive = false;

    const W = this.levelData.width;
    const H = this.levelData.height;

    this.physics.world.setBounds(0, 0, W, H + 120);

    this.createParallaxBackground(W, H);
    this.createWorld(W, H);
    this.createPlayer();
    this.createEnemies();
    this.createPickups();
    this.createPortal();
    this.setupCollisions();
    this.setupInput();
    this.createHUD();
    this.createPauseAndGameOverMenus();

    // Camera
    this.cameras.main.setBounds(0, 0, W, H);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // Level intro toast
    this.showBanner(`LEVEL ${this.levelId}: ${this.levelData.name}`, this.levelData.subtitle, 3000);
  }

  createParallaxBackground(W, H) {
    const t = this.levelData.theme;
    const sky = this.add.graphics().setScrollFactor(0);
    sky.fillGradientStyle(t.skyTop, t.skyTop, t.skyBottom, t.skyBottom, 1);
    sky.fillRect(0, 0, this.scale.width, this.scale.height);

    // Subtle cybernetic grid overlay
    const grid = this.add.graphics().setScrollFactor(0.1);
    grid.lineStyle(1, t.accent, 0.08);
    for (let gx = 0; gx < W; gx += 64) {
      grid.lineBetween(gx, 0, gx, H);
    }
    for (let gy = 0; gy < H; gy += 64) {
      grid.lineBetween(0, gy, W, gy);
    }

    // Distant megastructure spires & glowing reactor towers
    const far = this.add.graphics().setScrollFactor(0.22);
    for (let x = 0; x < W; x += 190) {
      const towerH = 180 + (x % 3) * 65;
      far.fillStyle(t.hillFar, 0.85);
      far.fillRect(x, H - towerH, 96, towerH);
      far.fillStyle(t.accent, 0.25);
      far.fillRect(x + 12, H - towerH + 16, 10, towerH - 40);
      far.fillRect(x + 36, H - towerH + 32, 6, 6);
    }

    // Midground industrial pipes & bulkhead silhouettes
    const near = this.add.graphics().setScrollFactor(0.45);
    near.fillStyle(t.hillNear, 0.92);
    for (let x = -40; x < W; x += 170) {
      const h = 150 + (x % 4) * 35;
      near.fillRect(x, H - h, 84, h);
      near.fillStyle(t.accent, 0.16);
      near.fillRect(x, H - h, 84, 3);
      near.fillStyle(t.hillNear, 0.92);
    }

    // Ambient floating cyber motes
    for (let i = 0; i < 36; i++) {
      const mx = Phaser.Math.Between(0, this.scale.width);
      const my = Phaser.Math.Between(60, this.scale.height - 60);
      const mote = this.add.rectangle(mx, my, 3, 3, t.accent, Phaser.Math.FloatBetween(0.25, 0.7))
        .setScrollFactor(0.3);
      this.tweens.add({
        targets: mote,
        y: my - Phaser.Math.Between(20, 50),
        alpha: 0.1,
        duration: Phaser.Math.Between(1800, 3600),
        yoyo: true,
        repeat: -1
      });
    }

    if (t.darkAlpha > 0) {
      this.add.rectangle(this.scale.width / 2, this.scale.height / 2, this.scale.width, this.scale.height, 0x05020a, t.darkAlpha)
        .setScrollFactor(0)
        .setDepth(5);
    }
  }

  createWorld() {
    const tileKey = `tile_${this.levelId}`;
    this.staticPlatforms = this.physics.add.staticGroup();

    this.levelData.platforms.forEach((p) => {
      for (let x = p.x; x < p.x + p.w; x += 32) {
        for (let y = p.y; y < p.y + p.h; y += 32) {
          const tile = this.staticPlatforms.create(x + 16, y + 16, tileKey);
          tile.refreshBody();
        }
      }
    });

    // Moving platforms
    this.movingPlats = this.physics.add.group({ allowGravity: false, immovable: true });
    this.levelData.movingPlatforms.forEach((mp) => {
      const plat = this.movingPlats.create(mp.x, mp.y, 'moving_plat');
      plat.setImmovable(true);
      plat.body.allowGravity = false;
      plat.startX = mp.x;
      plat.startY = mp.y;
      plat.toX = mp.toX;
      plat.toY = mp.toY;
      plat.speed = mp.speed;
      plat.progress = 0;
      plat.dir = 1;
      plat.prevX = mp.x;
      plat.prevY = mp.y;
    });

    // Spikes
    this.spikes = this.physics.add.staticGroup();
    this.levelData.spikes.forEach((sp) => {
      for (let i = 0; i < sp.count; i++) {
        const s = this.spikes.create(sp.x + i * 32 + 16, sp.y + 8, 'spikes');
        s.body.setSize(28, 12);
        s.body.setOffset(2, 4);
      }
    });

    // Electric traps
    this.electricTraps = this.physics.add.staticGroup();
    this.levelData.electricTraps.forEach((et) => {
      const trap = this.electricTraps.create(et.x, et.y + 32, 'electric_off');
      trap.period = et.period;
      trap.offset = et.offset;
      trap.isOn = false;
    });

    // Falling rocks
    this.fallingRocks = this.physics.add.group({ allowGravity: false });
    this.levelData.fallingRocks.forEach((fr) => {
      const rock = this.fallingRocks.create(fr.x, fr.y, 'falling_rock');
      rock.triggered = false;
      rock.falling = false;
      rock.body.allowGravity = false;
    });

    // Doors
    this.doors = this.physics.add.staticGroup();
    this.doorMap = {};
    this.levelData.doors.forEach((d) => {
      const tex = d.type === 'battery' ? 'door_battery' : 'door_locked';
      const door = this.doors.create(d.x, d.y + 48, tex);
      door.doorId = d.id;
      door.doorType = d.type;
      door.cost = d.cost || 20;
      door.isOpen = false;
      this.doorMap[d.id] = door;
    });

    // Switches
    this.switches = [];
    this.levelData.switches.forEach((sw) => {
      const sprite = this.add.sprite(sw.x, sw.y, 'switch_off');
      sprite.switchId = sw.id;
      sprite.targetDoor = sw.targetDoor;
      sprite.activated = false;
      this.switches.push(sprite);
    });

    // False walls (hidden passages)
    this.falseWalls = this.physics.add.staticGroup();
    this.levelData.falseWalls.forEach((fw) => {
      for (let x = fw.x; x < fw.x + fw.w; x += 32) {
        for (let y = fw.y; y < fw.y + fw.h; y += 32) {
          const wall = this.falseWalls.create(x + 16, y + 16, `false_wall_${this.levelId}`);
          wall.setDepth(4);
        }
      }
    });
  }

  createPlayer() {
    const sp = this.levelData.spawn;
    this.player = this.physics.add.sprite(sp.x, sp.y, 'player_idle_0');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(16, 28);
    this.player.body.setOffset(4, 4);
    this.player.setDepth(6);
    this.player.facing = 1;

    // Bullets & Laser Sight
    this.playerBullets = this.physics.add.group({ allowGravity: false });
    this.enemyBullets = this.physics.add.group({ allowGravity: false });
    this.laserGraphics = this.add.graphics().setDepth(5);
  }

  createEnemies() {
    this.enemies = this.physics.add.group();
    this.levelData.enemies.forEach((e) => {
      let tex = 'enemy_walker_0';
      let hp = 32 + this.levelId * 4;
      let allowGrav = true;
      if (e.type === 'flyer') {
        tex = 'enemy_flyer_0';
        hp = 26 + this.levelId * 3;
        allowGrav = false;
      } else if (e.type === 'strong') {
        tex = 'enemy_strong_0';
        hp = 78 + this.levelId * 8;
      } else if (e.type === 'miniboss') {
        tex = 'boss_miniboss_0';
        hp = 280;
        this.bossAlive = true;
      } else if (e.type === 'finalboss') {
        tex = 'boss_final_0';
        hp = 460;
        this.bossAlive = true;
      }

      const en = this.enemies.create(e.x, e.y, tex);
      en.enemyType = e.type;
      en.hp = hp;
      en.maxHp = hp;
      en.minX = e.minX || e.x - 120;
      en.maxX = e.maxX || e.x + 120;
      en.dir = 1;
      en.shootTimer = Phaser.Math.Between(600, 1600);
      en.animTimer = 0;
      en.animFrame = 0;
      en.body.allowGravity = allowGrav;
      en.setCollideWorldBounds(true);
      if (e.type === 'miniboss' || e.type === 'finalboss') {
        this.activeBoss = en;
      }
    });
  }

  createPickups() {
    this.batteries = this.physics.add.group({ allowGravity: false });
    this.levelData.batteries.forEach((b) => {
      const tex = b.type === 'large' ? 'battery_large' : 'battery_small';
      const item = this.batteries.create(b.x, b.y, tex);
      item.restore = b.type === 'large' ? 50 : 20;
      item.isEmergency = false;
      this.tweens.add({ targets: item, y: b.y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });

    this.crystals = this.physics.add.group({ allowGravity: false });
    this.levelData.crystals.forEach((c) => {
      const item = this.crystals.create(c.x, c.y, 'crystal');
      this.tweens.add({ targets: item, y: c.y - 5, duration: 750, yoyo: true, repeat: -1 });
    });

    this.ammoPacks = this.physics.add.group({ allowGravity: false });
    this.levelData.ammoPacks.forEach((a) => {
      const item = this.ammoPacks.create(a.x, a.y, 'ammo_pack');
      this.tweens.add({ targets: item, y: a.y - 4, duration: 850, yoyo: true, repeat: -1 });
    });

    this.healthPacks = this.physics.add.group({ allowGravity: false });
    this.levelData.healthPacks.forEach((h) => {
      const item = this.healthPacks.create(h.x, h.y, 'health_pack');
      this.tweens.add({ targets: item, y: h.y - 4, duration: 850, yoyo: true, repeat: -1 });
    });
  }

  createPortal() {
    const p = this.levelData.portal;
    this.portal = this.physics.add.staticSprite(p.x, p.y, 'portal_0');
    this.portalFrame = 0;
    this.time.addEvent({
      delay: 260,
      loop: true,
      callback: () => {
        if (!this.portal || !this.portal.active) return;
        this.portalFrame = 1 - this.portalFrame;
        this.portal.setTexture(`portal_${this.portalFrame}`);
      }
    });
  }

  setupCollisions() {
    this.physics.add.collider(this.player, this.staticPlatforms);
    this.physics.add.collider(this.player, this.movingPlats, (player, plat) => {
      if (player.body.touching.down && plat.body.touching.up) {
        player.x += plat.x - plat.prevX;
        player.y += plat.y - plat.prevY;
      }
    });
    this.physics.add.collider(this.player, this.doors);

    this.physics.add.collider(this.enemies, this.staticPlatforms);
    this.physics.add.collider(this.enemies, this.doors);

    // Player bullets hit platforms/doors/enemies
    this.physics.add.collider(this.playerBullets, this.staticPlatforms, (b) => b.destroy());
    this.physics.add.collider(this.playerBullets, this.doors, (b) => b.destroy());
    this.physics.add.overlap(this.playerBullets, this.enemies, this.onBulletHitEnemy, null, this);

    // Enemy bullets hit platforms/player
    this.physics.add.collider(this.enemyBullets, this.staticPlatforms, (b) => b.destroy());
    this.physics.add.overlap(this.player, this.enemyBullets, (player, b) => {
      b.destroy();
      this.damagePlayer(14);
    });

    // Hazards
    this.physics.add.overlap(this.player, this.spikes, () => this.damagePlayer(15, true));
    this.physics.add.overlap(this.player, this.electricTraps, (p, trap) => {
      if (trap.isOn) this.damagePlayer(18, true);
    });
    this.physics.add.overlap(this.player, this.fallingRocks, (p, rock) => {
      if (rock.falling) {
        this.spawnParticles(rock.x, rock.y, 'particle_red', 8);
        rock.destroy();
        this.damagePlayer(20, true);
      }
    });
    this.physics.add.collider(this.fallingRocks, this.staticPlatforms, (rock) => {
      if (rock.falling) {
        this.spawnParticles(rock.x, rock.y, 'particle_gold', 6);
        rock.destroy();
      }
    });

    // Enemy contact
    this.physics.add.overlap(this.player, this.enemies, () => this.damagePlayer(16, true));

    // False walls reveal
    this.physics.add.overlap(this.player, this.falseWalls, (p, wall) => {
      this.spawnParticles(wall.x, wall.y, 'particle_purple', 6);
      wall.destroy();
    });

    // Pickups
    this.physics.add.overlap(this.player, this.batteries, (p, bat) => {
      this.battery = Math.min(this.stats.maxBattery, this.battery + bat.restore);
      this.batteriesCollected++;
      this.score += bat.isEmergency ? 10 : 50;
      this.emergencyPending = false;
      this.spawnParticles(bat.x, bat.y, 'particle_cyan', 10);
      PowerAudio.sfx.battery();
      bat.destroy();
    });

    this.physics.add.overlap(this.player, this.crystals, (p, cry) => {
      this.crystalsEarned++;
      this.score += 75;
      this.spawnParticles(cry.x, cry.y, 'particle_purple', 10);
      PowerAudio.sfx.crystal();
      cry.destroy();
    });

    this.physics.add.overlap(this.player, this.ammoPacks, (p, pack) => {
      this.reserve = Math.min(this.stats.maxReserve, this.reserve + 16);
      this.score += 25;
      this.spawnParticles(pack.x, pack.y, 'particle_gold', 8);
      PowerAudio.sfx.ammo();
      pack.destroy();
    });

    this.physics.add.overlap(this.player, this.healthPacks, (p, pack) => {
      this.health = Math.min(this.stats.maxHealth, this.health + 30);
      this.score += 25;
      this.spawnParticles(pack.x, pack.y, 'particle_green', 8);
      PowerAudio.sfx.health();
      pack.destroy();
    });

    // Exit Portal
    this.physics.add.overlap(this.player, this.portal, () => {
      if (this.isLevelComplete || this.isGameOver) return;
      if (this.levelData.portal.requiresBoss && this.bossAlive) {
        this.interactText.setText('Defeat the Boss to unlock the Portal!');
        return;
      }
      this.completeLevel();
    });
  }

  setupInput() {
    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      arrowLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
      arrowRight: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      up: Phaser.Input.Keyboard.KeyCodes.W,
      arrowUp: Phaser.Input.Keyboard.KeyCodes.UP,
      shift: Phaser.Input.Keyboard.KeyCodes.SHIFT,
      reload: Phaser.Input.Keyboard.KeyCodes.R,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC
    });

    this.input.on('pointerdown', (pointer) => {
      if (this.isPaused || this.isGameOver || this.isLevelComplete) return;
      if (pointer.leftButtonDown()) {
        this.tryShoot(pointer);
      }
    });

    this.keys.esc.on('down', () => {
      if (this.isGameOver || this.isLevelComplete) return;
      this.togglePause();
    });

    this.keys.reload.on('down', () => {
      if (this.isPaused || this.isGameOver || this.isLevelComplete) return;
      this.startReload();
    });

    this.keys.interact.on('down', () => {
      if (this.isPaused || this.isGameOver || this.isLevelComplete) return;
      this.tryInteract();
    });
  }

  createHUD() {
    const hudBg = this.add.rectangle(480, 30, 944, 52, 0x070d1f, 0.85)
      .setStrokeStyle(2, 0x2b4470)
      .setScrollFactor(0)
      .setDepth(20);

    // Health bar
    this.add.text(16, 12, 'HP', { fontFamily: 'Courier New', fontSize: '13px', fontStyle: 'bold', color: '#ff4d6d' }).setScrollFactor(0).setDepth(21);
    this.add.rectangle(116, 19, 130, 14, 0x1e293b).setStrokeStyle(1, 0x475569).setScrollFactor(0).setDepth(21);
    this.hpBar = this.add.rectangle(52, 19, 128, 12, 0xe63946).setOrigin(0, 0.5).setScrollFactor(0).setDepth(22);
    this.hpText = this.add.text(188, 12, '', { fontFamily: 'Courier New', fontSize: '13px', color: '#ffffff' }).setScrollFactor(0).setDepth(21);

    // Battery bar
    this.add.text(16, 34, 'BAT', { fontFamily: 'Courier New', fontSize: '13px', fontStyle: 'bold', color: '#00f5d4' }).setScrollFactor(0).setDepth(21);
    this.add.rectangle(116, 41, 130, 14, 0x1e293b).setStrokeStyle(1, 0x475569).setScrollFactor(0).setDepth(21);
    this.batBar = this.add.rectangle(52, 41, 128, 12, 0x00f5d4).setOrigin(0, 0.5).setScrollFactor(0).setDepth(22);
    this.batText = this.add.text(188, 34, '', { fontFamily: 'Courier New', fontSize: '13px', color: '#00f5d4' }).setScrollFactor(0).setDepth(21);

    // Ammo, Crystals, Level, Score
    this.ammoText = this.add.text(285, 22, '', { fontFamily: 'Courier New', fontSize: '15px', fontStyle: 'bold', color: '#ffd166' }).setScrollFactor(0).setDepth(21);
    this.crystalText = this.add.text(515, 22, '', { fontFamily: 'Courier New', fontSize: '15px', fontStyle: 'bold', color: '#f72585' }).setScrollFactor(0).setDepth(21);
    this.levelText = this.add.text(650, 12, `LVL ${this.levelId}: ${this.levelData.name}`, { fontFamily: 'Courier New', fontSize: '13px', fontStyle: 'bold', color: '#98c1d9' }).setScrollFactor(0).setDepth(21);
    this.scoreText = this.add.text(650, 32, '', { fontFamily: 'Courier New', fontSize: '13px', color: '#e2e8f0' }).setScrollFactor(0).setDepth(21);

    // Interact & Alert text
    this.interactText = this.add.text(480, 74, '', {
      fontFamily: 'Courier New', fontSize: '14px', fontStyle: 'bold', color: '#ffd166',
      backgroundColor: '#070d1f', padding: { x: 8, y: 4 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(21);

    // Boss HP bar (only if boss exists)
    if (this.activeBoss) {
      this.bossBarBg = this.add.rectangle(480, 574, 420, 18, 0x070d1f, 0.9).setStrokeStyle(2, 0xff0054).setScrollFactor(0).setDepth(21);
      this.bossBar = this.add.rectangle(272, 574, 416, 14, 0xff0054).setOrigin(0, 0.5).setScrollFactor(0).setDepth(22);
      this.bossLabel = this.add.text(480, 554, this.levelId === 6 ? 'OMEGA CORE LEVIATHAN' : 'AEGIS WAR-MECH', {
        fontFamily: 'Courier New', fontSize: '13px', fontStyle: 'bold', color: '#ff4d6d'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(21);
    }

    this.hudBg = hudBg;
  }

  createPauseAndGameOverMenus() {
    const W = this.scale.width;
    const H = this.scale.height;

    // Pause Overlay
    this.pauseGroup = this.add.container(0, 0).setScrollFactor(0).setDepth(50).setVisible(false);
    const pOv = this.add.rectangle(W / 2, H / 2, W, H, 0x040711, 0.78);
    const pBox = this.add.rectangle(W / 2, H / 2, 340, 290, 0x0f172a).setStrokeStyle(3, 0x00f5d4);
    const pTitle = this.add.text(W / 2, 200, 'PAUSED', { fontFamily: 'Courier New', fontSize: '30px', fontStyle: 'bold', color: '#00f5d4' }).setOrigin(0.5);
    this.pauseGroup.add([pOv, pBox, pTitle]);

    const addOverlayBtn = (container, y, label, color, cb) => {
      const b = this.add.rectangle(W / 2, y, 220, 40, color).setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
      const t = this.add.text(W / 2, y, label, { fontFamily: 'Courier New', fontSize: '16px', fontStyle: 'bold', color: '#06101f' }).setOrigin(0.5);
      b.on('pointerdown', cb);
      container.add([b, t]);
    };

    addOverlayBtn(this.pauseGroup, 265, 'RESUME', 0x06d6a0, () => this.togglePause());
    addOverlayBtn(this.pauseGroup, 320, 'RESTART LEVEL', 0x3a86ff, () => {
      PowerAudio.sfx.click();
      this.scene.restart({ levelId: this.levelId });
    });
    addOverlayBtn(this.pauseGroup, 375, 'MAIN MENU', 0xe63946, () => {
      PowerAudio.sfx.click();
      this.scene.start('MenuScene');
    });

    // Game Over Overlay
    this.gameOverGroup = this.add.container(0, 0).setScrollFactor(0).setDepth(50).setVisible(false);
    const gOv = this.add.rectangle(W / 2, H / 2, W, H, 0x1a0208, 0.84);
    const gBox = this.add.rectangle(W / 2, H / 2, 380, 260, 0x0f172a).setStrokeStyle(3, 0xe63946);
    const gTitle = this.add.text(W / 2, 215, 'MISSION FAILED', { fontFamily: 'Courier New', fontSize: '30px', fontStyle: 'bold', color: '#ff4d6d' }).setOrigin(0.5);
    this.gameOverGroup.add([gOv, gBox, gTitle]);

    addOverlayBtn(this.gameOverGroup, 295, 'RETRY LEVEL', 0x06d6a0, () => {
      PowerAudio.sfx.click();
      this.scene.restart({ levelId: this.levelId });
    });
    addOverlayBtn(this.gameOverGroup, 355, 'MAIN MENU', 0x3a86ff, () => {
      PowerAudio.sfx.click();
      this.scene.start('MenuScene');
    });
  }

  togglePause() {
    this.isPaused = !this.isPaused;
    this.pauseGroup.setVisible(this.isPaused);
    if (this.isPaused) {
      this.physics.pause();
    } else {
      this.physics.resume();
    }
  }

  showBanner(title, sub, duration = 2600) {
    const t1 = this.add.text(480, 140, title, {
      fontFamily: 'Courier New', fontSize: '26px', fontStyle: 'bold', color: '#00f5d4', stroke: '#000', strokeThickness: 5
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30);
    const t2 = this.add.text(480, 172, sub, {
      fontFamily: 'Courier New', fontSize: '14px', color: '#ffffff', stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30);

    this.time.delayedCall(duration, () => {
      t1.destroy();
      t2.destroy();
    });
  }

  tryShoot(pointer) {
    if (this.isReloading || this.shootCooldown > 0) return;
    if (this.mag <= 0) {
      this.startReload();
      return;
    }

    const worldPt = pointer.positionToCamera(this.cameras.main);
    const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y - 2, worldPt.x, worldPt.y);

    const bullet = this.playerBullets.create(this.player.x + Math.cos(angle) * 14, this.player.y - 2 + Math.sin(angle) * 14, 'bullet_player');
    bullet.setRotation(angle);
    bullet.setVelocity(Math.cos(angle) * 620, Math.sin(angle) * 620);
    bullet.damage = this.stats.damage;

    this.time.delayedCall(1200, () => { if (bullet.active) bullet.destroy(); });

    this.mag--;
    this.shootCooldown = 180;
    this.shootAnimTimer = 140;
    this.player.flipX = worldPt.x < this.player.x;
    PowerAudio.sfx.shoot();

    if (this.mag === 0 && this.reserve > 0) {
      this.startReload();
    }
  }

  startReload() {
    if (this.isReloading || this.mag >= this.stats.magSize || this.reserve <= 0) return;
    this.isReloading = true;
    this.reloadTimer = 850;
    PowerAudio.sfx.reload();
  }

  tryInteract() {
    // Check switches
    for (const sw of this.switches) {
      if (!sw.activated && Phaser.Math.Distance.Between(this.player.x, this.player.y, sw.x, sw.y) < 54) {
        sw.activated = true;
        sw.setTexture('switch_on');
        PowerAudio.sfx.switch();
        const door = this.doorMap[sw.targetDoor];
        if (door && !door.isOpen) {
          this.openDoor(door);
        }
        return;
      }
    }

    // Check battery-powered doors
    for (const key of Object.keys(this.doorMap)) {
      const door = this.doorMap[key];
      if (!door.isOpen && door.doorType === 'battery' && Phaser.Math.Distance.Between(this.player.x, this.player.y, door.x, door.y) < 70) {
        if (this.battery >= door.cost) {
          this.battery -= door.cost;
          this.openDoor(door);
        } else {
          this.interactText.setText(`Need ${door.cost}% Battery to open!`);
          PowerAudio.sfx.hurt();
        }
        return;
      }
    }
  }

  openDoor(door) {
    door.isOpen = true;
    this.spawnParticles(door.x, door.y, 'particle_cyan', 14);
    PowerAudio.sfx.door();
    door.destroy();
  }

  onBulletHitEnemy(bullet, enemy) {
    const dmg = bullet.damage || 16;
    bullet.destroy();
    enemy.hp -= dmg;
    enemy.setTint(0xffffff);
    this.time.delayedCall(80, () => { if (enemy.active) enemy.clearTint(); });
    PowerAudio.sfx.hit();

    if (enemy.hp <= 0) {
      this.spawnParticles(enemy.x, enemy.y, 'particle_red', 16);
      this.cameras.main.shake(120, 0.006);
      PowerAudio.sfx.explosion();
      this.enemiesDefeated++;
      const isBoss = enemy.enemyType === 'miniboss' || enemy.enemyType === 'finalboss';
      this.score += isBoss ? 500 : (enemy.enemyType === 'strong' ? 150 : 100);
      if (isBoss) {
        this.bossAlive = false;
        this.activeBoss = null;
        if (this.bossBar) {
          this.bossBar.destroy();
          this.bossBarBg.destroy();
          this.bossLabel.destroy();
        }
        this.showBanner('BOSS DEFEATED!', 'The Exit Portal is now open!', 2600);
      }
      enemy.destroy();
    }
  }

  damagePlayer(amount, knockback = false) {
    if (this.invulnTimer > 0 || this.isGameOver || this.isLevelComplete) return;
    this.health = Math.max(0, this.health - amount);
    this.invulnTimer = 900;
    this.cameras.main.shake(160, 0.01);
    PowerAudio.sfx.hurt();
    this.spawnParticles(this.player.x, this.player.y, 'particle_red', 8);

    if (knockback) {
      this.player.setVelocityY(-240);
      this.player.setVelocityX(this.player.flipX ? 160 : -160);
    }

    if (this.health <= 0) {
      this.triggerGameOver();
    }
  }

  triggerGameOver() {
    this.isGameOver = true;
    this.physics.pause();
    PowerAudio.sfx.gameover();
    this.gameOverGroup.setVisible(true);
  }

  completeLevel() {
    this.isLevelComplete = true;
    this.physics.pause();
    PowerAudio.sfx.portal();
    if (this.levelId === 6) PowerAudio.sfx.victory();

    const save = PowerSave.load();
    save.crystals += this.crystalsEarned;
    const timeTaken = Math.round(this.elapsedSec);
    const levelScore = this.score + Math.max(0, 300 - timeTaken) * 2;
    save.totalScore += levelScore;
    save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(6, this.levelId + 1));
    save.currentLevel = Math.min(6, this.levelId + 1);

    const prev = save.levelStats[this.levelId];
    save.levelStats[this.levelId] = {
      bestTime: prev ? Math.min(prev.bestTime, timeTaken) : timeTaken,
      bestScore: prev ? Math.max(prev.bestScore, levelScore) : levelScore
    };
    PowerSave.save(save);

    this.scene.start('UpgradeScene', {
      levelId: this.levelId,
      timeTaken,
      batteriesCollected: this.batteriesCollected,
      enemiesDefeated: this.enemiesDefeated,
      score: levelScore,
      isVictory: this.levelId === 6
    });
  }

  spawnParticles(x, y, key, count = 8) {
    for (let i = 0; i < count; i++) {
      const p = this.add.image(x, y, key).setDepth(15);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(18, 46);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 380,
        onComplete: () => p.destroy()
      });
    }
  }

  update(time, delta) {
    if (this.isPaused || this.isGameOver || this.isLevelComplete) return;

    const dt = delta / 1000;
    this.elapsedSec += dt;

    if (this.shootCooldown > 0) this.shootCooldown -= delta;
    if (this.shootAnimTimer > 0) this.shootAnimTimer -= delta;
    if (this.invulnTimer > 0) {
      this.invulnTimer -= delta;
      this.player.setAlpha(Math.floor(this.invulnTimer / 80) % 2 === 0 ? 0.4 : 1);
    } else {
      this.player.setAlpha(1);
    }

    // Reloading
    if (this.isReloading) {
      this.reloadTimer -= delta;
      if (this.reloadTimer <= 0) {
        this.isReloading = false;
        const needed = this.stats.magSize - this.mag;
        const load = Math.min(needed, this.reserve);
        this.mag += load;
        this.reserve -= load;
      }
    }

    this.updateMovingPlatforms(dt);
    this.updatePlayerMovement(dt, delta);
    this.updateLaserSight();
    this.updateEnemies(time, delta);
    this.updateHazards(time);
    this.updateInteractPrompt();
    this.updateHUD();
  }

  updateLaserSight() {
    this.laserGraphics.clear();
    if (this.battery <= 0) return;
    const pointer = this.input.activePointer;
    const worldPt = pointer.positionToCamera(this.cameras.main);
    const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y - 2, worldPt.x, worldPt.y);
    const len = Math.min(260, Phaser.Math.Distance.Between(this.player.x, this.player.y - 2, worldPt.x, worldPt.y));
    const endX = this.player.x + Math.cos(angle) * len;
    const endY = (this.player.y - 2) + Math.sin(angle) * len;

    this.laserGraphics.lineStyle(1.5, 0x00f5d4, 0.35);
    this.laserGraphics.lineBetween(this.player.x, this.player.y - 2, endX, endY);
    this.laserGraphics.fillStyle(0xff0054, 0.75);
    this.laserGraphics.fillCircle(worldPt.x, worldPt.y, 4);
  }

  updateMovingPlatforms(dt) {
    this.movingPlats.getChildren().forEach((plat) => {
      plat.prevX = plat.x;
      plat.prevY = plat.y;
      const dist = Phaser.Math.Distance.Between(plat.startX, plat.startY, plat.toX, plat.toY) || 1;
      plat.progress += (plat.speed * dt / dist) * plat.dir;
      if (plat.progress >= 1) {
        plat.progress = 1;
        plat.dir = -1;
      } else if (plat.progress <= 0) {
        plat.progress = 0;
        plat.dir = 1;
      }
      plat.x = Phaser.Math.Linear(plat.startX, plat.toX, plat.progress);
      plat.y = Phaser.Math.Linear(plat.startY, plat.toY, plat.progress);
      plat.body.updateFromGameObject();
    });
  }

  updatePlayerMovement(dt, delta) {
    const onGround = this.player.body.blocked.down || this.player.body.touching.down;
    if (onGround) {
      this.coyoteTimer = 90;
      this.canDoubleJump = true;
      if (this.player.y < 520) {
        this.lastSafePos = { x: this.player.x, y: this.player.y - 10 };
      }
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - delta);
    }

    // Pit fall check
    if (this.player.y > this.levelData.height + 40) {
      this.damagePlayer(25, false);
      if (!this.isGameOver) {
        this.player.setPosition(this.lastSafePos.x, this.lastSafePos.y);
        this.player.setVelocity(0, 0);
      }
      return;
    }

    // Battery depleted check
    if (this.battery <= 0) {
      this.battery = 0;
      this.player.setVelocityX(0);
      this.player.setTexture('player_idle_0');
      if (!this.emergencyPending) {
        this.emergencyPending = true;
        this.emergencyTimer = 2200;
        PowerAudio.sfx.emergency();
      } else {
        this.emergencyTimer -= delta;
        if (this.emergencyTimer <= 0) {
          this.emergencyPending = false;
          const cell = this.batteries.create(this.player.x, Math.max(40, this.player.y - 160), 'battery_emergency');
          cell.restore = 25;
          cell.isEmergency = true;
          this.tweens.add({ targets: cell, y: this.player.y - 10, duration: 900, ease: 'Bounce.easeOut' });
        }
      }
      return;
    }

    const moveLeft = this.keys.left.isDown || this.keys.arrowLeft.isDown;
    const moveRight = this.keys.right.isDown || this.keys.arrowRight.isDown;
    const running = this.keys.shift.isDown;
    const speed = running ? this.stats.runSpeed : this.stats.walkSpeed;

    if (moveLeft && !moveRight) {
      this.player.setVelocityX(-speed);
      this.player.flipX = true;
      this.battery = Math.max(0, this.battery - (running ? 2.6 : 1.2) * dt);
    } else if (moveRight && !moveLeft) {
      this.player.setVelocityX(speed);
      this.player.flipX = false;
      this.battery = Math.max(0, this.battery - (running ? 2.6 : 1.2) * dt);
    } else {
      this.player.setVelocityX(0);
    }

    // Overdrive thruster afterimage when running
    if (running && Math.abs(this.player.body.velocity.x) > 180) {
      this.trailTimer += delta;
      if (this.trailTimer > 70) {
        this.trailTimer = 0;
        const ghost = this.add.image(this.player.x, this.player.y, this.player.texture.key)
          .setFlipX(this.player.flipX)
          .setTint(0x00f5d4)
          .setAlpha(0.35)
          .setDepth(4);
        this.tweens.add({ targets: ghost, alpha: 0, duration: 180, onComplete: () => ghost.destroy() });
      }
    }

    const jumpJustPressed = Phaser.Input.Keyboard.JustDown(this.keys.jump) || Phaser.Input.Keyboard.JustDown(this.keys.up) || Phaser.Input.Keyboard.JustDown(this.keys.arrowUp);
    if (jumpJustPressed) {
      this.jumpBuffer = 110;
    } else {
      this.jumpBuffer = Math.max(0, this.jumpBuffer - delta);
    }

    if (this.jumpBuffer > 0 && this.coyoteTimer > 0) {
      this.player.setVelocityY(-445);
      this.coyoteTimer = 0;
      this.jumpBuffer = 0;
      this.battery = Math.max(0, this.battery - 2.2);
      PowerAudio.sfx.jump();
    } else if (jumpJustPressed && !onGround && this.canDoubleJump && this.battery >= 3) {
      // Mid-air Cyber Jet-Thruster Double Jump!
      this.canDoubleJump = false;
      this.player.setVelocityY(-410);
      this.battery = Math.max(0, this.battery - 3);
      this.spawnParticles(this.player.x, this.player.y + 12, 'particle_cyan', 8);
      PowerAudio.sfx.jump();
    }

    // Animations
    if (this.shootAnimTimer > 0) {
      this.player.setTexture('player_shoot');
    } else if (!onGround) {
      this.player.setTexture(this.player.body.velocity.y < 0 ? 'player_jump' : 'player_fall');
    } else if (Math.abs(this.player.body.velocity.x) > 10) {
      const idx = Math.floor((this.elapsedSec * (running ? 12 : 8)) % 4);
      this.player.setTexture(`player_walk_${idx}`);
    } else {
      const idleIdx = Math.floor((this.elapsedSec * 2) % 2);
      this.player.setTexture(`player_idle_${idleIdx}`);
    }
  }

  updateEnemies(time, delta) {
    this.enemies.getChildren().forEach((en) => {
      en.animTimer += delta;
      if (en.animTimer > 260) {
        en.animTimer = 0;
        en.animFrame = 1 - en.animFrame;
        if (en.enemyType === 'walker') en.setTexture(`enemy_walker_${en.animFrame}`);
        else if (en.enemyType === 'flyer') en.setTexture(`enemy_flyer_${en.animFrame}`);
        else if (en.enemyType === 'strong') en.setTexture(`enemy_strong_${en.animFrame}`);
        else if (en.enemyType === 'miniboss') en.setTexture(`boss_miniboss_${en.animFrame}`);
        else if (en.enemyType === 'finalboss') en.setTexture(`boss_final_${en.animFrame}`);
      }

      if (en.enemyType === 'flyer') {
        const dist = Phaser.Math.Distance.Between(en.x, en.y, this.player.x, this.player.y);
        if (dist < 360) {
          const angle = Phaser.Math.Angle.Between(en.x, en.y, this.player.x, this.player.y);
          en.setVelocity(Math.cos(angle) * 105, Math.sin(angle) * 105);
          en.flipX = this.player.x < en.x;
        } else {
          en.setVelocity(Math.cos(time * 0.002) * 40, Math.sin(time * 0.003) * 35);
        }
      } else {
        const spd = en.enemyType === 'miniboss' ? 115 : (en.enemyType === 'finalboss' ? 130 : (en.enemyType === 'strong' ? 75 : 90));
        en.setVelocityX(spd * en.dir);
        if (en.x <= en.minX) en.dir = 1;
        else if (en.x >= en.maxX) en.dir = -1;
        en.flipX = en.dir < 0;

        // Ranged attacks for strong, miniboss, finalboss
        if (en.enemyType === 'strong' || en.enemyType === 'miniboss' || en.enemyType === 'finalboss') {
          en.shootTimer -= delta;
          const dist = Phaser.Math.Distance.Between(en.x, en.y, this.player.x, this.player.y);
          if (en.shootTimer <= 0 && dist < 480) {
            en.shootTimer = en.enemyType === 'finalboss' ? 1450 : (en.enemyType === 'miniboss' ? 1650 : 2200);
            const baseAngle = Phaser.Math.Angle.Between(en.x, en.y, this.player.x, this.player.y);
            const angles = en.enemyType === 'finalboss'
              ? [baseAngle - 0.2, baseAngle, baseAngle + 0.2]
              : (en.enemyType === 'miniboss' ? [baseAngle - 0.12, baseAngle + 0.12] : [baseAngle]);
            angles.forEach((a) => {
              const eb = this.enemyBullets.create(en.x, en.y, 'bullet_enemy');
              eb.setVelocity(Math.cos(a) * 280, Math.sin(a) * 280);
              this.time.delayedCall(2200, () => { if (eb.active) eb.destroy(); });
            });
          }
        }
      }
    });
  }

  updateHazards(time) {
    this.electricTraps.getChildren().forEach((trap) => {
      const cycle = (time + trap.offset) % trap.period;
      const shouldBeOn = cycle < trap.period * 0.5;
      if (shouldBeOn !== trap.isOn) {
        trap.isOn = shouldBeOn;
        trap.setTexture(shouldBeOn ? 'electric_on' : 'electric_off');
      }
    });

    this.fallingRocks.getChildren().forEach((rock) => {
      if (!rock.triggered && Math.abs(this.player.x - rock.x) < 68 && this.player.y > rock.y) {
        rock.triggered = true;
        this.tweens.add({
          targets: rock,
          x: rock.x + 3,
          duration: 60,
          yoyo: true,
          repeat: 4,
          onComplete: () => {
            if (!rock.active) return;
            rock.falling = true;
            rock.body.allowGravity = true;
          }
        });
      }
    });
  }

  updateInteractPrompt() {
    if (this.battery <= 0) {
      this.interactText.setText('BATTERY DEPLETED! EMERGENCY CELL INCOMING...');
      return;
    }

    for (const sw of this.switches) {
      if (!sw.activated && Phaser.Math.Distance.Between(this.player.x, this.player.y, sw.x, sw.y) < 54) {
        this.interactText.setText('[E] Activate Switch');
        return;
      }
    }

    for (const key of Object.keys(this.doorMap)) {
      const door = this.doorMap[key];
      if (!door.isOpen && Phaser.Math.Distance.Between(this.player.x, this.player.y, door.x, door.y) < 70) {
        this.interactText.setText(door.doorType === 'battery' ? `[E] Power Door (-${door.cost}% BAT)` : 'Locked Door - Find Switch!');
        return;
      }
    }

    this.interactText.setText('');
  }

  updateHUD() {
    const hpRatio = Phaser.Math.Clamp(this.health / this.stats.maxHealth, 0, 1);
    this.hpBar.scaleX = hpRatio;
    this.hpText.setText(`${Math.ceil(this.health)}/${this.stats.maxHealth}`);

    const batRatio = Phaser.Math.Clamp(this.battery / this.stats.maxBattery, 0, 1);
    this.batBar.scaleX = batRatio;
    this.batBar.fillColor = batRatio > 0.35 ? 0x00f5d4 : (batRatio > 0.15 ? 0xffd166 : 0xe63946);
    this.batText.setText(`${Math.ceil(this.battery)}%`);

    this.ammoText.setText(this.isReloading ? 'RELOADING...' : `AMMO: ${this.mag}/${this.stats.magSize} [${this.reserve}]`);
    this.crystalText.setText(`◆ ${this.crystalsEarned}`);
    this.scoreText.setText(`SCORE: ${this.score}  |  TIME: ${Math.floor(this.elapsedSec)}s`);

    if (this.activeBoss && this.activeBoss.active && this.bossBar) {
      this.bossBar.scaleX = Phaser.Math.Clamp(this.activeBoss.hp / this.activeBoss.maxHp, 0, 1);
    }
  }
}
