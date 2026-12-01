const TILE = 48;
const COLS = 18;
const ROWS = 12;

const PHRASES = [
  "Every connected trail breathes new life into the woodland.",
  "A single mossy path can reunite an entire forest canopy.",
  "Where roots intertwine, fragmented habitats heal together.",
  "Follow the gentle brook; nature remembers every bridge.",
  "Guard the ancient heartwood with patience and precision.",
  "Small steps along the forest floor spark lasting renewal.",
  "When sunstones awaken, even thorny barriers bloom open.",
  "Conserve every path tile—the woodland rewards wise stewards.",
  "From oak grove to fern hollow, life thrives in connection.",
  "Listen to the rustling leaves; they guide the spirit home.",
  "Even the smallest clearing matters to the greater ecosystem.",
  "Rivers divide the land, but harmony builds the crossing.",
  "Step lightly, restore deeply, and let the fireflies return.",
  "A healthy forest is a web of quiet, unbroken pathways.",
  "Restore the links today so tomorrow's saplings can rise.",
  "Beneath the canopy, every living grove shares one heartbeat."
];

const CHARACTERS = {
  spirit: { name: "Sylvan Spirit", speed: 200, bonusPaths: 2, bonusTime: 0, wispShield: 0 },
  fox: { name: "Swift Fox", speed: 260, bonusPaths: 0, bonusTime: 10, wispShield: 0 },
  owl: { name: "Mossy Owl", speed: 215, bonusPaths: 0, bonusTime: 0, wispShield: 1 }
};

const LEVELS = [
  {
    name: "1. Mossy Labyrinth",
    tip: "Weave through ancient trees and boulders with a strict path cap. Collect Golden Acorns (A) for +5s!",
    hint: "Hint: Route from S up through (4,5) -> (6,3) -> (10,3) to form a central trunk, then branch to all 3 habitats!",
    hintTiles: [[4, 5], [6, 3], [10, 3]],
    pathCap: 29,
    timeLimit: 75,
    wisps: [],
    map: [
      "TTTTTTTTTTTTTTTTTT",
      "T..T....H..T..A..T",
      "T..T.RRRR..T.RRR.T",
      "T....R.....T.....T",
      "TTTT.R.TTT.R.TTT.T",
      "T......T.......H.T",
      "T.S.TT.T.RRRR..T.T",
      "T...T....R.....T.T",
      "T.R.TTTT.R.TTT.T.T",
      "T.R..A.....T.....T",
      "T.RRRR.TTT.TH..R.T",
      "TTTTTTTTTTTTTTTTTT"
    ]
  },
  {
    name: "2. Twin Brooks & Fairy Ring",
    tip: "Two rivers split the valley. Fairy Rings (P) warp both your Spirit and your path network!",
    hint: "Hint: Step on W (3,9) to raise the bridge B (6,5), then connect your path into Fairy Ring P (10,2) to reach the far island!",
    hintTiles: [[3, 9], [6, 5], [10, 2], [14, 9]],
    pathCap: 24,
    timeLimit: 80,
    wisps: [],
    map: [
      "TTTTTT~TTTTT~TTTTT",
      "T.....~.....~..A.T",
      "T...H.~...P.~....T",
      "T.RRR.~.RRR.~..H.T",
      "T..V..~.....~....T",
      "T.S...B.....~....T",
      "T.....~..T..~..T.T",
      "T.TTT.~..T..~..T.T",
      "T.....~...H.~....T",
      "T..W..~..A..~.P..T",
      "T.....~.....~....T",
      "TTTTTT~TTTTT~TTTTT"
    ]
  },
  {
    name: "3. Thorn Citadel",
    tip: "Trigger Bridge (W) and Sunstone (G) switches while dodging the patrolling Shadow Wisp.",
    hint: "Hint: Step on W (3,9) first, cross bridge B (5,3), slip past the Wisp on row 2 to hit G (8,1), then route through Thorn Gate D (11,6)!",
    hintTiles: [[3, 9], [5, 3], [8, 1], [11, 6]],
    pathCap: 29,
    timeLimit: 95,
    wisps: [
      { c1: 6, r1: 2, c2: 10, r2: 2, speed: 1.5 }
    ],
    map: [
      "TTTTT~TTTTTRTTTTTT",
      "T....~..G..R..A..T",
      "T....~.....R...H.T",
      "TS...B..T..R.....T",
      "T.V..~..T..R.TTT.T",
      "T.RR.~..T..R.....T",
      "T....~.....D.....T",
      "T....~..T..R.TTT.T",
      "T..W.~..T..R.....T",
      "T..A.~..H..R...H.T",
      "T....~.....R.....T",
      "TTTTT~TTTTTRTTTTTT"
    ]
  },
  {
    name: "4. Sunken Archipelago",
    tip: "Island-hop across three rivers using dual bridges, a Fairy Ring, and two patrolling Wisps.",
    hint: "Hint: Hit W (2,8) to raise both bridges (4,4) & (11,4), then link paths through Fairy Ring P (7,2) <-> (14,6) to save tiles!",
    hintTiles: [[2, 8], [4, 4], [11, 4], [7, 2], [14, 6]],
    pathCap: 28,
    timeLimit: 90,
    wisps: [
      { c1: 7, r1: 3, c2: 7, r2: 8, speed: 2.2 },
      { c1: 14, r1: 2, c2: 14, r2: 8, speed: 2.3 }
    ],
    map: [
      "TTTT~TTTTTT~TTTTTT",
      "T...~..A...~..H..T",
      "T.H.~..P...~.....T",
      "T...~......~..R..T",
      "T...B......B.....T",
      "TS.V~..RR..~.....T",
      "T...~......~..P..T",
      "T...~..H...~.....T",
      "T.W.~......~..R..T",
      "T...~......~..H..T",
      "T...~..A...~.....T",
      "TTTT~TTTTTT~TTTTTT"
    ]
  },
  {
    name: "5. Heartwood Abyss",
    tip: "Mastery Finale: Combine Fairy Rings, Bridge & Sunstone switches, and tight path budgeting.",
    hint: "Hint: Activate W (2,7) -> cross B (4,4) -> grab G (7,1) -> route through D (11,5) or warp via P (7,7) <-> (14,3)!",
    hintTiles: [[2, 7], [4, 4], [7, 1], [11, 5], [7, 7], [14, 3]],
    pathCap: 28,
    timeLimit: 90,
    wisps: [
      { c1: 6, r1: 2, c2: 10, r2: 2, speed: 2.4 },
      { c1: 13, r1: 4, c2: 13, r2: 9, speed: 2.5 }
    ],
    map: [
      "TTTT~TTTTTTRTTTTTT",
      "T...~..G...R...H.T",
      "T.H.~......R.....T",
      "T...~..TT..R..P..T",
      "TS.VB......R.....T",
      "T...~..RR..D.....T",
      "T...~......R..T..T",
      "T.W.~..P...R..T..T",
      "T..A~......R.....T",
      "T...~..H...R..H..T",
      "T...~......R..A..T",
      "TTTT~TTTTTTRTTTTTT"
    ]
  }
];

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudHabitats = document.getElementById("hud-habitats");
const hudPaths = document.getElementById("hud-paths");
const hudTimer = document.getElementById("hud-timer");
const hudScore = document.getElementById("hud-score");
const levelTip = document.getElementById("level-tip");
const phraseBanner = document.getElementById("phrase-banner");

