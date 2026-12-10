// Main game engine for FISHING FANTASY

const SAVE_KEY = 'fishing_fantasy_save_v2';
try { localStorage.removeItem('fishing_fantasy_save_v1'); } catch {}
const CANVAS_W = 320;
const CANVAS_H = 180;
const WATER_Y = 95;
const CATCH_TIME_LIMIT = 5.0;

// --- Persistent Player State ---
function createDefaultState() {
  return {
    coins: 0,
    xp: 0,
    level: 1,
    currentLocation: 'fairy_pond',
    unlockedLocations: ['fairy_pond'],
    ownedRods: ['twig_rod'],
    equippedRod: 'twig_rod',
    baitCounts: { glow_worm: 0, starlight_lure: 0, phoenix_nectar: 0 },
    equippedBait: 'none',
    upgrades: {
      click_strength: 0,
      multi_click: 0,
      reel_speed: 0,
      crit_click: 0,
      auto_reel: 0
    },
    buffs: {}, // { [buffId]: expiresAtMs }
    basket: [], // array of { id, sellVal, quality }
    collection: {} // { [creatureId]: { count: number, highestLevel: number } }
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      baitCounts: { ...def.baitCounts, ...(parsed.baitCounts || {}) },
      upgrades: { ...def.upgrades, ...(parsed.upgrades || {}) },
      buffs: parsed.buffs || {},
      collection: parsed.collection || {},
      basket: Array.isArray(parsed.basket) ? parsed.basket : []
    };
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Could not save to localStorage', e);
  }
}

// --- DOM References ---
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const el = {
  locationBadge: document.getElementById('location-badge'),
  level: document.getElementById('hud-level'),
  xpText: document.getElementById('hud-xp-text'),
  xpFill: document.getElementById('hud-xp-fill'),
  coins: document.getElementById('hud-coins'),
  streakBox: document.getElementById('hud-streak-box'),
  streak: document.getElementById('hud-streak'),
  timerBox: document.getElementById('hud-timer-box'),
  hudTimer: document.getElementById('hud-timer'),
  hudPassiveRate: document.getElementById('hud-passive-rate'),
  viewportWrap: document.getElementById('viewport-wrap'),
  rodName: document.getElementById('hud-rod-name'),
  baitName: document.getElementById('hud-bait-name'),
  basketCount: document.getElementById('hud-basket-count'),
  buffsBox: document.getElementById('hud-buffs-box'),
  buffsText: document.getElementById('hud-buffs-text'),
  discoveryToast: document.getElementById('discovery-toast'),
  toastSprite: document.getElementById('toast-sprite'),
  toastBadge: document.getElementById('toast-badge'),
  toastTitle: document.getElementById('toast-title'),
  statusBanner: document.getElementById('status-banner'),
  btnCast: document.getElementById('btn-cast'),
  btnView: document.getElementById('btn-view'),
  btnSound: document.getElementById('btn-sound'),
  curtain: document.getElementById('transition-curtain'),
  // Minigame (Click-based catching)
  mgOverlay: document.getElementById('minigame-overlay'),
  clickCatchPanel: document.getElementById('click-catch-panel'),
  mgFishRarity: document.getElementById('mg-fish-rarity'),
  mgFishName: document.getElementById('mg-fish-name'),
  mgFishCanvas: document.getElementById('mg-fish-canvas'),
  mgPopups: document.getElementById('mg-popups'),
  mgTimerText: document.getElementById('mg-timer-text'),
  mgTimerFill: document.getElementById('mg-timer-fill'),
  mgPointsText: document.getElementById('mg-points-text'),
  mgProgress: document.getElementById('mg-progress-fill'),
  mgAutoBadge: document.getElementById('mg-auto-badge'),
  mgAutoRate: document.getElementById('mg-auto-rate'),
  btnReelClick: document.getElementById('btn-reel-click'),
  // Modals
  modalCatch: document.getElementById('modal-catch'),
  catchCardInner: document.getElementById('catch-card-inner'),
  catchRarity: document.getElementById('catch-rarity'),
  catchName: document.getElementById('catch-name'),
  catchCanvas: document.getElementById('catch-sprite-canvas'),
  catchDesc: document.getElementById('catch-desc'),
  catchXp: document.getElementById('catch-xp'),
  catchBonusCoins: document.getElementById('catch-bonus-coins'),
  catchSellPrice: document.getElementById('catch-sell-price'),
  catchSellBtnVal: document.getElementById('catch-sell-btn-val'),
  btnCatchSell: document.getElementById('btn-catch-sell'),
  btnCatchKeep: document.getElementById('btn-catch-keep'),
  // Collection
  modalCollection: document.getElementById('modal-collection'),
  collectionGrid: document.getElementById('collection-grid'),
  collectionProgress: document.getElementById('collection-progress-text'),
  // Shop
  modalShop: document.getElementById('modal-shop'),
  shopCoins: document.getElementById('shop-coins'),
  shopLevel: document.getElementById('shop-level'),
  shopList: document.getElementById('shop-list'),
  // Travel
  modalTravel: document.getElementById('modal-travel'),
  travelList: document.getElementById('travel-list'),
  // Levels
  modalLevels: document.getElementById('modal-levels'),
  levelsSummarySub: document.getElementById('levels-summary-sub'),
  levelsFishList: document.getElementById('levels-fish-list'),
  // Voices
  modalVoices: document.getElementById('modal-voices'),
  voicesStatusSub: document.getElementById('voices-status-sub'),
  voicesList: document.getElementById('voices-list'),
  // Basket
  modalBasket: document.getElementById('modal-basket'),
  basketList: document.getElementById('basket-list'),
  basketTotalValue: document.getElementById('basket-total-value'),
  btnSellAll: document.getElementById('btn-sell-all')
};

// --- Fishing & World Runtime State ---
const runtime = {
  time: 0,
  phase: 'idle', // idle | casting | waiting | bite | reeling | jumping
  viewMode: 'top', // 'top' | 'side'
  castStartX: 82,
  castStartY: 54,
  targetX: 205,
  targetY: 90,
  bobberX: 205,
  bobberY: WATER_Y,
  castProgress: 0,
  waitTimer: 0,
  biteTimer: 0,
  hookedCreature: null,
  lastCaughtCreature: null,
  // Click-based catching runtime
  catchMaxPoints: 15,
  catchRemaining: 15,
  catchTimer: CATCH_TIME_LIMIT,
  lastClickMs: 0,
  autoTickAccum: 0,
  streak: 0,
  passiveAccum: 0,
  treasureBubble: null,
  treasureSpawnTimer: 6,
  // Jump animation
  jumpTimer: 0,
  jumpDuration: 0.95,
  screenFlash: 0,
  screenFlashColor: '#fff',
  // Scene entities
  ambientParticles: [],
  ripples: [],
  splashes: [],
  swimmers: [],
  shopTab: 'rods'
};

function initSwimmers() {
  const loc = LOCATION_BY_ID[state.currentLocation];
  const pr = loc.pondRect || { x: 58, y: 18, w: 244, h: 144 };
  const minX = Math.max(78, pr.x + 14);
  const maxX = pr.x + pr.w - 14;
  const minY = pr.y + 14;
  const maxY = pr.y + pr.h - 14;
  runtime.swimmers = [];
  for (let i = 0; i < 6; i++) {
    const cid = loc.creatures[i % loc.creatures.length];
    const c = CREATURE_BY_ID[cid];
    const dir = Math.random() < 0.5 ? 1 : -1;
    const baseY = runtime.viewMode === 'top'
      ? minY + Math.random() * Math.max(10, maxY - minY)
      : WATER_Y + 14 + Math.random() * 54;
    runtime.swimmers.push({
      id: cid,
      x: minX + Math.random() * Math.max(10, maxX - minX),
      baseY,
      y: baseY,
      dir,
      vy: (Math.random() - 0.5) * 14,
      speed: (c.swimSpeed * 0.35) * (0.8 + Math.random() * 0.4),
      phase: Math.random() * Math.PI * 2,
      isSecret: Boolean(c.isSpecial)
    });
  }
}

