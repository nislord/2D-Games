class UpgradeScene extends Phaser.Scene {
  constructor() {
    super('UpgradeScene');
  }

  init(data) {
    this.summary = data || {
      levelId: 1,
      timeTaken: 0,
      batteriesCollected: 0,
      enemiesDefeated: 0,
      score: 0,
      isVictory: false
    };
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x070b1a, 0x070b1a, 0x162447, 0x162447, 1);
    bg.fillRect(0, 0, W, H);

    const isFinal = this.summary.isVictory || this.summary.levelId >= 6;

    this.add.text(W / 2, 46, isFinal ? 'ORBITAL ESCAPE COMPLETE!' : `SECTOR ${this.summary.levelId} CLEARED!`, {
      fontFamily: 'Courier New, monospace',
      fontSize: '34px',
      fontStyle: 'bold',
      color: isFinal ? '#ffd166' : '#00f5d4',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    // Level Completion Summary Box
    this.add.rectangle(W / 2, 128, 760, 88, 0x0f172a).setStrokeStyle(2, 0x38bdf8);
    this.add.text(W / 2, 108,
      `Time Taken: ${this.summary.timeTaken}s    |    Batteries Collected: ${this.summary.batteriesCollected}    |    Enemies Defeated: ${this.summary.enemiesDefeated}`,
      { fontFamily: 'Courier New, monospace', fontSize: '15px', color: '#e2e8f0' }
    ).setOrigin(0.5);

    this.add.text(W / 2, 144, `Level Score: ${this.summary.score}`, {
      fontFamily: 'Courier New, monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    if (isFinal) {
      this.add.text(W / 2, 250, 'You defeated the Omega Core Titan and escaped through the Final Portal!\nThank you for playing POWER QUEST: THE LAST BATTERY!', {
        fontFamily: 'Courier New, monospace',
        fontSize: '18px',
        color: '#ffffff',
        align: 'center'
      }).setOrigin(0.5);

      const save = PowerSave.load();
      this.add.text(W / 2, 330, `Total Campaign Score: ${save.totalScore}   |   Crystals Remaining: ${save.crystals}`, {
        fontFamily: 'Courier New, monospace',
        fontSize: '16px',
        color: '#00f5d4'
      }).setOrigin(0.5);

      this.makeButton(W / 2, 430, 'MAIN MENU', 0x06d6a0, () => {
        PowerAudio.sfx.click();
        this.scene.start('MenuScene');
      });
      return;
    }

    // Exo-Suit Upgrade Bay
    this.add.text(W / 2, 198, 'EXO-SUIT UPGRADE BAY (SPEND DATA CRYSTALS)', {
      fontFamily: 'Courier New, monospace',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#f72585'
    }).setOrigin(0.5);

    this.crystalText = this.add.text(W / 2, 224, '', {
      fontFamily: 'Courier New, monospace',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffd166'
    }).setOrigin(0.5);

    this.upgradeRows = [];
    this.renderUpgrades();

    const nextId = Math.min(6, this.summary.levelId + 1);
    this.makeButton(W / 2 + 150, 536, `NEXT LEVEL (${nextId}) >`, 0x06d6a0, () => {
      PowerAudio.sfx.click();
      this.scene.start('GameScene', { levelId: nextId });
    });

    this.makeButton(W / 2 - 150, 536, 'MAIN MENU', 0x3a86ff, () => {
      PowerAudio.sfx.click();
      this.scene.start('MenuScene');
    });
  }

  renderUpgrades() {
    this.upgradeRows.forEach((o) => o.destroy());
    this.upgradeRows = [];

    const save = PowerSave.load();
    this.crystalText.setText(`Available Crystals: ${save.crystals}`);

    const defs = [
      { key: 'battery', label: 'Max Battery Capacity (+20%)' },
      { key: 'health', label: 'Max Character Health (+25 HP)' },
      { key: 'damage', label: 'Energy Gun Damage (+6 DMG)' },
      { key: 'ammo', label: 'Ammo Capacity (+4 Mag / +12 Res)' },
      { key: 'speed', label: 'Movement Speed (+10%)' }
    ];

    const W = this.scale.width;
    defs.forEach((d, idx) => {
      const y = 266 + idx * 48;
      const tier = save.upgrades[d.key] || 0;
      const maxed = tier >= 5;
      const cost = PowerSave.getUpgradeCost(tier);
      const canBuy = !maxed && save.crystals >= cost;

      const rowBg = this.add.rectangle(W / 2, y, 760, 40, 0x1e293b).setStrokeStyle(1, 0x475569);
      const lbl = this.add.text(W / 2 - 360, y, `${d.label}  [Lv ${tier}/5]`, {
        fontFamily: 'Courier New, monospace',
        fontSize: '15px',
        color: '#ffffff'
      }).setOrigin(0, 0.5);

      const btnColor = maxed ? 0x334155 : (canBuy ? 0xffd166 : 0x475569);
      const btnText = maxed ? 'MAXED' : `UPGRADE (${cost}◆)`;
      const btn = this.add.rectangle(W / 2 + 275, y, 170, 30, btnColor).setStrokeStyle(2, canBuy ? 0xffffff : 0x64748b);
      const bTxt = this.add.text(W / 2 + 275, y, btnText, {
        fontFamily: 'Courier New, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: canBuy ? '#071024' : '#cbd5e1'
      }).setOrigin(0.5);

      if (canBuy) {
        btn.setInteractive({ useHandCursor: true });
        btn.on('pointerdown', () => {
          const fresh = PowerSave.load();
          const curTier = fresh.upgrades[d.key] || 0;
          const curCost = PowerSave.getUpgradeCost(curTier);
          if (curTier < 5 && fresh.crystals >= curCost) {
            fresh.crystals -= curCost;
            fresh.upgrades[d.key] = curTier + 1;
            PowerSave.save(fresh);
            PowerAudio.sfx.upgrade();
            this.renderUpgrades();
          }
        });
      }

      this.upgradeRows.push(rowBg, lbl, btn, bTxt);
    });
  }

  makeButton(x, y, label, colorHex, cb) {
    const b = this.add.rectangle(x, y, 240, 42, colorHex).setStrokeStyle(2, 0xffffff).setInteractive({ useHandCursor: true });
    const t = this.add.text(x, y, label, {
      fontFamily: 'Courier New, monospace',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#06101f'
    }).setOrigin(0.5);
    b.on('pointerover', () => { b.setScale(1.04); t.setScale(1.04); });
    b.on('pointerout', () => { b.setScale(1); t.setScale(1); });
    b.on('pointerdown', cb);
  }
}