const overlay = document.getElementById("overlay");
const overlayBadge = document.getElementById("overlay-badge");
const overlayTitle = document.getElementById("overlay-title");
const overlayMessage = document.getElementById("overlay-message");
const overlayPhrase = document.getElementById("overlay-phrase");
const overlayPrimary = document.getElementById("overlay-primary");
const overlaySecondary = document.getElementById("overlay-secondary");

const levelButtons = Array.from(document.querySelectorAll(".lvl-btn"));
const charButtons = Array.from(document.querySelectorAll(".char-btn"));

let currentCharId = "spirit";
let currentLevelIdx = 0;
let totalScore = 0;
let completedLevels = new Set();

let grid = [];
let placedPaths = new Set();
let undoStack = [];
let bridgeActive = false;
let gateActive = false;
let connectedHabitats = new Set();
let poweredTiles = new Set();
let portalPairs = [];
let totalHabitats = 0;
let startPos = { c: 0, r: 0 };

let timeLeft = 75;
let gameState = "playing";
let lastTimestamp = 0;
let animClock = 0;
let portalCooldown = 0;
let hitCooldown = 0;
let hintTimer = 0;
let speedBoostTimer = 0;
let shieldLeft = 0;
let soundEnabled = true;
let audioCtx = null;
let hoverTile = { c: -1, r: -1 };
let collectedAcorns = new Set();
let usedWindShrines = new Set();

const player = {
  x: 0,
  y: 0,
  radius: 13,
  speed: 200
};

const wisps = [];
const keys = new Set();
const particles = [];
const fireflies = Array.from({ length: 24 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  phase: Math.random() * Math.PI * 2,
  speed: 10 + Math.random() * 14
}));

function tileKey(c, r) {
  return `${c},${r}`;
}

function playSfx(freq, duration = 0.08, type = "sine", vol = 0.08) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // Ignore audio errors when blocked
  }
}

