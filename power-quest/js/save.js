// Persistent Save & Upgrade Progression Manager (localStorage)
window.PowerSave = (function () {
  const SAVE_KEY = 'power_quest_last_battery_v1';

  const DEFAULT_DATA = {
    hasStarted: false,
    unlockedLevel: 1,
    currentLevel: 1,
    crystals: 0,
    totalScore: 0,
    upgrades: {
      battery: 0, // +20 max battery per tier
      health: 0,  // +25 max HP per tier
      damage: 0,  // +6 weapon damage per tier
      ammo: 0,    // +4 mag & +12 max reserve per tier
      speed: 0    // +10% movement speed per tier
    },
    levelStats: {},
    settings: {
      musicVol: 0.4,
      sfxVol: 0.65
    }
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      return {
        ...cloneDefault(),
        ...parsed,
        upgrades: { ...cloneDefault().upgrades, ...(parsed.upgrades || {}) },
        settings: { ...cloneDefault().settings, ...(parsed.settings || {}) },
        levelStats: parsed.levelStats || {}
      };
    } catch (e) {
      return cloneDefault();
    }
  }

  function save(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function resetProgress() {
    const current = load();
    const fresh = cloneDefault();
    fresh.settings = current.settings;
    save(fresh);
    return fresh;
  }

  function getPlayerStats(data) {
    const u = (data || load()).upgrades;
    return {
      maxBattery: 100 + u.battery * 20,
      maxHealth: 100 + u.health * 25,
      damage: 16 + u.damage * 6,
      magSize: 12 + u.ammo * 4,
      startReserve: 36 + u.ammo * 12,
      maxReserve: 60 + u.ammo * 16,
      walkSpeed: Math.round(185 * (1 + u.speed * 0.1)),
      runSpeed: Math.round(285 * (1 + u.speed * 0.1))
    };
  }

  function getUpgradeCost(tier) {
    return 4 + tier * 4; // 4, 8, 12, 16, 20 crystals
  }

  return {
    load,
    save,
    resetProgress,
    getPlayerStats,
    getUpgradeCost
  };
})();
