const TILE = 64;
const COLS = 12;
const ROWS = 8;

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

const LEVELS = [
  {
    name: "1. Whispering Clearing",
    tip: "Guided Starter: Click grass tiles to place mossy paths (or press Space). Connect the Heart Tree (S) to all glowing Habitats!",
    pathCap: 11,
    timeLimit: 75,
    map: [
      "............",
      ".....R......",
      "......H.....",
      "..S.R..R....",
      "....R.......",
      ".........H..",
      "..R.........",
      "............"
    ]
  },
  {
    name: "2. Sunken Brook",
    tip: "Environmental Switch: Walk the Forest Spirit (WASD/Arrows) onto the blue Rune Switch (W) to raise the river bridge, within a strict 10-path cap!",
    pathCap: 10,
    timeLimit: 70,
    map: [
      ".....~......",
      "....H~......",
      ".....~..R...",
      ".S...B...H..",
      ".....~......",
      "...W.~......",
      ".....~...H..",
      ".....~......"
    ]
  },
  {
    name: "3. Bramble Gate",
    tip: "Dual Switches: Activate the blue Bridge Switch (W) to cross the brook, then step on the golden Sunstone (G) to open the Thorn Gate!",
    pathCap: 12,
    timeLimit: 75,
    map: [
      "....~...R...",
      "....~.G.R...",
      ".S..B...R.H.",
      "....~...R...",
      "....~...D...",
      "....~.H.R...",
      "..W.~...R.H.",
      "....~...R..."
    ]
  },
  {
    name: "4. Twin Canopies",
    tip: "Branching Network: Share a central trunk path and activate the bridge rune (W) to reconnect all four woodland habitats.",
    pathCap: 21,
    timeLimit: 85,
    map: [
      "............",
      ".....W....H.",
      ".S..........",
      "..R....R....",
      "~~~B~~~~B~~~",
      "............",
      ".H...H....H.",
      "............"
    ]
  },
  {
    name: "5. Ancient Heartwood",
    tip: "Mastery Finale: Combine river bridges, thorn gates, and tight path budgeting before the forest twilight fades!",
    pathCap: 14,
    timeLimit: 80,
    map: [
      "...~...R....",
      "...~.G.R..H.",
      "...~...D....",
      ".S.B........",
      "...~...R..H.",
      "...~...D....",
      ".W.~.H.R..H.",
      "...~...R...."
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

let currentLevelIdx = 0;
let totalScore = 0;
let completedLevels = new Set();

let grid = [];
let placedPaths = new Set();
let bridgeActive = false;
let gateActive = false;
let connectedHabitats = new Set();
let totalHabitats = 0;
let startPos = { c: 0, r: 0 };

let timeLeft = 60;
let gameState = "playing"; // "playing" | "won" | "lost"
let lastTimestamp = 0;
let animClock = 0;

const player = {
  x: 0,
  y: 0,
  radius: 17,
  speed: 210
};

const keys = new Set();
const particles = [];

function tileKey(c, r) {
  return `${c},${r}`;
}

function parseLevel(idx) {
  const lvl = LEVELS[idx];
  grid = lvl.map.map((row) => row.split(""));
  placedPaths.clear();
  connectedHabitats.clear();
  bridgeActive = false;
  gateActive = false;
  totalHabitats = 0;

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const ch = grid[r][c];
      if (ch === "S") {
        startPos = { c, r };
      } else if (ch === "H") {
        totalHabitats++;
      }
    }
  }

  player.x = startPos.c * TILE + TILE / 2;
  player.y = startPos.r * TILE + TILE / 2;

  timeLeft = lvl.timeLimit;
  gameState = "playing";
  overlay.classList.add("hidden");

  levelTip.textContent = lvl.tip;
  const phrase = PHRASES[(idx * 3 + Math.floor(Math.random() * 3)) % PHRASES.length];
  phraseBanner.textContent = `"${phrase}"`;

  levelButtons.forEach((btn, i) => {
    btn.classList.toggle("active", i === idx);
    btn.classList.toggle("completed", completedLevels.has(i));
  });

  recomputeNetwork();
  updateHUD();
}

function isConductive(c, r) {
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return false;
  const ch = grid[r][c];
  if (ch === "S" || ch === "H" || ch === "W" || ch === "G") return true;
  if (ch === "B" && bridgeActive) return true;
  if (ch === "D" && gateActive) return true;
  if (ch === "." && placedPaths.has(tileKey(c, r))) return true;
  return false;
}

function isWalkable(c, r) {
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return false;
  const ch = grid[r][c];
  if (ch === "R" || ch === "~") return false;
  if (ch === "B" && !bridgeActive) return false;
  if (ch === "D" && !gateActive) return false;
  return true;
}

function recomputeNetwork() {
  connectedHabitats.clear();
  const visited = new Set();
  const queue = [startPos];
  visited.add(tileKey(startPos.c, startPos.r));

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
    for (const [dc, dr] of dirs) {
      const nc = c + dc;
      const nr = r + dr;
      const k = tileKey(nc, nr);
      if (!visited.has(k) && isConductive(nc, nr)) {
        visited.add(k);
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
      life: 0.7 + Math.random() * 0.4,
      maxLife: 1.1,
      color
    });
  }
}