function getEffectivePathCap() {
  return LEVELS[currentLevelIdx].pathCap + CHARACTERS[currentCharId].bonusPaths;
}

function parseLevel(idx) {
  const lvl = LEVELS[idx];
  const charDef = CHARACTERS[currentCharId];
  grid = lvl.map.map((row) => row.split(""));
  placedPaths.clear();
  undoStack = [];
  connectedHabitats.clear();
  poweredTiles.clear();
  collectedAcorns.clear();
  usedWindShrines.clear();
  portalPairs = [];
  wisps.length = 0;

  bridgeActive = false;
  gateActive = false;
  totalHabitats = 0;
  portalCooldown = 0;
  hitCooldown = 0;
  hintTimer = 0;
  speedBoostTimer = 0;
  shieldLeft = charDef.wispShield;
  player.speed = charDef.speed;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const ch = grid[r][c];
      if (ch === "S") startPos = { c, r };
      else if (ch === "H") totalHabitats++;
      else if (ch === "P") portalPairs.push({ c, r });
    }
  }

  for (const w of lvl.wisps) {
    wisps.push({
      c1: w.c1,
      r1: w.r1,
      c2: w.c2,
      r2: w.r2,
      speed: w.speed,
      t: Math.random()
    });
  }

  player.x = startPos.c * TILE + TILE / 2;
  player.y = startPos.r * TILE + TILE / 2;

  timeLeft = lvl.timeLimit + charDef.bonusTime;
  gameState = "playing";
  overlay.classList.add("hidden");

  levelTip.textContent = lvl.tip;
  const phrase = PHRASES[(idx * 3 + Math.floor(Math.random() * 3)) % PHRASES.length];
  phraseBanner.textContent = `"${phrase}"`;

  levelButtons.forEach((btn, i) => {
    btn.classList.toggle("active", i === idx);
    btn.classList.toggle("completed", completedLevels.has(i));
  });
  charButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.char === currentCharId);
  });

  recomputeNetwork();
  updateHUD();
}

function isConductive(c, r) {
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return false;
  const ch = grid[r][c];
  if (ch === "S" || ch === "H" || ch === "W" || ch === "G" || ch === "P" || ch === "A" || ch === "V") return true;
  if (ch === "B" && bridgeActive) return true;
  if (ch === "D" && gateActive) return true;
  if (ch === "." && placedPaths.has(tileKey(c, r))) return true;
  return false;
}

function isWalkable(c, r) {
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return false;
  const ch = grid[r][c];
  if (ch === "R" || ch === "~" || ch === "T") return false;
  if (ch === "B" && !bridgeActive) return false;
  if (ch === "D" && !gateActive) return false;
  return true;
}

function recomputeNetwork() {
  connectedHabitats.clear();
  poweredTiles.clear();
  const queue = [startPos];
  poweredTiles.add(tileKey(startPos.c, startPos.r));

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  while (queue.length > 0) {
    const { c, r } = queue.shift();
    if (grid[r][c] === "H") {
      connectedHabitats.add(tileKey(c, r));
    }
    if (grid[r][c] === "P" && portalPairs.length === 2) {
      for (const p of portalPairs) {
        const pk = tileKey(p.c, p.r);
        if (!poweredTiles.has(pk)) {
          poweredTiles.add(pk);
          queue.push({ c: p.c, r: p.r });
        }
      }
    }
    for (const [dc, dr] of dirs) {
      const nc = c + dc;
      const nr = r + dr;
      const k = tileKey(nc, nr);
      if (!poweredTiles.has(k) && isConductive(nc, nr)) {
        poweredTiles.add(k);
        queue.push({ c: nc, r: nr });
      }
    }
  }

  if (gameState === "playing" && connectedHabitats.size === totalHabitats) {
    winLevel();
  }
}

function spawnBurst(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 35 + Math.random() * 65;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.65 + Math.random() * 0.4,
      maxLife: 1.05,
      color
    });
  }
}

function winLevel() {
  gameState = "won";
  completedLevels.add(currentLevelIdx);

  const lvl = LEVELS[currentLevelIdx];
  const unusedPaths = Math.max(0, getEffectivePathCap() - placedPaths.size);
  const levelBonus = Math.ceil(timeLeft) * 12 + unusedPaths * 30 + 200;
  totalScore += levelBonus;

  playSfx(523, 0.12);
  setTimeout(() => playSfx(659, 0.14), 90);
  setTimeout(() => playSfx(784, 0.2), 180);
  spawnBurst(player.x, player.y, "#5cd67d", 26);
  updateHUD();

  const isFinal = currentLevelIdx === LEVELS.length - 1;
  overlayBadge.textContent = isFinal ? "ALL 5 LEVELS CONQUERED" : "LEVEL COMPLETE";
  overlayBadge.classList.remove("lose");
  overlayTitle.textContent = isFinal ? "Master of the Woodland!" : `${lvl.name} Restored!`;
  overlayMessage.textContent = `Reconnected ${totalHabitats} habitats with ${unusedPaths} spare path(s). Bonus: +${levelBonus} pts.`;
  overlayPhrase.textContent = `"${PHRASES[(currentLevelIdx * 2 + 5) % PHRASES.length]}"`;

  overlayPrimary.textContent = isFinal ? "Play Again from Level 1" : "Next Level";
  overlaySecondary.textContent = "Replay Level";
  overlay.classList.remove("hidden");
}