function initAmbient() {
  runtime.ambientParticles = [];
  for (let i = 0; i < 28; i++) {
    runtime.ambientParticles.push({
      x: Math.random() * CANVAS_W,
      y: Math.random() * (WATER_Y - 4),
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 0.5) * 8,
      size: Math.random() < 0.7 ? 1 : 2,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function isBuffActive(id) {
  return (state.buffs[id] || 0) > Date.now();
}

function getBuffRemainingSec(id) {
  return Math.max(0, Math.ceil(((state.buffs[id] || 0) - Date.now()) / 1000));
}

function formatMMSS(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function updateBuffHUD() {
  const icons = {
    buff_luck: '🍀',
    buff_strength: '💪',
    buff_multi: '⚡',
    buff_coins: '🪙'
  };
  const parts = [];
  for (const b of BUFF_ITEMS) {
    const rem = getBuffRemainingSec(b.id);
    if (rem > 0) parts.push(`${icons[b.id]}${formatMMSS(rem)}`);
  }
  if (parts.length > 0) {
    el.buffsBox.classList.remove('hidden');
    el.buffsText.textContent = parts.join(' ');
  } else {
    el.buffsBox.classList.add('hidden');
  }
}

// --- HUD & UI Updates ---
function updateHUD() {
  const loc = LOCATION_BY_ID[state.currentLocation];
  const rod = ROD_BY_ID[state.equippedRod] || RODS[0];
  const bait = BAIT_BY_ID[state.equippedBait] || BAITS[0];
  const needed = xpForLevel(state.level);
  const pct = Math.min(100, Math.floor((state.xp / needed) * 100));

  el.locationBadge.textContent = loc.name;
  el.level.textContent = state.level;
  el.xpText.textContent = `${state.xp} / ${needed} XP`;
  el.xpFill.style.width = `${pct}%`;
  el.coins.textContent = state.coins.toLocaleString();
  const coinMult = isBuffActive('buff_coins') ? 2 : 1;
  const passiveRate = getPassiveIncomePerSec(state.level, loc) * coinMult;
  el.hudPassiveRate.textContent = `+${passiveRate}/s`;
  if (runtime.streak >= 2) {
    el.streakBox.classList.remove('hidden');
    el.streak.textContent = `x${runtime.streak}`;
  } else {
    el.streakBox.classList.add('hidden');
  }
  el.rodName.textContent = rod.name;
  if (state.equippedBait !== 'none' && (state.baitCounts[state.equippedBait] || 0) > 0) {
    el.baitName.textContent = `${bait.name.split(' (')[0]} (${state.baitCounts[state.equippedBait]})`;
  } else {
    el.baitName.textContent = 'No Bait';
  }
  el.basketCount.textContent = state.basket.length;
  updateBuffHUD();
}

function setBanner(html) {
  el.statusBanner.innerHTML = html;
}

function updateCastButton() {
  el.btnCast.classList.remove('bite-ready');
  if (runtime.phase === 'idle') {
    el.btnCast.disabled = false;
    el.btnCast.textContent = 'CAST LINE';
  } else if (runtime.phase === 'casting' || runtime.phase === 'jumping') {
    el.btnCast.disabled = true;
    el.btnCast.textContent = 'CASTING...';
  } else if (runtime.phase === 'waiting') {
    el.btnCast.disabled = false;
    el.btnCast.textContent = 'PULL BACK';
  } else if (runtime.phase === 'bite') {
    el.btnCast.disabled = false;
    el.btnCast.textContent = 'REEL IN!';
    el.btnCast.classList.add('bite-ready');
  } else if (runtime.phase === 'reeling') {
    el.btnCast.disabled = true;
    el.btnCast.textContent = 'REELING...';
  }
}

// --- Creature Selection & Fishing Logic ---
function pickCreatureForLocation() {
  const loc = LOCATION_BY_ID[state.currentLocation];
  // 0.5% chance per cast for this pond's unique Hidden/Secret fish!
  const hiddenFish = HIDDEN_BY_POND[state.currentLocation];
  if (hiddenFish && Math.random() < 0.005) {
    return hiddenFish;
  }

  const rod = ROD_BY_ID[state.equippedRod] || RODS[0];
  const baitId = (state.equippedBait !== 'none' && (state.baitCounts[state.equippedBait] || 0) > 0)
    ? state.equippedBait
    : 'none';
  const bait = BAIT_BY_ID[baitId];
  const luck = rod.luckBonus + bait.luckBonus + (isBuffActive('buff_luck') ? 0.5 : 0);

  const pool = loc.creatures.map((cid) => {
    const c = CREATURE_BY_ID[cid];
    const entry = state.collection[cid];
    const fishLv = getFishMasteryLevel(entry ? entry.count : 0);
    return { creature: c, weight: getFishEncounterWeight(c, fishLv, luck, loc) };
  });

  const total = pool.reduce((sum, item) => sum + item.weight, 0);
  let r = Math.random() * total;
  for (const item of pool) {
    r -= item.weight;
    if (r <= 0) return item.creature;
  }
  return pool[0].creature;
}

function getEffectiveCatchPoints(c, loc) {
  const entry = state.collection[c.id];
  const fishLv = getFishMasteryLevel(entry ? entry.count : 0);
  const fishDiscount = Math.min(0.25, (fishLv - 1) * 0.025);
  return Math.max(12, Math.round(c.catchPoints * (1 - fishDiscount)));
}

function consumeBaitIfEquipped() {
  if (state.equippedBait !== 'none') {
    const count = state.baitCounts[state.equippedBait] || 0;
    if (count > 0) {
      state.baitCounts[state.equippedBait] = count - 1;
      if (state.baitCounts[state.equippedBait] <= 0) {
        state.equippedBait = 'none';
      }
      saveState();
      updateHUD();
    } else {
      state.equippedBait = 'none';
    }
  }
}

function startCast(targetX = null, targetY = null) {
  if (runtime.phase !== 'idle') return;
  const loc = LOCATION_BY_ID[state.currentLocation];
  const pr = loc.pondRect || { x: 58, y: 18, w: 244, h: 144 };
  const minX = Math.max(78, pr.x + 12);
  const maxX = pr.x + pr.w - 12;
  const minY = pr.y + 10;
  const maxY = pr.y + pr.h - 10;

  const x = targetX !== null
    ? Math.max(minX, Math.min(maxX, targetX))
    : minX + Math.random() * (maxX - minX);
  const y = runtime.viewMode === 'top'
    ? (targetY !== null ? Math.max(minY, Math.min(maxY, targetY)) : minY + Math.random() * (maxY - minY))
    : WATER_Y;

  runtime.targetX = x;
  runtime.targetY = y;
  runtime.phase = 'casting';
  runtime.castProgress = 0;
  runtime.hookedCreature = pickCreatureForLocation();
  SFX.playCast();
  setBanner('Casting line...');
  updateCastButton();
}

function beginWaiting() {
  runtime.phase = 'waiting';
  runtime.bobberX = runtime.targetX;
  runtime.bobberY = runtime.viewMode === 'top' ? runtime.targetY : WATER_Y;
  spawnSplash(runtime.bobberX, runtime.bobberY, 10);
  spawnRipple(runtime.bobberX, runtime.bobberY);
  SFX.playSplash();

  const rod = ROD_BY_ID[state.equippedRod] || RODS[0];
  const baitId = (state.equippedBait !== 'none' && (state.baitCounts[state.equippedBait] || 0) > 0)
    ? state.equippedBait
    : 'none';
  const bait = BAIT_BY_ID[baitId];
  const speedMult = rod.biteSpeedMult * bait.biteSpeedMult;

  const c = runtime.hookedCreature;
  const baseWait = c.biteMin + Math.random() * (c.biteMax - c.biteMin);
  runtime.waitTimer = Math.max(0.65, baseWait / speedMult);

  setBanner('Waiting for a bite...');
  updateCastButton();
}

function triggerBite() {
  runtime.phase = 'bite';
  runtime.biteTimer = 2.8;
  const by = runtime.viewMode === 'top' ? runtime.targetY : WATER_Y;
  spawnSplash(runtime.bobberX, by, 14);
  spawnRipple(runtime.bobberX, by);
  SFX.playBite();
  setBanner('<strong>BITE!</strong> Click <strong>REEL IN!</strong> or press <strong>SPACE</strong>!');
  updateCastButton();
}

function getUpgradeLevel(id) {
  return state.upgrades[id] || 0;
}

function getUpgradeValue(id) {
  const upg = UPGRADE_BY_ID[id];
  const idx = Math.min(upg.levels.length - 1, Math.max(0, getUpgradeLevel(id)));
  return upg.levels[idx];
}

function spawnMgPopup(text, cls = '') {
  const node = document.createElement('div');
  node.className = `mg-float-num ${cls}`;
  node.textContent = text;
  const jitter = (Math.random() - 0.5) * 34;
  node.style.left = `calc(50% + ${jitter}px)`;
  el.mgPopups.appendChild(node);
  setTimeout(() => node.remove(), 650);
}

function syncCatchUI() {
  const rem = Math.max(0, Math.ceil(runtime.catchRemaining));
  const max = runtime.catchMaxPoints;
  const pct = Math.min(100, Math.max(0, ((max - runtime.catchRemaining) / max) * 100));
  el.mgPointsText.textContent = `${rem} / ${max}`;
  el.mgProgress.style.width = `${pct.toFixed(1)}%`;
}

function applyCatchDamage(amount, isCrit = false, isAuto = false) {
  if (runtime.phase !== 'reeling') return;
  runtime.catchRemaining = Math.max(0, runtime.catchRemaining - amount);
  syncCatchUI();

  if (isAuto) {
    spawnMgPopup(`+${amount} AUTO`, 'is-auto');
  } else if (isCrit) {
    spawnMgPopup(`CRIT! +${amount}`, 'is-crit');
    el.clickCatchPanel.classList.add('crit-flash');
    setTimeout(() => el.clickCatchPanel.classList.remove('crit-flash'), 160);
  } else {
    spawnMgPopup(`+${amount}`);
  }

  if (!isAuto) {
    el.clickCatchPanel.classList.add('hit-shake');
    setTimeout(() => el.clickCatchPanel.classList.remove('hit-shake'), 75);
    spawnSplash(runtime.bobberX, WATER_Y, isCrit ? 10 : 4);
    SFX.playReelTick();
  }

  if (runtime.catchRemaining <= 0) {
    finishCatchSuccess();
  }
}

function performReelClick() {
  if (runtime.phase !== 'reeling') return;
  const now = performance.now();
  const cooldownMs = getUpgradeValue('reel_speed');
  if (now - runtime.lastClickMs < cooldownMs) return;
  runtime.lastClickMs = now;

  const strength = getUpgradeValue('click_strength') + (isBuffActive('buff_strength') ? 4 : 0);
  const multi = getUpgradeValue('multi_click') + (isBuffActive('buff_multi') ? 1 : 0);
  const crit = getUpgradeValue('crit_click');
  const isCrit = Math.random() < crit.chance;
  const totalDamage = Math.round(strength * multi * (isCrit ? crit.mult : 1));

  applyCatchDamage(totalDamage, isCrit, false);
}

function clearLowTimeVisuals() {
  el.timerBox.classList.remove('low-time');
  el.viewportWrap.classList.remove('low-time-bg');
  el.clickCatchPanel.classList.remove('low-time-panel');
  el.mgTimerText.classList.remove('urgent');
  el.hudTimer.textContent = `${CATCH_TIME_LIMIT.toFixed(1)}s`;
}

function startReeling() {
  if (runtime.phase !== 'bite') return;
  consumeBaitIfEquipped();

  const c = runtime.hookedCreature;
  const loc = LOCATION_BY_ID[state.currentLocation];
  const pts = getEffectiveCatchPoints(c, loc);
  const entry = state.collection[c.id];
  const masteryLv = getFishMasteryLevel(entry ? entry.count : 0);

  runtime.phase = 'reeling';
  runtime.catchMaxPoints = pts;
  runtime.catchRemaining = pts;
  runtime.catchTimer = CATCH_TIME_LIMIT;
  runtime.lastClickMs = 0;
  runtime.autoTickAccum = 0;

  clearLowTimeVisuals();
  el.mgTimerText.textContent = `${CATCH_TIME_LIMIT.toFixed(1)}s`;
  el.mgTimerFill.style.width = '100%';

  el.mgPopups.innerHTML = '';
  el.mgFishRarity.className = `catch-rarity-tag tag-${c.rarity}`;
  el.mgFishRarity.textContent = `${c.rarity.toUpperCase()} • FISH LV.${masteryLv}`;
  el.mgFishName.textContent = c.name;

  const fctx = el.mgFishCanvas.getContext('2d');
  fctx.imageSmoothingEnabled = false;
  fctx.clearRect(0, 0, 64, 64);
  fctx.drawImage(getCreatureSprite(c.id, 0, false), 4, 4, 56, 56);

  const autoRate = getUpgradeValue('auto_reel');
  if (autoRate > 0) {
    el.mgAutoRate.textContent = autoRate;
    el.mgAutoBadge.classList.remove('hidden');
  } else {
    el.mgAutoBadge.classList.add('hidden');
  }

  syncCatchUI();
  el.mgOverlay.classList.remove('hidden');
  SFX.speakFishName(c.name, c.id);
  setBanner(`Hooked <strong>${c.name}</strong>! Click <strong>REEL IN!</strong> to catch it!`);
  updateCastButton();
}

function grantRandomFishingBuff() {
  const b = BUFF_ITEMS[Math.floor(Math.random() * BUFF_ITEMS.length)];
  const baseTime = Math.max(Date.now(), state.buffs[b.id] || 0);
  state.buffs[b.id] = baseTime + b.durationSec * 1000;
  SFX.playNewDiscovery();
  saveState();
  updateHUD();
  return b;
}

function showDiscoveryToast(c, badgeText, isSecret = false) {
  el.toastBadge.textContent = badgeText;
  el.toastTitle.textContent = c.name;
  el.discoveryToast.classList.toggle('is-secret', isSecret);
  const tctx = el.toastSprite.getContext('2d');
  tctx.imageSmoothingEnabled = false;
  tctx.clearRect(0, 0, 44, 44);
  tctx.drawImage(getCreatureSprite(c.id, 0, false), 2, 2, 40, 40);
  el.discoveryToast.classList.remove('hidden');
  clearTimeout(runtime.toastTimeout);
  runtime.toastTimeout = setTimeout(() => {
    el.discoveryToast.classList.add('hidden');
  }, 3200);
}

function finishCatchSuccess() {
  el.mgOverlay.classList.add('hidden');
  clearLowTimeVisuals();
  const c = runtime.hookedCreature;
  const loc = LOCATION_BY_ID[state.currentLocation];
  const isNewDiscovery = !state.collection[c.id];
  const isSecret = c.rarity === 'Secret';
  const isSpecialCatch = Boolean(c.isSpecial);

  runtime.phase = 'jumping';
  runtime.jumpTimer = 0;
  runtime.lastCaughtCreature = c;
  spawnSplash(runtime.bobberX, WATER_Y, isSpecialCatch ? 32 : 20);

  if (isSpecialCatch) {
    SFX.playSecret();
    runtime.screenFlash = 1.0;
    runtime.screenFlashColor = '#7df9ff';
    spawnRipple(runtime.bobberX, runtime.viewMode === 'top' ? runtime.targetY : WATER_Y);
  } else if (isSecret) {
    SFX.playSecret();
    runtime.screenFlash = 1.0;
    runtime.screenFlashColor = '#7df9ff';
  } else if (c.rarity === 'Legendary') {
    SFX.playCatch('Legendary');
    runtime.screenFlash = 1.0;
    runtime.screenFlashColor = '#ffcf4d';
  } else if (isNewDiscovery) {
    SFX.playNewDiscovery();
    runtime.screenFlash = 0.7;
    runtime.screenFlashColor = '#ffe680';
  } else {
    SFX.playCatch(c.rarity);
    if (c.rarity === 'Epic') {
      runtime.screenFlash = 0.65;
      runtime.screenFlashColor = '#c46bff';
    } else if (c.rarity === 'Rare') {
      runtime.screenFlash = 0.4;
      runtime.screenFlashColor = '#4da6ff';
    }
  }

  // Rewards (with Catch Streak bonus up to +50%)
  runtime.streak += 1;
  const streakBonus = 1 + Math.min(0.5, (runtime.streak - 1) * 0.1);
  const coinBuffMult = isBuffActive('buff_coins') ? 2 : 1;
  const xpGain = Math.round(c.xp * loc.rewardMult * streakBonus);
  const bonusCoins = Math.round(c.catchBonus * loc.rewardMult * streakBonus * coinBuffMult);
  state.xp += xpGain;
  state.coins += bonusCoins;

  let leveledUp = false;
  while (state.xp >= xpForLevel(state.level)) {
    state.xp -= xpForLevel(state.level);
    state.level += 1;
    leveledUp = true;
  }
  if (leveledUp) {
    SFX.playLevelUp();
  }

  // Update collection & Fish Mastery
  const entry = state.collection[c.id] || { count: 0, highestLevel: 0 };
  entry.count += 1;
  entry.highestLevel = Math.max(entry.highestLevel, state.level);
  state.collection[c.id] = entry;

  // Roll caught quality using THIS fish's own Fish Level and send straight to Basket!
  const fishLv = getFishMasteryLevel(entry.count);
  const quality = isSecret ? 'Secret' : rollFishQuality(fishLv);
  const masteryBonus = 1 + (fishLv - 1) * 0.05;
  const sellVal = Math.round(c.sellPrice * loc.rewardMult * masteryBonus * QUALITY_SELL_MULT[quality] * coinBuffMult);
  state.basket.push({ id: c.id, sellVal, quality });

  saveState();
  updateHUD();
  updateCastButton();

  // 0.5% chance on any catch to fish up a rare 5-Minute Booster!
  let foundBuff = null;
  if (Math.random() < 0.005) {
    foundBuff = grantRandomFishingBuff();
  }

  if (isSpecialCatch) {
    showDiscoveryToast(c, '🦁 POND 1 SPECIAL WHITE LION!', true);
  } else if (isSecret) {
    showDiscoveryToast(c, '0.5% HIDDEN POND SPIRIT!', true);
  } else if (c.rarity === 'Legendary' || quality === 'Legendary') {
    showDiscoveryToast(c, 'LEGENDARY CATCH!', false);
  } else if (isNewDiscovery) {
    showDiscoveryToast(c, 'NEW DISCOVERY!', false);
  } else if (foundBuff) {
    showDiscoveryToast(c, `5-MIN BOOSTER: ${foundBuff.effectLabel}!`, true);
  }

  SFX.speakFishName(`Caught ${c.name}`, c.id);

  const buffMsg = foundBuff ? ` • 🎁 Found <strong>${foundBuff.name}</strong>!` : '';
  setBanner(`Caught <strong>${c.name}</strong> (${quality} • Fish Lv.${fishLv})! +${xpGain} XP, +${bonusCoins} Coins → Basket!${buffMsg}`);

  setTimeout(() => {
    runtime.phase = 'idle';
    updateCastButton();
  }, 850);
}

function failCatch(reason = 'The creature escaped!') {
  el.mgOverlay.classList.add('hidden');
  clearLowTimeVisuals();
  runtime.phase = 'idle';
  runtime.hookedCreature = null;
  runtime.streak = 0;
  updateHUD();
  spawnSplash(runtime.bobberX, WATER_Y, 8);
  SFX.playEscape();
  setBanner(`${reason} Cast again to try once more!`);
  updateCastButton();
}

// --- Visual Particle Helpers ---
function spawnRipple(x, y) {
  runtime.ripples.push({ x, y, r: 2, maxR: 16, alpha: 0.9 });
}

function spawnSplash(x, y, count = 10) {
  for (let i = 0; i < count; i++) {
    runtime.splashes.push({
      x: x + (Math.random() - 0.5) * 8,
      y,
      vx: (Math.random() - 0.5) * 55,
      vy: -25 - Math.random() * 48,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7
    });
  }
}

// --- Update Loop ---
let lastTime = performance.now();

function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  runtime.time += dt;

  updateWorld(dt);
  renderScene();
  requestAnimationFrame(tick);
}

function updateWorld(dt) {
  // Passive Pond Income based on Player Level & Current Pond/Map
  const curLoc = LOCATION_BY_ID[state.currentLocation];
  const passiveMult = isBuffActive('buff_coins') ? 2 : 1;
  runtime.passiveAccum += getPassiveIncomePerSec(state.level, curLoc) * passiveMult * dt;
  if (runtime.passiveAccum >= 1) {
    const whole = Math.floor(runtime.passiveAccum);
    runtime.passiveAccum -= whole;
    state.coins += whole;
    el.coins.textContent = state.coins.toLocaleString();
    saveState();
  }
  updateBuffHUD();

  // Ambient particles
  for (const p of runtime.ambientParticles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (LOCATION_BY_ID[state.currentLocation].theme.ambientType === 'snow') {
      p.y += 18 * dt;
    } else if (LOCATION_BY_ID[state.currentLocation].theme.ambientType === 'embers') {
      p.y -= 16 * dt;
    }
    if (p.x < 0) p.x = CANVAS_W;
    if (p.x > CANVAS_W) p.x = 0;
    if (p.y < 0) p.y = WATER_Y - 4;
    if (p.y > WATER_Y - 2) p.y = 2;
  }

  // Swimmers (strictly bounded inside current pondRect)
  const pr = curLoc.pondRect || { x: 58, y: 18, w: 244, h: 144 };
  const sMinX = Math.max(78, pr.x + 14);
  const sMaxX = pr.x + pr.w - 14;
  const sMinY = pr.y + 14;
  const sMaxY = pr.y + pr.h - 14;

  for (const s of runtime.swimmers) {
    s.x += s.dir * s.speed * dt;
    s.phase += dt * 3;
    if (runtime.viewMode === 'top') {
      s.baseY += (s.vy || 0) * dt;
      if (s.baseY < sMinY) { s.baseY = sMinY; s.vy = Math.abs(s.vy || 8); }
      if (s.baseY > sMaxY) { s.baseY = sMaxY; s.vy = -Math.abs(s.vy || 8); }
      s.y = Math.max(pr.y + 11, Math.min(pr.y + pr.h - 11, s.baseY + Math.sin(s.phase) * 2));
    } else {
      s.y = s.baseY + Math.sin(s.phase) * 3;
    }
    if (s.x < sMinX) {
      s.x = sMinX;
      s.dir = 1;
    } else if (s.x > sMaxX) {
      s.x = sMaxX;
      s.dir = -1;
    }
  }

  // Ripples
  for (let i = runtime.ripples.length - 1; i >= 0; i--) {
    const r = runtime.ripples[i];
    r.r += 18 * dt;
    r.alpha -= 1.0 * dt;
    if (r.alpha <= 0 || r.r >= r.maxR) runtime.ripples.splice(i, 1);
  }

  // Splashes
  for (let i = runtime.splashes.length - 1; i >= 0; i--) {
    const sp = runtime.splashes[i];
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 150 * dt;
    sp.life -= dt;
    if (sp.life <= 0) runtime.splashes.splice(i, 1);
  }

  if (runtime.screenFlash > 0) {
    runtime.screenFlash = Math.max(0, runtime.screenFlash - dt * 1.8);
  }

  // Floating golden treasure bubble
  if (!runtime.treasureBubble) {
    runtime.treasureSpawnTimer -= dt;
    if (runtime.treasureSpawnTimer <= 0) {
      const ty = runtime.viewMode === 'top'
        ? (pr.y + 16) + Math.random() * Math.max(10, pr.h - 32)
        : WATER_Y - 2;
      runtime.treasureBubble = {
        x: (pr.x + 20) + Math.random() * Math.max(10, pr.w - 40),
        baseY: ty,
        y: ty,
        phase: Math.random() * Math.PI * 2,
        life: 8.5
      };
      runtime.treasureSpawnTimer = 10 + Math.random() * 8;
    }
  } else {
    runtime.treasureBubble.phase += dt * 4;
    runtime.treasureBubble.x += Math.sin(runtime.treasureBubble.phase * 0.5) * 6 * dt;
    runtime.treasureBubble.y = runtime.treasureBubble.baseY + Math.sin(runtime.treasureBubble.phase) * 2;
    runtime.treasureBubble.life -= dt;
    if (runtime.treasureBubble.life <= 0) {
      runtime.treasureBubble = null;
    }
  }

  // Fishing State Machine
  const waterTargetY = runtime.viewMode === 'top' ? runtime.targetY : WATER_Y;
  if (runtime.phase === 'casting') {
    runtime.castProgress += dt * 2.6;
    if (runtime.castProgress >= 1) {
      beginWaiting();
    } else {
      const t = runtime.castProgress;
      runtime.bobberX = runtime.castStartX + (runtime.targetX - runtime.castStartX) * t;
      const arc = Math.sin(t * Math.PI) * 34;
      runtime.bobberY = runtime.castStartY + (waterTargetY - runtime.castStartY) * t - arc;
    }
  } else if (runtime.phase === 'waiting') {
    runtime.bobberY = waterTargetY + Math.sin(runtime.time * 4.2) * 1.5;
    if (Math.random() < dt * 1.1) {
      spawnRipple(runtime.bobberX, waterTargetY);
    }
    runtime.waitTimer -= dt;
    if (runtime.waitTimer <= 0) {
      triggerBite();
    }
  } else if (runtime.phase === 'bite') {
    runtime.bobberY = waterTargetY + 3 + Math.sin(runtime.time * 22) * 1.5;
    runtime.biteTimer -= dt;
    if (runtime.biteTimer <= 0) {
      failCatch('Too slow! The fish slipped away.');
    }
  } else if (runtime.phase === 'reeling') {
    updateMinigame(dt);
  } else if (runtime.phase === 'jumping') {
    runtime.jumpTimer += dt;
  }
}

function updateMinigame(dt) {
  runtime.catchTimer -= dt;
  const clamped = Math.max(0, runtime.catchTimer);
  const timeStr = `${clamped.toFixed(1)}s`;
  el.hudTimer.textContent = timeStr;
  el.mgTimerFill.style.width = `${((clamped / CATCH_TIME_LIMIT) * 100).toFixed(1)}%`;

  if (clamped <= 2.0) {
    el.mgTimerText.textContent = `HURRY! ${timeStr}`;
    el.mgTimerText.classList.add('urgent');
    el.timerBox.classList.add('low-time');
    el.viewportWrap.classList.add('low-time-bg');
    el.clickCatchPanel.classList.add('low-time-panel');
  } else {
    el.mgTimerText.textContent = timeStr;
  }

  if (runtime.catchTimer <= 0) {
    failCatch("Time's up! The creature swam away!");
    return;
  }

  const autoRate = getUpgradeValue('auto_reel');
  if (autoRate > 0) {
    runtime.autoTickAccum += dt;
    if (runtime.autoTickAccum >= 1.0) {
      runtime.autoTickAccum -= 1.0;
      applyCatchDamage(autoRate, false, true);
    }
  }
}

// --- Pixel-Art Scene Renderer ---
function renderScene() {
  if (runtime.viewMode === 'top') {
    renderTopDownScene();
    return;
  }
  const loc = LOCATION_BY_ID[state.currentLocation];
  const th = loc.theme;

  // Sky gradient bands (pixel-art style)
  const skyBands = 6;
  const bandH = Math.ceil(WATER_Y / skyBands);
  for (let i = 0; i < skyBands; i++) {
    ctx.fillStyle = lerpColor(th.skyTop, th.skyBottom, i / (skyBands - 1));
    ctx.fillRect(0, i * bandH, CANVAS_W, bandH);
  }

  // Location-specific sky & background details
  drawLocationBackground(loc);

  // Ambient particles (fireflies / pollen / spores / snow / embers)
  drawAmbientParticles(th.ambientType);

  // Water body
  const waterGrad = ctx.createLinearGradient(0, WATER_Y, 0, CANVAS_H);
  waterGrad.addColorStop(0, th.waterTop);
  waterGrad.addColorStop(1, th.waterBottom);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, WATER_Y, CANVAS_W, CANVAS_H - WATER_Y);

  // Underwater rocks & plants
  drawUnderwaterDecor(loc);

  // Swimming creatures underwater
  const animFrame = Math.floor(runtime.time * 4) % 2;
  for (const s of runtime.swimmers) {
    const sprite = getCreatureSprite(s.id, animFrame, false);
    ctx.save();
    if (s.isSecret) {
      const auraAlpha = 0.25 + 0.2 * Math.sin(runtime.time * 6);
      ctx.fillStyle = `rgba(125, 249, 255, ${auraAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(Math.round(s.x), Math.round(s.y), 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.72 + 0.25 * Math.sin(runtime.time * 8);
    } else {
      ctx.globalAlpha = 0.85;
    }
    ctx.translate(Math.round(s.x), Math.round(s.y));
    if (s.dir < 0) {
      ctx.scale(-1, 1);
      ctx.drawImage(sprite, -8, -8);
    } else {
      ctx.drawImage(sprite, -8, -8);
    }
    ctx.restore();
  }

  // Animated water surface waves
  for (let x = 0; x < CANVAS_W; x += 8) {
    const waveY = WATER_Y + Math.round(Math.sin(runtime.time * 3 + x * 0.12));
    ctx.fillStyle = th.waterSurface;
    ctx.fillRect(x, waveY, 6, 1);
  }

  // Shore bank & wooden dock (left side — NO player character!)
  drawShoreAndDock(th);

  // Ripples
  for (const r of runtime.ripples) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.alpha).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(Math.round(r.x), Math.round(r.y + 1), Math.round(r.r), Math.max(1, Math.round(r.r * 0.32)), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Fishing Rod, Character, Line & Bobber
  drawRodAndLine();

  // Floating Golden Treasure Bubble
  if (runtime.treasureBubble) {
    const tb = runtime.treasureBubble;
    const tx = Math.round(tb.x);
    const ty = Math.round(tb.y);
    ctx.fillStyle = 'rgba(255, 220, 80, 0.35)';
    ctx.fillRect(tx - 4, ty - 4, 9, 9);
    ctx.fillStyle = '#ffd447';
    ctx.fillRect(tx - 3, ty - 3, 7, 7);
    ctx.fillStyle = '#fff9cc';
    ctx.fillRect(tx - 2, ty - 2, 2, 2);
  }

  // Splashes
  ctx.fillStyle = '#e8fbff';
  for (const sp of runtime.splashes) {
    ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 2, 2);
  }

  // Jumping caught creature
  if (runtime.phase === 'jumping' && runtime.lastCaughtCreature) {
    const t = Math.min(1, runtime.jumpTimer / runtime.jumpDuration);
    const jx = runtime.bobberX + (90 - runtime.bobberX) * t * 0.45;
    const jy = WATER_Y - Math.sin(t * Math.PI) * 56;
    const sprite = getCreatureSprite(runtime.lastCaughtCreature.id, animFrame, false);
    ctx.drawImage(sprite, Math.round(jx - 12), Math.round(jy - 12), 24, 24);
  }

  // Screen flash for Rare/Epic/Legendary
  if (runtime.screenFlash > 0) {
    ctx.save();
    ctx.globalAlpha = runtime.screenFlash * 0.45;
    ctx.fillStyle = runtime.screenFlashColor;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();
  }
}

function renderTopDownScene() {
  const loc = LOCATION_BY_ID[state.currentLocation];
  const th = loc.theme;
  const animFrame = Math.floor(runtime.time * 4) % 2;

  // Surrounding terrain / grass / snow / rock seen from above
  ctx.fillStyle = th.bankColor;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = th.bankTop;
  ctx.fillRect(6, 6, CANVAS_W - 12, CANVAS_H - 12);

  // Top-down pond water basin (reshaped per location!)
  const pr = loc.pondRect || { x: 58, y: 18, w: 244, h: 144 };
  ctx.fillStyle = th.waterSurface;
  ctx.fillRect(pr.x - 4, pr.y - 4, pr.w + 8, pr.h + 8);
  const pondGrad = ctx.createRadialGradient(
    pr.x + pr.w / 2, pr.y + pr.h / 2, 16,
    pr.x + pr.w / 2, pr.y + pr.h / 2, Math.max(pr.w, pr.h) * 0.65
  );
  pondGrad.addColorStop(0, th.waterTop);
  pondGrad.addColorStop(1, th.waterBottom);
  ctx.fillStyle = pondGrad;
  ctx.fillRect(pr.x, pr.y, pr.w, pr.h);

  // Subtle animated shimmer lines across the pond surface
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  for (let row = 0; row < 4; row++) {
    const sy = pr.y + 12 + row * Math.max(18, Math.floor((pr.h - 24) / 4));
    const sx = pr.x + 14 + ((Math.floor(runtime.time * 12) + row * 41) % Math.max(20, pr.w - 40));
    ctx.fillRect(sx, sy, 14, 1);
  }

  // Pixel-art Rocks around & inside each pond
  if (loc.rocks) {
    for (const [rx, ry, rw, rh] of loc.rocks) {
      ctx.fillStyle = '#3a3f54';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.fillStyle = '#5c6482';
      ctx.fillRect(rx + 1, ry + 1, rw - 3, rh - 3);
      ctx.fillStyle = '#8b95b8';
      ctx.fillRect(rx + 2, ry + 2, Math.max(2, rw - 7), 2);
    }
  }

  // Location-specific overhead pond props (lily pads / honeycombs / ice / magma rocks)
  const propColor = loc.id === 'honey_valley' ? '#ffbe2e' :
    loc.id === 'shadow_swamp' ? '#6a3093' :
    loc.id === 'frozen_lake' ? '#d7f3ff' :
    loc.id === 'dragons_abyss' ? '#ff5c33' : '#45b864';
  [[95, 36], [265, 42], [250, 136], [115, 142]].forEach(([pxX, pxY]) => {
    ctx.fillStyle = propColor;
    ctx.fillRect(pxX, pxY, 10, 8);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(pxX + 2, pxY + 2, 4, 2);
  });

  // Overhead trees on the shore
  [[18, 20], [16, 134], [298, 12], [296, 148]].forEach(([tx, ty]) => {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(tx + 2, ty + 2, 16, 16);
    ctx.fillStyle = th.bankColor;
    ctx.fillRect(tx, ty, 16, 16);
    ctx.fillStyle = th.waterSurface;
    ctx.fillRect(tx + 4, ty + 4, 8, 8);
  });

  // Swimming creatures seen from above inside the pond
  for (const s of runtime.swimmers) {
    const sprite = getCreatureSprite(s.id, animFrame, false);
    ctx.save();
    if (s.isSecret) {
      const auraAlpha = 0.25 + 0.2 * Math.sin(runtime.time * 6);
      ctx.fillStyle = `rgba(125, 249, 255, ${auraAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(Math.round(s.x), Math.round(s.y), 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.72 + 0.25 * Math.sin(runtime.time * 8);
    } else {
      ctx.globalAlpha = 0.88;
    }
    ctx.translate(Math.round(s.x), Math.round(s.y));
    if (s.dir < 0) ctx.scale(-1, 1);
    ctx.drawImage(sprite, -10, -10);
    ctx.restore();
  }

  // Concentric circular ripples in Top-Down view
  for (const r of runtime.ripples) {
    ctx.save();
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.alpha).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(Math.round(r.x), Math.round(r.y), Math.round(r.r), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Wooden Dock jutting into left side of pond
  ctx.fillStyle = '#5c3b24';
  ctx.fillRect(14, 78, 54, 24);
  ctx.fillStyle = '#875736';
  for (let pxX = 16; pxX < 66; pxX += 6) {
    ctx.fillRect(pxX, 80, 4, 20);
  }
  // Glowing Dock Lantern
  const lanternPulse = 0.28 + 0.14 * Math.sin(runtime.time * 5);
  ctx.fillStyle = `rgba(255, 210, 90, ${lanternPulse.toFixed(2)})`;
  ctx.fillRect(58, 74, 10, 10);
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(61, 77, 4, 4);

  // Top-Down Angler Character & Rod
  const rod = ROD_BY_ID[state.equippedRod] || RODS[0];
  let swing = 0;
  if (runtime.phase === 'casting') swing = -Math.sin(runtime.castProgress * Math.PI) * 10;
  else if (runtime.phase === 'bite' || runtime.phase === 'reeling') swing = 3 + Math.sin(runtime.time * 24) * 2;

  const ax = 48 + Math.round(swing * 0.15);
  const ay = 90;
  // Shoulders & hat from above
  ctx.fillStyle = '#2d5b88';
  ctx.fillRect(ax - 5, ay - 6, 10, 12);
  ctx.fillStyle = '#8c4b27';
  ctx.fillRect(ax - 4, ay - 4, 9, 9);
  ctx.fillStyle = '#b56538';
  ctx.fillRect(ax - 2, ay - 2, 5, 5);

  const tipX = 78 + swing * 0.4;
  const tipY = 86 + swing * 0.25;
  runtime.castStartX = tipX;
  runtime.castStartY = tipY;

  ctx.strokeStyle = rod.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ax + 3, ay);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.fillStyle = rod.tipColor;
  ctx.fillRect(Math.round(tipX - 1), Math.round(tipY - 1), 3, 3);

  // Line + Bobber
  if (['casting', 'waiting', 'bite', 'reeling'].includes(runtime.phase)) {
    const bx = Math.round(runtime.bobberX);
    const by = Math.round(runtime.bobberY);
    ctx.strokeStyle = 'rgba(235, 248, 255, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(bx, by);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 2, by - 2, 4, 2);
    ctx.fillStyle = '#ff3852';
    ctx.fillRect(bx - 2, by, 4, 2);

    if (runtime.phase === 'bite') {
      ctx.fillStyle = '#ffe135';
      ctx.fillRect(bx - 1, by - 14, 3, 6);
      ctx.fillRect(bx - 1, by - 6, 3, 2);
    }
  }

  // Treasure Bubble
  if (runtime.treasureBubble) {
    const tb = runtime.treasureBubble;
    const tx = Math.round(tb.x);
    const ty = Math.round(tb.y);
    ctx.fillStyle = 'rgba(255, 220, 80, 0.35)';
    ctx.fillRect(tx - 4, ty - 4, 9, 9);
    ctx.fillStyle = '#ffd447';
    ctx.fillRect(tx - 3, ty - 3, 7, 7);
    ctx.fillStyle = '#fff9cc';
    ctx.fillRect(tx - 2, ty - 2, 2, 2);
  }

  // Splashes & Ambient particles
  ctx.fillStyle = '#e8fbff';
  for (const sp of runtime.splashes) {
    ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 2, 2);
  }
  drawAmbientParticles(th.ambientType);

  // Jumping caught creature (with special silver-cyan aura & ring burst for Sharubhai!)
  if (runtime.phase === 'jumping' && runtime.lastCaughtCreature) {
    const t = Math.min(1, runtime.jumpTimer / runtime.jumpDuration);
    const jx = runtime.bobberX + (60 - runtime.bobberX) * t * 0.4;
    const jy = runtime.bobberY - Math.sin(t * Math.PI) * 42;
    if (runtime.lastCaughtCreature.isSpecial) {
      ctx.save();
      ctx.strokeStyle = `rgba(125, 249, 255, ${(1 - t).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(jx), Math.round(jy), Math.round(12 + t * 28), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.45 * (1 - t)).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(Math.round(jx), Math.round(jy), 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const sprite = getCreatureSprite(runtime.lastCaughtCreature.id, animFrame, false);
    ctx.drawImage(sprite, Math.round(jx - 12), Math.round(jy - 12), 24, 24);
  }

  if (runtime.screenFlash > 0) {
    ctx.save();
    ctx.globalAlpha = runtime.screenFlash * 0.45;
    ctx.fillStyle = runtime.screenFlashColor;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();
  }
}

function drawLocationBackground(loc) {
  if (loc.id === 'fairy_pond') {
    // Distant glowing hills & fantasy trees
    ctx.fillStyle = '#18363c';
    ctx.fillRect(0, 66, CANVAS_W, 30);
    // Moon
    ctx.fillStyle = '#d9fff8';
    ctx.fillRect(265, 16, 16, 16);
    // Trees on right bank
    drawPixelTree(262, 58, '#193d35', '#2ec4a6');
    drawPixelTree(292, 62, '#14332d', '#4de8c6');
  } else if (loc.id === 'honey_valley') {
    // Golden cliffs & Honey Waterfalls!
    ctx.fillStyle = '#804c24';
    ctx.fillRect(215, 22, 105, 75);
    ctx.fillStyle = '#a36532';
    ctx.fillRect(222, 16, 98, 12);
    // Animated honey waterfall
    const flowOffset = Math.floor(runtime.time * 18) % 6;
    ctx.fillStyle = '#ffbe2e';
    ctx.fillRect(245, 24, 18, 72);
    ctx.fillStyle = '#ffe97d';
    for (let y = 24 + flowOffset; y < 94; y += 6) {
      ctx.fillRect(248, y, 4, 3);
      ctx.fillRect(256, y + 2, 3, 3);
    }
    // Sun
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(150, 14, 18, 18);
  } else if (loc.id === 'shadow_swamp') {
    // Twisted dead trees & glowing mist
    ctx.fillStyle = '#1d1130';
    ctx.fillRect(0, 68, CANVAS_W, 28);
    drawDeadTree(240, 52, '#2d1c45');
    drawDeadTree(286, 58, '#231438');
    // Eerie purple moon
    ctx.fillStyle = '#c58aff';
    ctx.fillRect(205, 15, 14, 14);
  } else if (loc.id === 'frozen_lake') {
    // Aurora Borealis ribbons
    const shift = Math.sin(runtime.time * 1.2) * 8;
    ctx.fillStyle = 'rgba(82, 255, 194, 0.25)';
    ctx.fillRect(90 + shift, 12, 110, 8);
    ctx.fillStyle = 'rgba(115, 199, 255, 0.25)';
    ctx.fillRect(140 - shift, 20, 120, 7);
    // Snow peaks
    drawMountain(195, 95, 70, 52, '#2b4d6e', '#d9f6ff');
    drawMountain(250, 95, 75, 62, '#23405c', '#ffffff');
  } else if (loc.id === 'dragons_abyss') {
    // Volcanic spires & magma veins
    drawMountain(190, 95, 65, 58, '#290d12', '#ff4d2e');
    drawMountain(245, 95, 80, 70, '#1f080c', '#ff7b00');
    // Glowing lava moon
    ctx.fillStyle = '#ff5c33';
    ctx.fillRect(140, 16, 18, 18);
  }
}

function drawPixelTree(x, y, trunkColor, leafColor) {
  ctx.fillStyle = trunkColor;
  ctx.fillRect(x + 5, y + 16, 4, 22);
  ctx.fillStyle = leafColor;
  ctx.fillRect(x, y + 6, 14, 12);
  ctx.fillRect(x + 2, y, 10, 8);
}

function drawDeadTree(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x + 5, y + 10, 4, 34);
  ctx.fillRect(x, y + 14, 6, 2);
  ctx.fillRect(x + 8, y + 8, 7, 2);
  ctx.fillRect(x + 2, y + 6, 3, 8);
}

function drawMountain(x, baseY, w, h, bodyColor, capColor) {
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x + w / 2, baseY - h);
  ctx.lineTo(x + w, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = capColor;
  ctx.fillRect(x + w / 2 - 4, baseY - h + 4, 8, 4);
}

function drawAmbientParticles(type) {
  for (const p of runtime.ambientParticles) {
    const pulse = 0.5 + 0.5 * Math.sin(runtime.time * 4 + p.phase);
    if (type === 'fireflies') {
      ctx.fillStyle = `rgba(140, 255, 210, ${0.35 + pulse * 0.65})`;
    } else if (type === 'pollen') {
      ctx.fillStyle = `rgba(255, 225, 110, ${0.4 + pulse * 0.5})`;
    } else if (type === 'spores') {
      ctx.fillStyle = `rgba(195, 110, 255, ${0.35 + pulse * 0.55})`;
    } else if (type === 'snow') {
      ctx.fillStyle = 'rgba(235, 250, 255, 0.85)';
    } else {
      ctx.fillStyle = `rgba(255, 120, 40, ${0.45 + pulse * 0.55})`;
    }
    ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
  }
}

function drawUnderwaterDecor(loc) {
  // Rocks on seabed
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(82, 166, 32, 14);
  ctx.fillRect(160, 170, 46, 10);
  ctx.fillRect(255, 164, 38, 16);

  // Swaying underwater plants
  const sway = Math.round(Math.sin(runtime.time * 2.5) * 2);
  ctx.fillStyle = loc.id === 'dragons_abyss' ? '#9e2a2b' :
    loc.id === 'frozen_lake' ? '#56cfe1' :
    loc.id === 'shadow_swamp' ? '#7b2cbf' : '#2d9c6f';

  [96, 134, 215, 275].forEach((pxPos, idx) => {
    const h = 18 + (idx % 2) * 8;
    ctx.fillRect(pxPos, 180 - h, 3, h);
    ctx.fillRect(pxPos + sway, 180 - h - 5, 3, 6);
  });
}

function drawShoreAndDock(th) {
  // Left rocky/grassy shore
  ctx.fillStyle = th.bankColor;
  ctx.fillRect(0, 82, 54, 98);
  ctx.fillStyle = th.bankTop;
  ctx.fillRect(0, 78, 56, 6);

  // Glowing plant/tree on left shore
  drawPixelTree(8, 42, '#2d1e18', th.bankTop);

  // Wooden Fishing Dock
  ctx.fillStyle = '#5c3b24';
  ctx.fillRect(26, 90, 52, 5);
  ctx.fillStyle = '#875736';
  ctx.fillRect(26, 89, 52, 2);
  // Dock posts
  ctx.fillStyle = '#402818';
  ctx.fillRect(46, 95, 4, 24);
  ctx.fillRect(68, 95, 4, 24);

  // Glowing Dock Lantern
  const lanternPulse = 0.25 + 0.15 * Math.sin(runtime.time * 5);
  ctx.fillStyle = '#382a24';
  ctx.fillRect(71, 79, 2, 10);
  ctx.fillRect(69, 79, 4, 2);
  ctx.fillStyle = `rgba(255, 210, 90, ${lanternPulse.toFixed(2)})`;
  ctx.fillRect(65, 76, 10, 10);
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(68, 81, 3, 3);
}

function drawAnglerCharacter(lean) {
  const cx = 48 + Math.round(lean * 0.2);
  const bob = runtime.phase === 'idle' ? Math.round(Math.sin(runtime.time * 2.5) * 0.5) : 0;
  const cy = 70 + bob;

  // Boots
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(cx, cy + 16, 3, 3);
  ctx.fillRect(cx + 4, cy + 16, 3, 3);

  // Fantasy Angler Cloak / Tunic
  ctx.fillStyle = '#2d5b88';
  ctx.fillRect(cx, cy + 8, 7, 8);
  ctx.fillStyle = '#4384bf';
  ctx.fillRect(cx + 1, cy + 9, 5, 5);

  // Head
  ctx.fillStyle = '#f5cba7';
  ctx.fillRect(cx + 1, cy + 3, 5, 5);
  // Eye
  ctx.fillStyle = '#1d1624';
  ctx.fillRect(cx + 4, cy + 5, 1, 1);

  // Brimmed Fantasy Angler Hat
  ctx.fillStyle = '#8c4b27';
  ctx.fillRect(cx - 1, cy + 2, 9, 2);
  ctx.fillStyle = '#b56538';
  ctx.fillRect(cx + 1, cy - 1, 5, 3);
  ctx.fillStyle = '#ffd447';
  ctx.fillRect(cx + 1, cy + 1, 5, 1);

  // Arm holding the rod
  ctx.fillStyle = '#f5cba7';
  ctx.fillRect(cx + 5, cy + 10, 4, 2);
}

function drawRodAndLine() {
  const rod = ROD_BY_ID[state.equippedRod] || RODS[0];

  let swing = 0;
  if (runtime.phase === 'casting') {
    swing = -Math.sin(runtime.castProgress * Math.PI) * 14;
  } else if (runtime.phase === 'bite' || runtime.phase === 'reeling') {
    swing = 4 + Math.sin(runtime.time * 24) * 2;
  }

  drawAnglerCharacter(swing);

  const baseX = 56 + Math.round(swing * 0.2);
  const baseY = 80;

  const tipX = 82 + swing * 0.5;
  const tipY = 54 + swing * 0.4;
  runtime.castStartX = tipX;
  runtime.castStartY = tipY;

  // Rod shaft
  ctx.strokeStyle = rod.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  // Rod tip accent
  ctx.fillStyle = rod.tipColor;
  ctx.fillRect(Math.round(tipX - 1), Math.round(tipY - 1), 3, 3);

  // Fishing line + bobber when active
  if (runtime.phase === 'casting' || runtime.phase === 'waiting' || runtime.phase === 'bite' || runtime.phase === 'reeling') {
    const bx = Math.round(runtime.bobberX);
    const by = Math.round(runtime.bobberY);

    ctx.strokeStyle = 'rgba(235, 248, 255, 0.78)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    const midX = (tipX + bx) / 2;
    const midY = Math.max(tipY, by) + (runtime.phase === 'waiting' ? 6 : 2);
    ctx.quadraticCurveTo(midX, midY, bx, by);
    ctx.stroke();

    // Bobber (red & white pixel bobber)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx - 2, by - 3, 4, 3);
    ctx.fillStyle = '#ff3852';
    ctx.fillRect(bx - 2, by, 4, 3);

    // Bite Alert "!"
    if (runtime.phase === 'bite') {
      ctx.fillStyle = '#ffe135';
      ctx.fillRect(bx - 1, by - 16, 3, 7);
      ctx.fillRect(bx - 1, by - 7, 3, 2);
    }
  }
}

function lerpColor(hex1, hex2, t) {
  const a = parseInt(hex1.slice(1), 16);
  const b = parseInt(hex2.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  return `rgb(${r},${g},${bl})`;
}

// --- Modals & Menus ---
function showCatchModal(c, xpGain, bonusCoins, leveledUp) {
  const loc = LOCATION_BY_ID[state.currentLocation];
  const entry = state.collection[c.id];
  const masteryLv = getFishMasteryLevel(entry ? entry.count : 0);
  const masteryBonus = 1 + (masteryLv - 1) * 0.05;
  const sellVal = Math.round(c.sellPrice * loc.rewardMult * masteryBonus);

  el.catchCardInner.className = `modal-card catch-card rarity-${c.rarity}`;
  el.catchRarity.className = `catch-rarity-tag tag-${c.rarity}`;
  el.catchRarity.textContent = leveledUp
    ? `${c.rarity.toUpperCase()} • LEVEL UP!`
    : `${c.rarity.toUpperCase()} • FISH LV.${masteryLv}`;
  el.catchName.textContent = c.name;
  el.catchDesc.textContent = c.desc;
  el.catchXp.textContent = xpGain;
  el.catchBonusCoins.textContent = bonusCoins;
  el.catchSellPrice.textContent = sellVal;
  el.catchSellBtnVal.textContent = sellVal;

  const cctx = el.catchCanvas.getContext('2d');
  cctx.imageSmoothingEnabled = false;
  cctx.clearRect(0, 0, 96, 96);
  cctx.drawImage(getCreatureSprite(c.id, 0, false), 8, 8, 80, 80);

  el.btnCatchSell.onclick = () => {
    state.coins += sellVal;
    SFX.playCoin();
    saveState();
    updateHUD();
    el.modalCatch.classList.add('hidden');
  };

  el.btnCatchKeep.onclick = () => {
    state.basket.push({ id: c.id, sellVal });
    saveState();
    updateHUD();
    el.modalCatch.classList.add('hidden');
  };

  el.modalCatch.classList.remove('hidden');
}

function openCollectionModal() {
  el.collectionGrid.innerHTML = '';
  const allCreatures = [...CREATURES, ...HIDDEN_CREATURES];
  const discoveredCount = allCreatures.filter((c) => Boolean(state.collection[c.id])).length;
  el.collectionProgress.textContent = `Discovered: ${discoveredCount} / ${allCreatures.length}`;

  for (const c of allCreatures) {
    const entry = state.collection[c.id];
    const discovered = Boolean(entry);
    const card = document.createElement('div');
    card.className = `col-card ${discovered ? 'discovered' : ''}`;

    const cvs = document.createElement('canvas');
    cvs.width = 64;
    cvs.height = 64;
    cvs.className = 'col-canvas';
    const cctx = cvs.getContext('2d');
    cctx.imageSmoothingEnabled = false;
    cctx.drawImage(getCreatureSprite(c.id, 0, !discovered), 8, 8, 48, 48);

    const nameEl = document.createElement('div');
    nameEl.className = 'col-name';
    nameEl.textContent = discovered ? c.name : '???';

    const tagEl = document.createElement('div');
    tagEl.className = `catch-rarity-tag tag-${c.rarity}`;
    tagEl.textContent = c.rarity;

    const masteryLv = discovered ? getFishMasteryLevel(entry.count) : 0;
    const meta = document.createElement('div');
    meta.className = 'col-meta';
    meta.innerHTML = discovered
      ? `Fish Lv: <strong>${masteryLv}</strong> • Caught: <strong>${entry.count}</strong><br>Best Player Lv: <strong>${entry.highestLevel}</strong><br>Value: <strong>${c.sellPrice}</strong> Coins`
      : `Fish Lv: — • Caught: 0<br>Best Player Lv: —<br>Value: ???`;

    card.appendChild(cvs);
    card.appendChild(nameEl);
    card.appendChild(tagEl);
    card.appendChild(meta);
    el.collectionGrid.appendChild(card);
  }

  el.modalCollection.classList.remove('hidden');
}

function openShopModal() {
  el.shopCoins.textContent = state.coins.toLocaleString();
  el.shopLevel.textContent = state.level;
  renderShopList();
  el.modalShop.classList.remove('hidden');
}

function renderShopList() {
  el.shopList.innerHTML = '';
  if (runtime.shopTab === 'rods') {
    for (const r of RODS) {
      const owned = state.ownedRods.includes(r.id);
      const equipped = state.equippedRod === r.id;
      const row = document.createElement('div');
      row.className = `list-row ${equipped ? 'active-row' : ''}`;

      const info = document.createElement('div');
      info.className = 'row-info';
      info.innerHTML = `
        <h3>${r.name}</h3>
        <p>${r.desc}</p>
        <div class="row-stats">Bite Speed: ${r.biteSpeedMult}x • Catch Bar: +${r.catchZoneBonus}% • Luck: +${Math.round(r.luckBonus * 100)}% • Req Lv.${r.minLevel}</div>
      `;

      const btn = document.createElement('button');
      if (equipped) {
        btn.className = 'secondary-btn';
        btn.textContent = 'Equipped';
        btn.disabled = true;
      } else if (owned) {
        btn.className = 'primary-btn';
        btn.textContent = 'Equip';
        btn.onclick = () => {
          state.equippedRod = r.id;
          saveState();
          updateHUD();
          renderShopList();
        };
      } else {
        btn.className = 'primary-btn';
        btn.textContent = `Buy (${r.cost} Coins)`;
        btn.disabled = state.coins < r.cost || state.level < r.minLevel;
        btn.onclick = () => {
          if (state.coins >= r.cost && state.level >= r.minLevel) {
            state.coins -= r.cost;
            state.ownedRods.push(r.id);
            state.equippedRod = r.id;
            SFX.playCoin();
            saveState();
            updateHUD();
            openShopModal();
          }
        };
      }

      row.appendChild(info);
      row.appendChild(btn);
      el.shopList.appendChild(row);
    }
  } else if (runtime.shopTab === 'bait') {
    for (const b of BAITS) {
      const count = b.id === 'none' ? '∞' : (state.baitCounts[b.id] || 0);
      const equipped = state.equippedBait === b.id;
      const row = document.createElement('div');
      row.className = `list-row ${equipped ? 'active-row' : ''}`;

      const info = document.createElement('div');
      info.className = 'row-info';
      info.innerHTML = `
        <h3>${b.name} ${b.id !== 'none' ? `(Owned: ${count})` : ''}</h3>
        <p>${b.desc}</p>
        <div class="row-stats">Bite Speed: ${b.biteSpeedMult}x • Luck: +${Math.round(b.luckBonus * 100)}%</div>
      `;

      const btn = document.createElement('button');
      if (b.id === 'none') {
        btn.className = 'secondary-btn';
        btn.textContent = equipped ? 'Active' : 'Use None';
        btn.disabled = equipped;
        btn.onclick = () => {
          state.equippedBait = 'none';
          saveState();
          updateHUD();
          renderShopList();
        };
      } else {
        btn.className = 'primary-btn';
        btn.textContent = `Buy Pack (${b.cost} Coins)`;
        btn.disabled = state.coins < b.cost;
        btn.onclick = () => {
          if (state.coins >= b.cost) {
            state.coins -= b.cost;
            state.baitCounts[b.id] = (state.baitCounts[b.id] || 0) + b.packSize;
            state.equippedBait = b.id;
            SFX.playCoin();
            saveState();
            updateHUD();
            openShopModal();
          }
        };
      }

      row.appendChild(info);
      row.appendChild(btn);
      el.shopList.appendChild(row);
    }
  } else if (runtime.shopTab === 'upgrades') {
    for (const u of UPGRADES) {
      const lvlIdx = getUpgradeLevel(u.id);
      const maxIdx = u.levels.length - 1;
      const isMax = lvlIdx >= maxIdx;
      const curVal = u.levels[lvlIdx];
      const nextVal = isMax ? null : u.levels[lvlIdx + 1];
      const price = isMax ? 0 : u.prices[lvlIdx];
      const reqLv = isMax ? 0 : (u.minLevels ? u.minLevels[lvlIdx] : 1);

      const row = document.createElement('div');
      row.className = `list-row ${isMax ? 'active-row' : ''}`;

      const info = document.createElement('div');
      info.className = 'row-info';
      info.innerHTML = `
        <h3>${u.name} <span class="catch-rarity-tag tag-Rare">Lv. ${lvlIdx + 1} / ${u.levels.length}</span></h3>
        <p>${u.desc}</p>
        <div class="row-stats">Current: <strong>${u.formatEffect(curVal)}</strong> ${isMax ? '• <strong>MAX LEVEL</strong>' : `• Next: <strong>${u.formatEffect(nextVal)}</strong> • Req Lv.${reqLv}`}</div>
      `;

      const btn = document.createElement('button');
      if (isMax) {
        btn.className = 'secondary-btn';
        btn.textContent = 'Maxed';
        btn.disabled = true;
      } else {
        btn.className = 'primary-btn';
        btn.textContent = `Upgrade (${price} Coins)`;
        btn.disabled = state.coins < price || state.level < reqLv;
        btn.onclick = () => {
          if (state.coins >= price && state.level >= reqLv && !isMax) {
            state.coins -= price;
            state.upgrades[u.id] = lvlIdx + 1;
            SFX.playCoin();
            saveState();
            updateHUD();
            openShopModal();
          }
        };
      }

      row.appendChild(info);
      row.appendChild(btn);
      el.shopList.appendChild(row);
    }
  }
}

function openTravelModal() {
  el.travelList.innerHTML = '';
  for (const loc of LOCATIONS) {
    const unlocked = state.unlockedLocations.includes(loc.id);
    const current = state.currentLocation === loc.id;
    const row = document.createElement('div');
    row.className = `list-row ${current ? 'active-row' : ''}`;

    const nativeNames = loc.creatures
      .filter((id) => id !== loc.returningId)
      .map((id) => CREATURE_BY_ID[id].name);
    const returnName = CREATURE_BY_ID[loc.returningId].name;

    const info = document.createElement('div');
    info.className = 'row-info';
    info.innerHTML = `
      <h3>${loc.name}</h3>
      <p>${loc.description}</p>
      <div class="row-stats">Specialty: <strong>${loc.specialtyLabel}</strong></div>
      <div class="row-stats">Native: ${nativeNames.join(', ')} • Returning: ${returnName} • Reward: ${loc.rewardMult}x • Req Lv.${loc.minLevel}</div>
    `;

    const btn = document.createElement('button');
    if (current) {
      btn.className = 'secondary-btn';
      btn.textContent = 'Here';
      btn.disabled = true;
    } else if (unlocked) {
      btn.className = 'primary-btn';
      btn.textContent = 'Travel';
      btn.onclick = () => travelTo(loc.id);
    } else {
      btn.className = 'primary-btn';
      btn.textContent = `Unlock (${loc.cost} Coins)`;
      btn.disabled = state.coins < loc.cost || state.level < loc.minLevel;
      btn.onclick = () => {
        if (state.coins >= loc.cost && state.level >= loc.minLevel) {
          state.coins -= loc.cost;
          state.unlockedLocations.push(loc.id);
          SFX.playCoin();
          saveState();
          updateHUD();
          travelTo(loc.id);
        }
      };
    }

    row.appendChild(info);
    row.appendChild(btn);
    el.travelList.appendChild(row);
  }
  el.modalTravel.classList.remove('hidden');
}

function travelTo(locId) {
  el.modalTravel.classList.add('hidden');
  if (runtime.phase !== 'idle') {
    runtime.phase = 'idle';
    el.mgOverlay.classList.add('hidden');
  }
  el.curtain.classList.add('active');
  SFX.playTravel();
  setTimeout(() => {
    state.currentLocation = locId;
    saveState();
    updateHUD();
    initSwimmers();
    updateCastButton();
    setBanner(`Arrived at <strong>${LOCATION_BY_ID[locId].name}</strong>! Cast your line!`);
    el.curtain.classList.remove('active');
  }, 380);
}

function openBasketModal() {
  el.basketList.innerHTML = '';
  let total = 0;
  if (state.basket.length === 0) {
    el.basketList.innerHTML = '<p style="color:#98a6cc;text-align:center;padding:18px;">Your basket is empty. Catch some creatures!</p>';
  } else {
    state.basket.forEach((item, idx) => {
      const c = getAnyCreature(item.id);
      total += item.sellVal;
      const row = document.createElement('div');
      row.className = 'list-row';
      const q = item.quality || c.rarity;
      row.innerHTML = `
        <div class="row-info">
          <h3>${c.name} <span class="catch-rarity-tag tag-${q}">${q}</span></h3>
          <p>Value: ${item.sellVal} Coins</p>
        </div>
      `;
      const sellBtn = document.createElement('button');
      sellBtn.className = 'primary-btn';
      sellBtn.textContent = `Sell (+${item.sellVal})`;
      sellBtn.onclick = () => {
        state.coins += item.sellVal;
        state.basket.splice(idx, 1);
        SFX.playCoin();
        saveState();
        updateHUD();
        openBasketModal();
      };
      row.appendChild(sellBtn);
      el.basketList.appendChild(row);
    });
  }
  el.basketTotalValue.textContent = total.toLocaleString();
  el.btnSellAll.disabled = state.basket.length === 0;
  el.modalBasket.classList.remove('hidden');
}

// --- Event Listeners ---
el.btnCast.addEventListener('click', () => {
  if (runtime.phase === 'idle') {
    startCast(null);
  } else if (runtime.phase === 'waiting') {
    runtime.phase = 'idle';
    setBanner('Reeled line back in. Click <strong>CAST</strong> or click the water!');
    updateCastButton();
  } else if (runtime.phase === 'bite') {
    startReeling();
  }
});

document.addEventListener('mousedown', (e) => {
  if (runtime.phase === 'reeling') {
    if (e.target.closest('#btn-sound')) return;
    performReelClick();
  }
});

canvas.addEventListener('mousedown', (e) => {
  if (runtime.phase === 'reeling') return;
  const rect = canvas.getBoundingClientRect();
  const cx = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
  const cy = ((e.clientY - rect.top) / rect.height) * CANVAS_H;

  if (runtime.treasureBubble) {
    const tb = runtime.treasureBubble;
    if (Math.hypot(cx - tb.x, cy - tb.y) <= 10) {
      const bonus = 5 + Math.floor(Math.random() * 11);
      state.coins += bonus;
      spawnSplash(tb.x, tb.y, 12);
      SFX.playCoin();
      runtime.treasureBubble = null;
      const buff = Math.random() < 0.005 ? grantRandomFishingBuff() : null;
      saveState();
      updateHUD();
      setBanner(buff
        ? `Popped a Golden Bubble! <strong>+${bonus} Coins</strong> &amp; 🎁 <strong>${buff.name}</strong>!`
        : `Popped a Golden Bubble! <strong>+${bonus} Coins!</strong>`);
      return;
    }
  }

  if (runtime.phase === 'bite') {
    startReeling();
    return;
  }
  if (runtime.phase === 'idle') {
    if (runtime.viewMode === 'top') {
      const pr = LOCATION_BY_ID[state.currentLocation].pondRect || { x: 58, y: 18, w: 244, h: 144 };
      if (cx >= pr.x && cx <= pr.x + pr.w && cy >= pr.y && cy <= pr.y + pr.h) {
        startCast(cx, cy);
      }
    } else if (cx >= 80 && cy >= WATER_Y - 14) {
      startCast(cx, WATER_Y);
    }
  }
});

// Clicks on btnReelClick bubble to document mousedown during reeling (no duplicate fire)

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    if (!el.modalCatch.classList.contains('hidden')) return;
    if (e.repeat) return;
    e.preventDefault();
    if (runtime.phase === 'reeling') {
      performReelClick();
    } else if (runtime.phase === 'bite') {
      startReeling();
    } else if (runtime.phase === 'idle') {
      startCast(null);
    }
  }
});

el.btnSellAll.addEventListener('click', () => {
  const total = state.basket.reduce((s, item) => s + item.sellVal, 0);
  if (total > 0) {
    state.coins += total;
    state.basket = [];
    SFX.playCoin();
    saveState();
    updateHUD();
    openBasketModal();
  }
});

function openLevelsModal() {
  const loc = LOCATION_BY_ID[state.currentLocation];
  const rod = ROD_BY_ID[state.equippedRod] || RODS[0];
  const baitId = (state.equippedBait !== 'none' && (state.baitCounts[state.equippedBait] || 0) > 0)
    ? state.equippedBait
    : 'none';
  const bait = BAIT_BY_ID[baitId];
  const luck = rod.luckBonus + bait.luckBonus + (isBuffActive('buff_luck') ? 0.5 : 0);
  const passiveRate = getPassiveIncomePerSec(state.level, loc);

  el.levelsSummarySub.textContent = `${loc.name} • Passive Income: +${passiveRate} Coins/sec (LV ${state.level})`;

  const pondWeights = {};
  let totalPondWeight = 0;
  for (const cid of loc.creatures) {
    const c = CREATURE_BY_ID[cid];
    const entry = state.collection[cid];
    const fishLv = getFishMasteryLevel(entry ? entry.count : 0);
    const w = getFishEncounterWeight(c, fishLv, luck, loc);
    pondWeights[cid] = w;
    totalPondWeight += w;
  }

  el.levelsFishList.innerHTML = '';
  for (const cid of loc.creatures) {
    const c = CREATURE_BY_ID[cid];
    const entry = state.collection[c.id];
    const discovered = Boolean(entry);
    const count = entry ? entry.count : 0;
    const fishLv = getFishMasteryLevel(count);
    const discountPct = Math.min(45, (fishLv - 1) * 5);
    const valueBonusPct = (fishLv - 1) * 5;
    const nextNeed = 2 - (count % 2);
    const progressInLv = count % 2;
    const barPct = Math.round((progressInLv / 2) * 100);
    const pondOddsPct = ((pondWeights[c.id] / totalPondWeight) * 100).toFixed(1);

    const row = document.createElement('div');
    row.className = `list-row ${discovered ? 'active-row' : ''}`;

    const leftWrap = document.createElement('div');
    leftWrap.style.display = 'flex';
    leftWrap.style.alignItems = 'center';
    leftWrap.style.gap = '12px';
    leftWrap.style.flex = '1';

    const cvs = document.createElement('canvas');
    cvs.width = 44;
    cvs.height = 44;
    cvs.style.imageRendering = 'pixelated';
    const cctx = cvs.getContext('2d');
    cctx.imageSmoothingEnabled = false;
    cctx.drawImage(getCreatureSprite(c.id, 0, !discovered), 2, 2, 40, 40);

    const info = document.createElement('div');
    info.className = 'row-info';
    info.style.flex = '1';
    const qOdds = getFishQualityOdds(fishLv);
    const oddsLine = `Common: <strong>${qOdds.Common}%</strong> • Rare: <strong>${qOdds.Rare}%</strong> • Epic: <strong>${qOdds.Epic}%</strong> • Leg: <strong>${qOdds.Legendary}%</strong>`;
    info.innerHTML = discovered
      ? `<h3>${c.name}</h3>
         <div class="row-stats">Pond Chance: <strong>${pondOddsPct}%</strong> • ${oddsLine}</div>
         <div class="fish-lv-bar-wrap">
           <strong>Lv.${fishLv}</strong>
           <div class="fish-lv-track"><div class="fish-lv-fill" style="width:${barPct}%"></div></div>
           <span>${progressInLv}/2 (${nextNeed} to Lv.${fishLv + 1})</span>
         </div>`
      : `<h3>???</h3>
         <div class="row-stats">Pond Chance: <strong>${pondOddsPct}%</strong> • ${oddsLine}</div>
         <div class="fish-lv-bar-wrap">
           <strong>Lv.1</strong>
           <div class="fish-lv-track"><div class="fish-lv-fill" style="width:0%"></div></div>
           <span>0/2 (2 to Lv.2)</span>
         </div>`;

    leftWrap.appendChild(cvs);
    leftWrap.appendChild(info);
    row.appendChild(leftWrap);
    el.levelsFishList.appendChild(row);
  }

  const hiddenFish = HIDDEN_BY_POND[state.currentLocation];
  if (hiddenFish) {
    const hEntry = state.collection[hiddenFish.id];
    const hDisc = Boolean(hEntry);
    const hCount = hEntry ? hEntry.count : 0;
    const hLv = getFishMasteryLevel(hCount);
    const hRow = document.createElement('div');
    hRow.className = `list-row ${hDisc ? 'active-row' : ''}`;
    const hLeft = document.createElement('div');
    hLeft.style.display = 'flex';
    hLeft.style.alignItems = 'center';
    hLeft.style.gap = '12px';
    hLeft.style.flex = '1';
    const hCvs = document.createElement('canvas');
    hCvs.width = 44;
    hCvs.height = 44;
    hCvs.style.imageRendering = 'pixelated';
    const hCtx = hCvs.getContext('2d');
    hCtx.imageSmoothingEnabled = false;
    hCtx.drawImage(getCreatureSprite(hiddenFish.id, 0, !hDisc), 2, 2, 40, 40);
    const hInfo = document.createElement('div');
    hInfo.className = 'row-info';
    hInfo.style.flex = '1';
    hInfo.innerHTML = hDisc
      ? `<h3>${hiddenFish.name}</h3>
         <div class="row-stats">Hidden Pond Spirit • Pond Chance: <strong>0.5%</strong></div>
         <div class="fish-lv-bar-wrap"><strong>Lv.${hLv}</strong><div class="fish-lv-track"><div class="fish-lv-fill" style="width:${(hCount % 2) * 50}%"></div></div><span>${hCount % 2}/2</span></div>`
      : `<h3>??? (Hidden Spirit)</h3>
         <div class="row-stats">Secret 0.5% creature unique to ${loc.name}</div>
         <div class="fish-lv-bar-wrap"><strong>Lv.1</strong><div class="fish-lv-track"><div class="fish-lv-fill" style="width:0%"></div></div><span>0/2</span></div>`;
    hLeft.appendChild(hCvs);
    hLeft.appendChild(hInfo);
    hRow.appendChild(hLeft);
    el.levelsFishList.appendChild(hRow);
  }

  el.modalLevels.classList.remove('hidden');
}

let activeRecorder = null;
let activeRecId = null;

function openVoicesModal() {
  renderVoicesList();
  el.modalVoices.classList.remove('hidden');
}

function renderVoicesList() {
  el.voicesList.innerHTML = '';
  const allCreatures = [...CREATURES, ...HIDDEN_CREATURES];
  for (const c of allCreatures) {
    const hasCustom = SFX.hasCustomVoice(c.id);
    const isRec = activeRecId === c.id;
    const row = document.createElement('div');
    row.className = `list-row ${hasCustom ? 'active-row' : ''}`;

    const leftWrap = document.createElement('div');
    leftWrap.style.display = 'flex';
    leftWrap.style.alignItems = 'center';
    leftWrap.style.gap = '10px';

    const cvs = document.createElement('canvas');
    cvs.width = 36;
    cvs.height = 36;
    cvs.style.imageRendering = 'pixelated';
    const cctx = cvs.getContext('2d');
    cctx.imageSmoothingEnabled = false;
    cctx.drawImage(getCreatureSprite(c.id, 0, false), 2, 2, 32, 32);

    const info = document.createElement('div');
    info.className = 'row-info';
    info.innerHTML = `
      <h3>${c.name} ${hasCustom ? '<span class="catch-rarity-tag tag-Secret">CUSTOM VOICE</span>' : ''}</h3>
      <div class="row-stats">${hasCustom ? 'Using your recorded voice!' : 'Using default AI voice'}</div>
    `;
    leftWrap.appendChild(cvs);
    leftWrap.appendChild(info);

    const actions = document.createElement('div');
    actions.className = 'voice-actions';

    const recBtn = document.createElement('button');
    recBtn.className = `primary-btn voice-rec-btn ${isRec ? 'recording' : ''}`;
    recBtn.textContent = isRec ? '⏹️ Stop' : '🎙️ Record';
    recBtn.onclick = async () => {
      if (activeRecorder && activeRecId === c.id) {
        activeRecorder.stop();
        return;
      }
      if (activeRecorder) {
        activeRecorder.stop();
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        el.voicesStatusSub.textContent = 'Microphone recording is not supported in this browser.';
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        const recorder = new MediaRecorder(stream);
        activeRecorder = recorder;
        activeRecId = c.id;
        el.voicesStatusSub.textContent = `Recording "${c.name}"... Speak now! (Click Stop or wait 4s)`;
        renderVoicesList();

        const stopTimer = setTimeout(() => {
          if (recorder.state === 'recording') recorder.stop();
        }, 4000);

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = () => {
          clearTimeout(stopTimer);
          stream.getTracks().forEach((t) => t.stop());
          activeRecorder = null;
          activeRecId = null;
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          const reader = new FileReader();
          reader.onloadend = () => {
            if (typeof reader.result === 'string') {
              SFX.saveCustomVoice(c.id, reader.result);
              el.voicesStatusSub.textContent = `Saved custom voice for "${c.name}"!`;
              renderVoicesList();
            }
          };
          reader.readAsDataURL(blob);
        };
        recorder.start();
      } catch {
        el.voicesStatusSub.textContent = 'Microphone permission denied. Please allow mic access to record!';
      }
    };

    const testBtn = document.createElement('button');
    testBtn.className = 'secondary-btn';
    testBtn.textContent = '▶ Test';
    testBtn.onclick = () => SFX.speakFishName(c.name, c.id);

    actions.appendChild(recBtn);
    actions.appendChild(testBtn);

    if (hasCustom) {
      const clearBtn = document.createElement('button');
      clearBtn.className = 'secondary-btn';
      clearBtn.textContent = '🗑️';
      clearBtn.title = 'Delete custom voice';
      clearBtn.onclick = () => {
        SFX.removeCustomVoice(c.id);
        el.voicesStatusSub.textContent = `Cleared custom voice for "${c.name}".`;
        renderVoicesList();
      };
      actions.appendChild(clearBtn);
    }

    row.appendChild(leftWrap);
    row.appendChild(actions);
    el.voicesList.appendChild(row);
  }
}

document.getElementById('btn-voices').addEventListener('click', openVoicesModal);
document.getElementById('btn-levels').addEventListener('click', openLevelsModal);
document.getElementById('btn-collection').addEventListener('click', openCollectionModal);
document.getElementById('btn-shop').addEventListener('click', openShopModal);
document.getElementById('btn-travel').addEventListener('click', openTravelModal);
document.getElementById('btn-basket').addEventListener('click', openBasketModal);

el.btnView.addEventListener('click', () => {
  runtime.viewMode = runtime.viewMode === 'top' ? 'side' : 'top';
  el.btnView.textContent = runtime.viewMode === 'top' ? '👁️ Top View' : '👁️ Side View';
  initSwimmers();
});

el.btnSound.addEventListener('click', () => {
  SFX.enabled = !SFX.enabled;
  el.btnSound.textContent = SFX.enabled ? '🔊' : '🔇';
});

document.querySelectorAll('.close-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.close).classList.add('hidden');
  });
});

document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    runtime.shopTab = btn.dataset.tab;
    renderShopList();
  });
});

// --- Boot ---
initSwimmers();
initAmbient();
updateHUD();
updateCastButton();
requestAnimationFrame(tick);