function winLevel() {
  gameState = "won";
  completedLevels.add(currentLevelIdx);

  const lvl = LEVELS[currentLevelIdx];
  const unusedPaths = Math.max(0, lvl.pathCap - placedPaths.size);
  const levelBonus = Math.ceil(timeLeft) * 10 + unusedPaths * 25 + 150;
  totalScore += levelBonus;

  spawnBurst(player.x, player.y, "#5cd67d", 24);
  updateHUD();

  const isFinal = currentLevelIdx === LEVELS.length - 1;
  overlayBadge.textContent = isFinal ? "ALL 5 LEVELS COMPLETE" : "LEVEL COMPLETE";
  overlayBadge.classList.remove("lose");
  overlayTitle.textContent = isFinal ? "The Forest Is Reunited!" : `${lvl.name} Restored!`;
  overlayMessage.textContent = `You reconnected all ${totalHabitats} habitats with ${unusedPaths} spare path(s) and earned +${levelBonus} points.`;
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
  overlayMessage.textContent = `You reconnected ${connectedHabitats.size} of ${totalHabitats} habitats. Adjust your paths and try again!`;
  overlayPhrase.textContent = `"${PHRASES[(currentLevelIdx + 9) % PHRASES.length]}"`;

  overlayPrimary.textContent = "Retry Level";
  overlaySecondary.textContent = "Level 1";
  overlay.classList.remove("hidden");
}

function updateHUD() {
  const lvl = LEVELS[currentLevelIdx];
  const pathsRemaining = lvl.pathCap - placedPaths.size;

  hudLevel.textContent = `${currentLevelIdx + 1} / ${LEVELS.length}`;
  hudHabitats.textContent = `${connectedHabitats.size} / ${totalHabitats}`;
  hudPaths.textContent = `${pathsRemaining} / ${lvl.pathCap}`;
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
  const lvl = LEVELS[currentLevelIdx];

  if (placedPaths.has(k)) {
    placedPaths.delete(k);
    spawnBurst(c * TILE + TILE / 2, r * TILE + TILE / 2, "#8fd6a4", 6);
  } else if (placedPaths.size < lvl.pathCap) {
    placedPaths.add(k);
    spawnBurst(c * TILE + TILE / 2, r * TILE + TILE / 2, "#5cd67d", 8);
  } else {
    spawnBurst(c * TILE + TILE / 2, r * TILE + TILE / 2, "#f4b942", 6);
  }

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

function updatePlayer(dt) {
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

    const nextX = player.x + dx * player.speed * dt;
    if (!checkSpriteCollision(nextX, player.y)) {
      player.x = nextX;
    }

    const nextY = player.y + dy * player.speed * dt;
    if (!checkSpriteCollision(player.x, nextY)) {
      player.y = nextY;
    }
  }

  const col = Math.floor(player.x / TILE);
  const row = Math.floor(player.y / TILE);
  if (col >= 0 && col < COLS && row >= 0 && row < ROWS) {
    const tile = grid[row][col];
    if (tile === "W" && !bridgeActive) {
      bridgeActive = true;
      spawnBurst(col * TILE + TILE / 2, row * TILE + TILE / 2, "#63c5ff", 18);
      recomputeNetwork();
      updateHUD();
    }
    if (tile === "G" && !gateActive) {
      gateActive = true;
      spawnBurst(col * TILE + TILE / 2, row * TILE + TILE / 2, "#ffd166", 18);
      recomputeNetwork();
      updateHUD();
    }
  }
}