function loseLevel() {
  gameState = "lost";
  overlayBadge.textContent = "TIME EXPIRED";
  overlayBadge.classList.add("lose");
  overlayTitle.textContent = "Twilight Fell Too Soon";
  overlayMessage.textContent = `Connected ${connectedHabitats.size} of ${totalHabitats} habitats. Refine your route and try again!`;
  overlayPhrase.textContent = `"${PHRASES[(currentLevelIdx + 9) % PHRASES.length]}"`;

  overlayPrimary.textContent = "Retry Level";
  overlaySecondary.textContent = "Level 1";
  overlay.classList.remove("hidden");
}

function updateHUD() {
  const cap = getEffectivePathCap();
  const pathsRemaining = cap - placedPaths.size;

  hudLevel.textContent = `${currentLevelIdx + 1} / ${LEVELS.length}`;
  hudHabitats.textContent = `${connectedHabitats.size} / ${totalHabitats}`;
  hudPaths.textContent = `${pathsRemaining} / ${cap}`;
  hudTimer.textContent = `${Math.max(0, Math.ceil(timeLeft))}s`;
  hudScore.textContent = `${totalScore}`;

  hudPaths.className = "value" + (pathsRemaining === 0 ? " warn" : "");
  hudTimer.className = "value" + (timeLeft <= 12 ? " danger" : timeLeft <= 25 ? " warn" : "");
}

function togglePathAt(c, r) {
  if (gameState !== "playing") return;
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
  if (grid[r][c] !== ".") return;

  const k = tileKey(c, r);
  const cap = getEffectivePathCap();

  if (placedPaths.has(k)) {
    placedPaths.delete(k);
    undoStack.push({ action: "remove", key: k });
    playSfx(320, 0.06, "triangle", 0.05);
    spawnBurst(c * TILE + TILE / 2, r * TILE + TILE / 2, "#8fd6a4", 6);
  } else if (placedPaths.size < cap) {
    placedPaths.add(k);
    undoStack.push({ action: "add", key: k });
    playSfx(440, 0.07, "sine", 0.06);
    spawnBurst(c * TILE + TILE / 2, r * TILE + TILE / 2, "#5cd67d", 8);
  } else {
    playSfx(190, 0.09, "sawtooth", 0.04);
    spawnBurst(c * TILE + TILE / 2, r * TILE + TILE / 2, "#f4b942", 6);
  }

  recomputeNetwork();
  updateHUD();
}

function undoLastPath() {
  if (gameState !== "playing" || undoStack.length === 0) return;
  const last = undoStack.pop();
  if (last.action === "add") placedPaths.delete(last.key);
  else placedPaths.add(last.key);
  playSfx(360, 0.06, "triangle", 0.05);
  recomputeNetwork();
  updateHUD();
}

function checkSpriteCollision(nx, ny) {
  const r = player.radius - 2;
  const corners = [
    [nx - r, ny - r],
    [nx + r, ny - r],
    [nx - r, ny + r],
    [nx + r, ny + r]
  ];
  for (const [cx, cy] of corners) {
    const col = Math.floor(cx / TILE);
    const row = Math.floor(cy / TILE);
    if (!isWalkable(col, row)) return true;
  }
  return false;
}

function getWispPos(w) {
  const wave = (Math.sin(w.t * Math.PI * 2) + 1) / 2;
  const x = (w.c1 + (w.c2 - w.c1) * wave) * TILE + TILE / 2;
  const y = (w.r1 + (w.r2 - w.r1) * wave) * TILE + TILE / 2;
  return { x, y };
}

function updatePlayer(dt) {
  if (portalCooldown > 0) portalCooldown -= dt;
  if (hitCooldown > 0) hitCooldown -= dt;
  if (speedBoostTimer > 0) speedBoostTimer -= dt;

  let dx = 0;
  let dy = 0;
  if (keys.has("ArrowUp") || keys.has("KeyW")) dy -= 1;
  if (keys.has("ArrowDown") || keys.has("KeyS")) dy += 1;
  if (keys.has("ArrowLeft") || keys.has("KeyA")) dx -= 1;
  if (keys.has("ArrowRight") || keys.has("KeyD")) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;

    const curSpeed = player.speed * (speedBoostTimer > 0 ? 1.45 : 1);
    const nextX = player.x + dx * curSpeed * dt;
    if (!checkSpriteCollision(nextX, player.y)) player.x = nextX;

    const nextY = player.y + dy * curSpeed * dt;
    if (!checkSpriteCollision(player.x, nextY)) player.y = nextY;
  }

  const col = Math.floor(player.x / TILE);
  const row = Math.floor(player.y / TILE);
  if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
    const tile = grid[row][col];
    if (tile === "W" && !bridgeActive) {
      bridgeActive = true;
      playSfx(587, 0.14);
      spawnBurst(col * TILE + TILE / 2, row * TILE + TILE / 2, "#63c5ff", 18);
      recomputeNetwork();
      updateHUD();
    }
    if (tile === "G" && !gateActive) {
      gateActive = true;
      playSfx(659, 0.14);
      spawnBurst(col * TILE + TILE / 2, row * TILE + TILE / 2, "#ffd166", 18);
      recomputeNetwork();
      updateHUD();
    }
    if (tile === "A" && !collectedAcorns.has(tileKey(col, row))) {
      collectedAcorns.add(tileKey(col, row));
      timeLeft += currentCharId === "fox" ? 6.5 : 5;
      totalScore += 100;
      playSfx(880, 0.12);
      spawnBurst(col * TILE + TILE / 2, row * TILE + TILE / 2, "#f7b84b", 16);
      updateHUD();
    }
    if (tile === "V" && !usedWindShrines.has(tileKey(col, row))) {
      usedWindShrines.add(tileKey(col, row));
      speedBoostTimer = 6.0;
      playSfx(740, 0.15, "triangle");
      spawnBurst(col * TILE + TILE / 2, row * TILE + TILE / 2, "#5eead4", 18);
    }
    if (tile === "P" && portalCooldown <= 0 && portalPairs.length === 2) {
      const dest = portalPairs.find((p) => p.c !== col || p.r !== row);
      if (dest) {
        player.x = dest.c * TILE + TILE / 2;
        player.y = dest.r * TILE + TILE / 2;
        portalCooldown = 0.9;
        playSfx(520, 0.14, "sine");
        spawnBurst(player.x, player.y, "#d48cff", 18);
      }
    }
  }

  for (const w of wisps) {
    w.t += (dt * w.speed) / 6;
    const wp = getWispPos(w);
    if (hitCooldown <= 0 && Math.hypot(player.x - wp.x, player.y - wp.y) < player.radius + 13) {
      hitCooldown = 1.2;
      if (shieldLeft > 0) {
        shieldLeft--;
        playSfx(420, 0.15, "triangle");
        spawnBurst(player.x, player.y, "#d48cff", 20);
      } else {
        timeLeft = Math.max(0, timeLeft - 5);
        playSfx(160, 0.22, "sawtooth", 0.08);
        spawnBurst(player.x, player.y, "#ff5c7a", 20);
        player.x = startPos.c * TILE + TILE / 2;
        player.y = startPos.r * TILE + TILE / 2;
      }
    }
  }
}