function drawTile(c, r, ch) {
  const x = c * TILE;
  const y = r * TILE;

  // Base meadow
  ctx.fillStyle = (c + r) % 2 === 0 ? "#183323" : "#1b3827";
  ctx.fillRect(x, y, TILE, TILE);

  if (ch === "~" || ch === "B") {
    ctx.fillStyle = "#1c4e6b";
    ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = "rgba(130, 210, 255, 0.18)";
    const waveOffset = Math.sin(animClock * 2.5 + r + c) * 4;
    ctx.fillRect(x + 8, y + 20 + waveOffset, TILE - 16, 4);
    ctx.fillRect(x + 14, y + 42 - waveOffset, TILE - 28, 4);

    if (ch === "B") {
      if (bridgeActive) {
        ctx.fillStyle = "#8d5b34";
        ctx.fillRect(x + 4, y + 10, TILE - 8, TILE - 20);
        ctx.fillStyle = "#b57a49";
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(x + 8 + i * 13, y + 12, 9, TILE - 24);
        }
      } else {
        ctx.strokeStyle = "rgba(150, 220, 255, 0.45)";
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(x + 8, y + 10, TILE - 16, TILE - 20);
        ctx.setLineDash([]);
      }
    }
    return;
  }

  if (ch === "R") {
    ctx.fillStyle = "#48584f";
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2 + 2, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#677b70";
    ctx.beginPath();
    ctx.arc(x + TILE / 2 - 4, y + TILE / 2 - 3, 14, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (ch === "D") {
    if (gateActive) {
      ctx.fillStyle = "rgba(92, 214, 125, 0.2)";
      ctx.fillRect(x + 8, y + 8, TILE - 16, TILE - 16);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 12, y + 12, TILE - 24, TILE - 24);
    } else {
      ctx.fillStyle = "#5c2a2a";
      ctx.fillRect(x + 6, y + 6, TILE - 12, TILE - 12);
      ctx.strokeStyle = "#e8685a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 14, y + 14);
      ctx.lineTo(x + TILE - 14, y + TILE - 14);
      ctx.moveTo(x + TILE - 14, y + 14);
      ctx.lineTo(x + 14, y + TILE - 14);
      ctx.stroke();
    }
    return;
  }

  if (ch === "." && placedPaths.has(tileKey(c, r))) {
    ctx.fillStyle = "#4fa868";
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 8, TILE - 16, TILE - 16, 12);
    ctx.fill();
    ctx.fillStyle = "#76d18e";
    ctx.beginPath();
    ctx.arc(x + 22, y + 24, 4, 0, Math.PI * 2);
    ctx.arc(x + 42, y + 40, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (ch === "S") {
    ctx.fillStyle = "#2b6e44";
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#78f09a";
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#082012";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("S", x + TILE / 2, y + TILE / 2 + 1);
  }

  if (ch === "H") {
    const connected = connectedHabitats.has(tileKey(c, r));
    ctx.fillStyle = connected ? "rgba(92, 214, 125, 0.28)" : "rgba(244, 185, 66, 0.22)";
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = connected ? "#5cd67d" : "#f4b942";
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0b1e12";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(connected ? "✓" : "H", x + TILE / 2, y + TILE / 2 + 1);
  }

  if (ch === "W") {
    ctx.fillStyle = bridgeActive ? "#63c5ff" : "#2e6d94";
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#eaf7ff";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("W", x + TILE / 2, y + TILE / 2 + 1);
  }

  if (ch === "G") {
    ctx.fillStyle = gateActive ? "#ffd166" : "#9c782a";
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1b1404";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("G", x + TILE / 2, y + TILE / 2 + 1);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      drawTile(c, r, grid[r][c]);
    }
  }

  // Subtle grid lines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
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

  // Particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Forest Spirit sprite
  const bob = Math.sin(animClock * 5) * 2.5;
  ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 15, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#a8ffbe";
  ctx.beginPath();
  ctx.arc(player.x, player.y + bob, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#102819";
  ctx.beginPath();
  ctx.arc(player.x - 5, player.y - 2 + bob, 2.7, 0, Math.PI * 2);
  ctx.arc(player.x + 5, player.y - 2 + bob, 2.7, 0, Math.PI * 2);
  ctx.fill();
}

function loop(timestamp) {
  if (!lastTimestamp) lastTimestamp = timestamp;
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  animClock += dt;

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
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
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