function drawTile(c, r, ch) {
  const x = c * TILE;
  const y = r * TILE;
  const cx = x + TILE / 2;
  const cy = y + TILE / 2;

  // Forest floor base with subtle moss, wildflowers & mushrooms
  ctx.fillStyle = (c + r) % 2 === 0 ? "#13291c" : "#162f20";
  ctx.fillRect(x, y, TILE, TILE);
  const seed = (c * 17 + r * 31) % 19;
  if (seed === 0 || seed === 5) {
    ctx.fillStyle = "rgba(92, 214, 125, 0.08)";
    ctx.beginPath();
    ctx.arc(cx + 8, cy - 7, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (seed === 2 && ch === ".") {
    // Tiny wildflower
    ctx.fillStyle = "#e8a8d8";
    ctx.beginPath();
    ctx.arc(cx - 10, cy + 10, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe58f";
    ctx.beginPath();
    ctx.arc(cx - 10, cy + 10, 1, 0, Math.PI * 2);
    ctx.fill();
  } else if (seed === 9 && ch === ".") {
    // Tiny woodland mushroom
    ctx.fillStyle = "#dfd6c7";
    ctx.fillRect(cx + 9, cy + 10, 2.5, 4);
    ctx.fillStyle = "#d95f52";
    ctx.beginPath();
    ctx.arc(cx + 10.2, cy + 10, 4, Math.PI, 0);
    ctx.fill();
  }

  if (ch === "T") {
    // Ancient Pine / Oak tree
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#4d3320";
    ctx.fillRect(cx - 4, cy + 2, 8, 14);

    const sway = Math.sin(animClock * 1.8 + c + r) * 1.2;
    ctx.fillStyle = "#1d4d2f";
    ctx.beginPath();
    ctx.arc(cx + sway, cy - 2, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b6b42";
    ctx.beginPath();
    ctx.arc(cx - 3 + sway, cy - 6, 11, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (ch === "~" || ch === "B") {
    ctx.fillStyle = "#16445f";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "rgba(130, 215, 255, 0.2)";
    const wave = Math.sin(animClock * 2.5 + r + c) * 3;
    ctx.fillRect(x + 6, y + 14 + wave, TILE - 12, 3);
    ctx.fillRect(x + 10, y + 30 - wave, TILE - 20, 3);

    if (ch === "~" && (c + r * 3) % 4 === 0) {
      // Water lily pad
      ctx.fillStyle = "#2d7a4f";
      ctx.beginPath();
      ctx.arc(cx + 6, cy + 5, 6, 0.3, Math.PI * 1.9);
      ctx.lineTo(cx + 6, cy + 5);
      ctx.fill();
    }

    if (ch === "B") {
      if (bridgeActive) {
        ctx.fillStyle = "#8d5b34";
        ctx.fillRect(x + 4, y + 8, TILE - 8, TILE - 16);
        ctx.fillStyle = "#bc804f";
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(x + 7 + i * 9, y + 10, 6, TILE - 20);
        }
      } else {
        ctx.strokeStyle = "rgba(150, 220, 255, 0.45)";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(x + 6, y + 8, TILE - 12, TILE - 16);
        ctx.setLineDash([]);
      }
    }
    return;
  }

  if (ch === "R") {
    ctx.fillStyle = "#3f4e46";
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5c7065";
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 3, 10, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (ch === "D") {
    if (gateActive) {
      ctx.fillStyle = "rgba(255, 209, 102, 0.16)";
      ctx.fillRect(x + 6, y + 6, TILE - 12, TILE - 12);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 9, y + 9, TILE - 18, TILE - 18);
    } else {
      ctx.fillStyle = "#5a2424";
      ctx.fillRect(x + 5, y + 5, TILE - 10, TILE - 10);
      ctx.strokeStyle = "#e8685a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + 11, y + 11);
      ctx.lineTo(x + TILE - 11, y + TILE - 11);
      ctx.moveTo(x + TILE - 11, y + 11);
      ctx.lineTo(x + 11, y + TILE - 11);
      ctx.stroke();
    }
    return;
  }

  if (ch === "." && placedPaths.has(tileKey(c, r))) {
    const powered = poweredTiles.has(tileKey(c, r));
    ctx.fillStyle = powered ? "#46b86a" : "#3a734c";
    ctx.beginPath();
    ctx.roundRect(x + 7, y + 7, TILE - 14, TILE - 14, 10);
    ctx.fill();

    // Auto-connect bridges to neighbors
    if (isConductive(c + 1, r)) ctx.fillRect(cx, cy - 7, TILE / 2, 14);
    if (isConductive(c - 1, r)) ctx.fillRect(x, cy - 7, TILE / 2, 14);
    if (isConductive(c, r + 1)) ctx.fillRect(cx - 7, cy, 14, TILE / 2);
    if (isConductive(c, r - 1)) ctx.fillRect(cx - 7, y, 14, TILE / 2);

    ctx.fillStyle = powered ? "#9bf5b6" : "#6ea87e";
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (ch === "S") {
    const pulse = 1 + Math.sin(animClock * 3) * 0.08;
    ctx.fillStyle = "rgba(120, 240, 154, 0.22)";
    ctx.beginPath();
    ctx.arc(cx, cy, 20 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#78f09a";
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#082012";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("S", cx, cy + 1);
  }

  if (ch === "H") {
    const connected = connectedHabitats.has(tileKey(c, r));
    ctx.fillStyle = connected ? "rgba(92, 214, 125, 0.28)" : "rgba(244, 185, 66, 0.22)";
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = connected ? "#5cd67d" : "#f4b942";
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0b1e12";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(connected ? "✓" : "H", cx, cy + 1);
  }

  if (ch === "W") {
    ctx.fillStyle = bridgeActive ? "#63c5ff" : "#27648a";
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#eaf7ff";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("W", cx, cy + 1);
  }

  if (ch === "G") {
    ctx.fillStyle = gateActive ? "#ffd166" : "#8f6d24";
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1b1404";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("G", cx, cy + 1);
  }

  if (ch === "P") {
    ctx.strokeStyle = "#d48cff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 14 + Math.sin(animClock * 4) * 1.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(212, 140, 255, 0.25)";
    ctx.fill();
    ctx.fillStyle = "#f4dcff";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("P", cx, cy + 1);
  }

  if (ch === "A" && !collectedAcorns.has(tileKey(c, r))) {
    const bobA = Math.sin(animClock * 4 + c) * 2;
    ctx.fillStyle = "rgba(247, 184, 75, 0.22)";
    ctx.beginPath();
    ctx.arc(cx, cy + bobA, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f7b84b";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2 + bobA, 7, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8d5524";
    ctx.beginPath();
    ctx.arc(cx, cy - 4 + bobA, 7.5, Math.PI, 0);
    ctx.fill();
  }

  if (ch === "V") {
    const used = usedWindShrines.has(tileKey(c, r));
    ctx.strokeStyle = used ? "rgba(94, 234, 212, 0.35)" : "#5eead4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = used ? "rgba(94, 234, 212, 0.1)" : "rgba(94, 234, 212, 0.28)";
    ctx.fill();
    ctx.fillStyle = "#ccfbf1";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("V", cx, cy + 1);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      drawTile(c, r, grid[r][c]);
    }
  }

  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 1;
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * TILE, 0);
    ctx.lineTo(c * TILE, canvas.height);
    ctx.stroke();
  }
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * TILE);
    ctx.lineTo(canvas.width, r * TILE);
    ctx.stroke();
  }

  // Hover tile highlight for grass placement
  if (gameState === "playing" && hoverTile.c >= 0 && hoverTile.r >= 0) {
    const hch = grid[hoverTile.r]?.[hoverTile.c];
    if (hch === ".") {
      const canPlace = placedPaths.has(tileKey(hoverTile.c, hoverTile.r)) || placedPaths.size < getEffectivePathCap();
      ctx.strokeStyle = canPlace ? "rgba(92, 214, 125, 0.65)" : "rgba(244, 185, 66, 0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(hoverTile.c * TILE + 3, hoverTile.r * TILE + 3, TILE - 6, TILE - 6);
    }
  }

  // Hint pulse rings
  if (hintTimer > 0) {
    const lvl = LEVELS[currentLevelIdx];
    const pulse = 16 + Math.sin(animClock * 7) * 4;
    ctx.strokeStyle = `rgba(255, 209, 102, ${Math.min(1, hintTimer).toFixed(2)})`;
    ctx.lineWidth = 3;
    for (const [hc, hr] of lvl.hintTiles || []) {
      ctx.beginPath();
      ctx.arc(hc * TILE + TILE / 2, hr * TILE + TILE / 2, pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Ambient fireflies
  for (const f of fireflies) {
    const alpha = 0.25 + 0.45 * ((Math.sin(animClock * 2.2 + f.phase) + 1) / 2);
    ctx.fillStyle = `rgba(180, 255, 170, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shadow Wisps
  for (const w of wisps) {
    const wp = getWispPos(w);
    ctx.fillStyle = "rgba(255, 92, 122, 0.28)";
    ctx.beginPath();
    ctx.arc(wp.x, wp.y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff5c7a";
    ctx.beginPath();
    ctx.arc(wp.x, wp.y, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Active character sprite
  const bob = Math.sin(animClock * 5) * 2;
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 12, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (speedBoostTimer > 0) {
    ctx.strokeStyle = "rgba(94, 234, 212, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.x, player.y + bob, player.radius + 5, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (shieldLeft > 0) {
    ctx.strokeStyle = "rgba(212, 140, 255, 0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(player.x, player.y + bob, player.radius + 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (currentCharId === "fox") {
    // Swift Fox sprite
    ctx.fillStyle = hitCooldown > 0 ? "#ffb3c1" : "#ff8c42";
    ctx.beginPath();
    ctx.arc(player.x, player.y + bob, player.radius, 0, Math.PI * 2);
    ctx.fill();
    // Fox ears
    ctx.beginPath();
    ctx.moveTo(player.x - 10, player.y - 6 + bob);
    ctx.lineTo(player.x - 13, player.y - 18 + bob);
    ctx.lineTo(player.x - 3, player.y - 11 + bob);
    ctx.moveTo(player.x + 10, player.y - 6 + bob);
    ctx.lineTo(player.x + 13, player.y - 18 + bob);
    ctx.lineTo(player.x + 3, player.y - 11 + bob);
    ctx.fill();
    // White snout
    ctx.fillStyle = "#fff1e6";
    ctx.beginPath();
    ctx.arc(player.x, player.y + 5 + bob, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (currentCharId === "owl") {
    // Mossy Owl sprite
    ctx.fillStyle = hitCooldown > 0 ? "#ffb3c1" : "#b388eb";
    ctx.beginPath();
    ctx.arc(player.x, player.y + bob, player.radius, 0, Math.PI * 2);
    ctx.fill();
    // Owl tufts
    ctx.beginPath();
    ctx.moveTo(player.x - 11, player.y - 6 + bob);
    ctx.lineTo(player.x - 14, player.y - 16 + bob);
    ctx.lineTo(player.x - 4, player.y - 10 + bob);
    ctx.moveTo(player.x + 11, player.y - 6 + bob);
    ctx.lineTo(player.x + 14, player.y - 16 + bob);
    ctx.lineTo(player.x + 4, player.y - 10 + bob);
    ctx.fill();
    // Golden owl eyes
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(player.x - 4.5, player.y - 1 + bob, 3.6, 0, Math.PI * 2);
    ctx.arc(player.x + 4.5, player.y - 1 + bob, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Sylvan Spirit sprite
    ctx.fillStyle = hitCooldown > 0 ? "#ffb3c1" : "#a8ffbe";
    ctx.beginPath();
    ctx.arc(player.x, player.y + bob, player.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "#102819";
  ctx.beginPath();
  ctx.arc(player.x - 4, player.y - 1 + bob, 2, 0, Math.PI * 2);
  ctx.arc(player.x + 4, player.y - 1 + bob, 2, 0, Math.PI * 2);
  ctx.fill();
}

function loop(timestamp) {
  if (!lastTimestamp) lastTimestamp = timestamp;
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  animClock += dt;
  if (hintTimer > 0) hintTimer = Math.max(0, hintTimer - dt);

  for (const f of fireflies) {
    f.x = (f.x + Math.cos(animClock + f.phase) * f.speed * dt + canvas.width) % canvas.width;
    f.y = (f.y + Math.sin(animClock * 0.7 + f.phase) * f.speed * dt + canvas.height) % canvas.height;
  }

  if (gameState === "playing") {
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateHUD();
      loseLevel();
    } else {
      updatePlayer(dt);
      updateHUD();
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  draw();
  requestAnimationFrame(loop);
}

function showHint() {
  const lvl = LEVELS[currentLevelIdx];
  levelTip.textContent = lvl.hint;
  hintTimer = 5.0;
}

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  hoverTile = {
    c: Math.floor(((e.clientX - rect.left) * scaleX) / TILE),
    r: Math.floor(((e.clientY - rect.top) * scaleY) / TILE)
  };
});

canvas.addEventListener("mouseleave", () => {
  hoverTile = { c: -1, r: -1 };
});

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const c = Math.floor(((e.clientX - rect.left) * scaleX) / TILE);
  const r = Math.floor(((e.clientY - rect.top) * scaleY) / TILE);
  togglePathAt(c, r);
});

window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);

  if (e.code === "Space") {
    const c = Math.floor(player.x / TILE);
    const r = Math.floor(player.y / TILE);
    togglePathAt(c, r);
  }
  if (e.code === "KeyR") {
    parseLevel(currentLevelIdx);
  }
  if (e.code === "KeyH") {
    showHint();
  }
  if (e.code === "KeyZ") {
    undoLastPath();
  }
  if (e.code === "KeyM") {
    document.getElementById("btn-sound").click();
  }
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

document.getElementById("btn-undo").addEventListener("click", undoLastPath);
document.getElementById("btn-hint").addEventListener("click", showHint);
document.getElementById("btn-sound").addEventListener("click", (e) => {
  soundEnabled = !soundEnabled;
  e.target.textContent = soundEnabled ? "🔊 Sound" : "🔇 Muted";
});

document.getElementById("btn-restart").addEventListener("click", () => {
  parseLevel(currentLevelIdx);
});

document.getElementById("btn-clear-paths").addEventListener("click", () => {
  if (gameState !== "playing") return;
  placedPaths.clear();
  recomputeNetwork();
  updateHUD();
});

levelButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentLevelIdx = Number(btn.dataset.level);
    parseLevel(currentLevelIdx);
  });
});

charButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentCharId = btn.dataset.char;
    parseLevel(currentLevelIdx);
  });
});

overlayPrimary.addEventListener("click", () => {
  if (gameState === "won") {
    if (currentLevelIdx === LEVELS.length - 1) {
      totalScore = 0;
      completedLevels.clear();
      currentLevelIdx = 0;
    } else {
      currentLevelIdx++;
    }
  }
  parseLevel(currentLevelIdx);
});

overlaySecondary.addEventListener("click", () => {
  if (gameState === "lost") {
    currentLevelIdx = 0;
  }
  parseLevel(currentLevelIdx);
});

parseLevel(0);
requestAnimationFrame(loop);
