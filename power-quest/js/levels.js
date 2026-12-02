// Level Definitions for all 6 levels of POWER QUEST: THE LAST BATTERY
// World height is 600px; ground y=536 (tiles 32x32, so ground top = 536).
window.PowerLevels = [
  // =========================================================================
  // LEVEL 1 - SECTOR 1: BIO-DOME RUINS
  // =========================================================================
  {
    id: 1,
    name: 'BIO-DOME RUINS',
    subtitle: 'Exo-Suit online. Aim with Mouse, Double-Jump Jet Boost with Space, & reach the Warp Gate.',
    width: 2400,
    height: 600,
    theme: {
      skyTop: 0x051418,
      skyBottom: 0x0c2d30,
      hillFar: 0x103c3e,
      hillNear: 0x082226,
      accent: 0x00f5d4,
      darkAlpha: 0.08
    },
    spawn: { x: 80, y: 470 },
    portal: { x: 2290, y: 472 },
    platforms: [
      // Ground segments with small gaps
      { x: 0, y: 536, w: 640, h: 64 },
      { x: 736, y: 536, w: 544, h: 64 },
      { x: 1376, y: 536, w: 480, h: 64 },
      { x: 1952, y: 536, w: 448, h: 64 },
      // Elevated platforms
      { x: 260, y: 440, w: 128, h: 32 },
      { x: 450, y: 370, w: 128, h: 32 },
      { x: 860, y: 430, w: 160, h: 32 },
      { x: 1080, y: 360, w: 128, h: 32 },
      { x: 1480, y: 430, w: 160, h: 32 },
      { x: 1690, y: 350, w: 128, h: 32 },
      { x: 2020, y: 430, w: 128, h: 32 }
    ],
    movingPlatforms: [],
    spikes: [
      { x: 544, y: 520, count: 2 },
      { x: 1120, y: 520, count: 2 },
      { x: 1760, y: 520, count: 2 }
    ],
    electricTraps: [],
    fallingRocks: [],
    switches: [],
    doors: [],
    falseWalls: [],
    batteries: [
      { x: 320, y: 404, type: 'small' },
      { x: 510, y: 334, type: 'small' },
      { x: 940, y: 394, type: 'large' },
      { x: 1140, y: 324, type: 'small' },
      { x: 1560, y: 394, type: 'small' },
      { x: 1750, y: 314, type: 'large', hidden: true },
      { x: 2080, y: 394, type: 'small' }
    ],
    crystals: [
      { x: 300, y: 404 },
      { x: 490, y: 334 },
      { x: 1120, y: 324 },
      { x: 1720, y: 314 },
      { x: 2060, y: 394 }
    ],
    ammoPacks: [
      { x: 820, y: 500 },
      { x: 1540, y: 500 }
    ],
    healthPacks: [
      { x: 1420, y: 500 }
    ],
    enemies: [
      { type: 'walker', x: 920, y: 490, minX: 780, maxX: 1060 },
      { type: 'walker', x: 1550, y: 490, minX: 1400, maxX: 1720 },
      { type: 'walker', x: 2100, y: 490, minX: 1980, maxX: 2220 }
    ]
  },

  // =========================================================================
  // LEVEL 2 - SECTOR 2: NEON SPORE WASTELAND
  // =========================================================================
  {
    id: 2,
    name: 'NEON SPORE WASTELAND',
    subtitle: 'Seeker drones detected. Use Overdrive Thrusters (Shift) & hover-lifts.',
    width: 2700,
    height: 600,
    theme: {
      skyTop: 0x09051a,
      skyBottom: 0x1e1142,
      hillFar: 0x2a1459,
      hillNear: 0x140a30,
      accent: 0xa855f7,
      darkAlpha: 0.12
    },
    spawn: { x: 80, y: 470 },
    portal: { x: 2580, y: 472 },
    platforms: [
      { x: 0, y: 536, w: 512, h: 64 },
      { x: 760, y: 536, w: 480, h: 64 },
      { x: 1480, y: 536, w: 512, h: 64 },
      { x: 2240, y: 536, w: 460, h: 64 },
      // Elevated platforms
      { x: 240, y: 440, w: 128, h: 32 },
      { x: 400, y: 350, w: 128, h: 32 },
      { x: 240, y: 260, w: 128, h: 32 }, // High hidden ledge
      { x: 900, y: 420, w: 160, h: 32 },
      { x: 1100, y: 340, w: 128, h: 32 },
      { x: 1600, y: 430, w: 160, h: 32 },
      { x: 1800, y: 340, w: 128, h: 32 },
      { x: 1960, y: 260, w: 128, h: 32 } // High hidden ledge
    ],
    movingPlatforms: [
      { x: 560, y: 480, toX: 700, toY: 480, speed: 75 },
      { x: 1290, y: 470, toX: 1430, toY: 420, speed: 85 },
      { x: 2040, y: 480, toX: 2190, toY: 480, speed: 95 }
    ],
    spikes: [
      { x: 384, y: 520, count: 2 },
      { x: 1056, y: 520, count: 2 },
      { x: 1760, y: 520, count: 2 }
    ],
    electricTraps: [],
    fallingRocks: [],
    switches: [],
    doors: [],
    falseWalls: [],
    batteries: [
      { x: 300, y: 404, type: 'small' },
      { x: 300, y: 224, type: 'large', hidden: true },
      { x: 960, y: 384, type: 'small' },
      { x: 1160, y: 304, type: 'small' },
      { x: 1660, y: 394, type: 'large' },
      { x: 2020, y: 224, type: 'large', hidden: true },
      { x: 2360, y: 498, type: 'small' }
    ],
    crystals: [
      { x: 270, y: 224 },
      { x: 460, y: 314 },
      { x: 1130, y: 304 },
      { x: 1860, y: 304 },
      { x: 1990, y: 224 },
      { x: 2420, y: 498 }
    ],
    ammoPacks: [
      { x: 820, y: 500 },
      { x: 1540, y: 500 },
      { x: 2300, y: 500 }
    ],
    healthPacks: [
      { x: 980, y: 500 },
      { x: 1840, y: 500 }
    ],
    enemies: [
      { type: 'walker', x: 880, y: 490, minX: 780, maxX: 1020 },
      { type: 'flyer', x: 640, y: 320 },
      { type: 'flyer', x: 1360, y: 290 },
      { type: 'walker', x: 1620, y: 490, minX: 1500, maxX: 1730 },
      { type: 'flyer', x: 2120, y: 300 },
      { type: 'walker', x: 2380, y: 490, minX: 2260, maxX: 2500 }
    ]
  },

  // =========================================================================
  // LEVEL 3 - SECTOR 3: ABYSSAL CRYO-CAVERN
  // =========================================================================
  {
    id: 3,
    name: 'ABYSSAL CRYO-CAVERN',
    subtitle: 'Avoid falling cryo-shards, hack the Energy Blast Door (20%), & breach holo-vents.',
    width: 2850,
    height: 600,
    theme: {
      skyTop: 0x040b18,
      skyBottom: 0x0d2140,
      hillFar: 0x132f5c,
      hillNear: 0x091833,
      accent: 0x38bdf8,
      darkAlpha: 0.22
    },
    spawn: { x: 80, y: 470 },
    portal: { x: 2720, y: 472 },
    platforms: [
      { x: 0, y: 536, w: 640, h: 64 },
      { x: 740, y: 536, w: 640, h: 64 },
      { x: 1480, y: 536, w: 640, h: 64 },
      { x: 2220, y: 536, w: 630, h: 64 },
      // Ceiling / cave roof overhangs
      { x: 400, y: 120, w: 480, h: 32 },
      { x: 1200, y: 120, w: 640, h: 32 },
      // Platforms
      { x: 280, y: 440, w: 128, h: 32 },
      { x: 480, y: 360, w: 160, h: 32 },
      // Secret room alcove (behind false wall at x=896, y=340..436)
      { x: 896, y: 440, w: 160, h: 32 },
      { x: 1120, y: 380, w: 160, h: 32 },
      { x: 1620, y: 430, w: 128, h: 32 },
      { x: 1820, y: 340, w: 160, h: 32 },
      { x: 2360, y: 430, w: 128, h: 32 }
    ],
    movingPlatforms: [
      { x: 1380, y: 470, toX: 1480, toY: 420, speed: 80 }
    ],
    spikes: [
      { x: 352, y: 520, count: 2 },
      { x: 1024, y: 520, count: 3 },
      { x: 1720, y: 520, count: 2 },
      { x: 2450, y: 520, count: 2 }
    ],
    electricTraps: [],
    fallingRocks: [
      { x: 460, y: 152 },
      { x: 780, y: 152 },
      { x: 1300, y: 152 },
      { x: 1650, y: 152 }
    ],
    switches: [],
    doors: [
      { id: 'bat_door_1', x: 2040, y: 440, type: 'battery', cost: 20 }
    ],
    falseWalls: [
      { x: 896, y: 344, w: 32, h: 96 }
    ],
    batteries: [
      { x: 340, y: 404, type: 'small' },
      { x: 560, y: 324, type: 'large' },
      { x: 990, y: 404, type: 'large', hidden: true }, // Inside false wall!
      { x: 1200, y: 344, type: 'small' },
      { x: 1680, y: 394, type: 'small' },
      { x: 1900, y: 304, type: 'large' },
      { x: 2420, y: 394, type: 'small' }
    ],
    crystals: [
      { x: 520, y: 324 },
      { x: 960, y: 404 },
      { x: 1020, y: 404 },
      { x: 1880, y: 304 },
      { x: 2400, y: 394 }
    ],
    ammoPacks: [
      { x: 200, y: 500 },
      { x: 1180, y: 500 },
      { x: 1960, y: 500 }
    ],
    healthPacks: [
      { x: 820, y: 500 },
      { x: 1560, y: 500 },
      { x: 2300, y: 500 }
    ],
    enemies: [
      { type: 'walker', x: 520, y: 490, minX: 430, maxX: 610 },
      { type: 'flyer', x: 700, y: 300 },
      { type: 'walker', x: 1240, y: 490, minX: 1130, maxX: 1350 },
      { type: 'flyer', x: 1580, y: 280 },
      { type: 'strong', x: 1920, y: 480, minX: 1800, maxX: 2000 },
      { type: 'walker', x: 2560, y: 490, minX: 2510, maxX: 2680 }
    ]
  },

  // =========================================================================
  // LEVEL 4 - SECTOR 4: CYBER FOUNDRY
  // =========================================================================
  {
    id: 4,
    name: 'CYBER FOUNDRY',
    subtitle: 'Bypass plasma arc grids, hack security terminals [E], & destroy Juggernaut Mechs.',
    width: 3000,
    height: 600,
    theme: {
      skyTop: 0x0d0d11,
      skyBottom: 0x261d19,
      hillFar: 0x382820,
      hillNear: 0x1a1513,
      accent: 0xf97316,
      darkAlpha: 0.14
    },
    spawn: { x: 80, y: 470 },
    portal: { x: 2870, y: 472 },
    platforms: [
      { x: 0, y: 536, w: 672, h: 64 },
      { x: 800, y: 536, w: 704, h: 64 },
      { x: 1640, y: 536, w: 608, h: 64 },
      { x: 2360, y: 536, w: 640, h: 64 },
      // Factory catwalks
      { x: 260, y: 430, w: 160, h: 32 },
      { x: 460, y: 340, w: 160, h: 32 },
      { x: 900, y: 420, w: 192, h: 32 },
      { x: 1140, y: 320, w: 160, h: 32 },
      { x: 1760, y: 420, w: 160, h: 32 },
      { x: 1980, y: 330, w: 160, h: 32 },
      { x: 2480, y: 420, w: 160, h: 32 }
    ],
    movingPlatforms: [
      { x: 680, y: 480, toX: 780, toY: 430, speed: 90 },
      { x: 1510, y: 460, toX: 1620, toY: 460, speed: 105 },
      { x: 2250, y: 480, toX: 2340, toY: 410, speed: 100 }
    ],
    spikes: [
      { x: 480, y: 520, count: 2 },
      { x: 1320, y: 520, count: 2 },
      { x: 2060, y: 520, count: 2 }
    ],
    electricTraps: [
      { x: 340, y: 472, period: 2200, offset: 0 },
      { x: 1020, y: 472, period: 2000, offset: 800 },
      { x: 1860, y: 472, period: 1800, offset: 400 },
      { x: 2580, y: 472, period: 1800, offset: 1000 }
    ],
    fallingRocks: [],
    switches: [
      { id: 'sw_fac_1', x: 520, y: 312, targetDoor: 'door_fac_1' },
      { id: 'sw_fac_2', x: 2040, y: 302, targetDoor: 'door_fac_2' }
    ],
    doors: [
      { id: 'door_fac_1', x: 1420, y: 440, type: 'locked' },
      { id: 'door_fac_2', x: 2740, y: 440, type: 'locked' }
    ],
    falseWalls: [],
    batteries: [
      { x: 320, y: 394, type: 'small' },
      { x: 560, y: 304, type: 'large' },
      { x: 980, y: 384, type: 'small' },
      { x: 1200, y: 284, type: 'large', hidden: true },
      { x: 1820, y: 384, type: 'small' },
      { x: 2540, y: 384, type: 'large' }
    ],
    crystals: [
      { x: 480, y: 304 },
      { x: 1180, y: 284 },
      { x: 1240, y: 284 },
      { x: 1840, y: 384 },
      { x: 2100, y: 294 },
      { x: 2560, y: 384 }
    ],
    ammoPacks: [
      { x: 200, y: 500 },
      { x: 880, y: 500 },
      { x: 1700, y: 500 },
      { x: 2420, y: 500 }
    ],
    healthPacks: [
      { x: 1120, y: 500 },
      { x: 1960, y: 500 },
      { x: 2660, y: 500 }
    ],
    enemies: [
      { type: 'walker', x: 560, y: 490, minX: 520, maxX: 650 },
      { type: 'strong', x: 960, y: 480, minX: 830, maxX: 1000 },
      { type: 'flyer', x: 1220, y: 240 },
      { type: 'strong', x: 1780, y: 480, minX: 1670, maxX: 1840 },
      { type: 'flyer', x: 2140, y: 250 },
      { type: 'strong', x: 2520, y: 480, minX: 2400, maxX: 2560 }
    ]
  },

  // =========================================================================
  // LEVEL 5 - SECTOR 5: PLASMA MELTDOWN
  // =========================================================================
  {
    id: 5,
    name: 'PLASMA MELTDOWN',
    subtitle: 'Critical core heat! Conserve suit power and defeat the Aegis War-Mech.',
    width: 3150,
    height: 600,
    theme: {
      skyTop: 0x190208,
      skyBottom: 0x450918,
      hillFar: 0x5c0c22,
      hillNear: 0x29040e,
      accent: 0xef4444,
      darkAlpha: 0.16
    },
    spawn: { x: 80, y: 470 },
    portal: { x: 3020, y: 472, requiresBoss: true },
    platforms: [
      { x: 0, y: 536, w: 480, h: 64 },
      { x: 640, y: 536, w: 480, h: 64 },
      { x: 1280, y: 536, w: 512, h: 64 },
      { x: 1960, y: 536, w: 416, h: 64 },
      // Boss Arena
      { x: 2440, y: 536, w: 710, h: 64 },
      // Elevated platforms
      { x: 260, y: 430, w: 128, h: 32 },
      { x: 760, y: 420, w: 160, h: 32 },
      { x: 960, y: 330, w: 128, h: 32 },
      { x: 1420, y: 420, w: 160, h: 32 },
      { x: 1640, y: 330, w: 128, h: 32 },
      { x: 2060, y: 420, w: 160, h: 32 },
      // Boss arena side ledges
      { x: 2520, y: 410, w: 128, h: 32 },
      { x: 2820, y: 410, w: 128, h: 32 }
    ],
    movingPlatforms: [
      { x: 490, y: 480, toX: 620, toY: 480, speed: 110 },
      { x: 1130, y: 470, toX: 1260, toY: 410, speed: 115 },
      { x: 1800, y: 480, toX: 1940, toY: 480, speed: 120 }
    ],
    spikes: [
      { x: 320, y: 520, count: 2 },
      { x: 860, y: 520, count: 2 },
      { x: 1520, y: 520, count: 2 },
      { x: 2140, y: 520, count: 2 }
    ],
    electricTraps: [
      { x: 700, y: 472, period: 1700, offset: 0 },
      { x: 1360, y: 472, period: 1700, offset: 700 },
      { x: 2020, y: 472, period: 1600, offset: 300 }
    ],
    fallingRocks: [
      { x: 1000, y: 140 },
      { x: 1680, y: 140 }
    ],
    switches: [],
    doors: [],
    falseWalls: [],
    batteries: [
      { x: 310, y: 394, type: 'small' },
      { x: 1020, y: 294, type: 'large' },
      { x: 1700, y: 294, type: 'small' },
      { x: 2120, y: 384, type: 'large' },
      { x: 2580, y: 374, type: 'small' },
      { x: 2880, y: 374, type: 'small' }
    ],
    crystals: [
      { x: 280, y: 394 },
      { x: 1000, y: 294 },
      { x: 1680, y: 294 },
      { x: 2100, y: 384 },
      { x: 2560, y: 374 },
      { x: 2860, y: 374 }
    ],
    ammoPacks: [
      { x: 180, y: 500 },
      { x: 780, y: 500 },
      { x: 1440, y: 500 },
      { x: 2300, y: 500 },
      { x: 2660, y: 500 }
    ],
    healthPacks: [
      { x: 1100, y: 500 },
      { x: 1740, y: 500 },
      { x: 2480, y: 500 }
    ],
    enemies: [
      { type: 'walker', x: 400, y: 490, minX: 360, maxX: 460 },
      { type: 'flyer', x: 580, y: 280 },
      { type: 'strong', x: 960, y: 480, minX: 900, maxX: 1090 },
      { type: 'flyer', x: 1220, y: 260 },
      { type: 'strong', x: 1640, y: 480, minX: 1580, maxX: 1760 },
      { type: 'flyer', x: 2180, y: 250 },
      { type: 'miniboss', x: 2760, y: 460, minX: 2500, maxX: 2960 }
    ]
  },

  // =========================================================================
  // LEVEL 6 - SECTOR 6: ORBITAL CORE
  // =========================================================================
  {
    id: 6,
    name: 'ORBITAL CORE',
    subtitle: 'Final Sector! Breach the reactor locks & destroy the Omega Core Leviathan!',
    width: 3400,
    height: 600,
    theme: {
      skyTop: 0x03050f,
      skyBottom: 0x101c42,
      hillFar: 0x1a2e66,
      hillNear: 0x0a132e,
      accent: 0x00f5d4,
      darkAlpha: 0.14
    },
    spawn: { x: 80, y: 470 },
    portal: { x: 3270, y: 472, requiresBoss: true },
    platforms: [
      { x: 0, y: 536, w: 512, h: 64 },
      { x: 672, y: 536, w: 544, h: 64 },
      { x: 1380, y: 536, w: 576, h: 64 },
      { x: 2100, y: 536, w: 416, h: 64 },
      // Final Boss Arena
      { x: 2580, y: 536, w: 820, h: 64 },
      // Elevated platforms
      { x: 250, y: 430, w: 128, h: 32 },
      { x: 400, y: 340, w: 128, h: 32 },
      { x: 820, y: 420, w: 160, h: 32 },
      { x: 1020, y: 320, w: 160, h: 32 },
      { x: 1540, y: 420, w: 160, h: 32 },
      { x: 1740, y: 320, w: 160, h: 32 },
      { x: 2220, y: 420, w: 160, h: 32 },
      // Boss Arena platforms
      { x: 2660, y: 400, w: 140, h: 32 },
      { x: 2980, y: 400, w: 140, h: 32 }
    ],
    movingPlatforms: [
      { x: 520, y: 480, toX: 650, toY: 430, speed: 115 },
      { x: 1230, y: 470, toX: 1360, toY: 470, speed: 120 },
      { x: 1960, y: 470, toX: 2080, toY: 420, speed: 120 }
    ],
    spikes: [
      { x: 350, y: 520, count: 2 },
      { x: 920, y: 520, count: 2 },
      { x: 1620, y: 520, count: 2 },
      { x: 2280, y: 520, count: 2 }
    ],
    electricTraps: [
      { x: 740, y: 472, period: 1600, offset: 0 },
      { x: 1460, y: 472, period: 1500, offset: 500 },
      { x: 2160, y: 472, period: 1500, offset: 900 }
    ],
    fallingRocks: [
      { x: 860, y: 120 },
      { x: 1580, y: 120 }
    ],
    switches: [
      { id: 'sw_fin_1', x: 1080, y: 292, targetDoor: 'door_fin_1' }
    ],
    doors: [
      { id: 'door_fin_1', x: 1890, y: 440, type: 'locked' },
      { id: 'door_fin_bat', x: 2470, y: 440, type: 'battery', cost: 25 }
    ],
    falseWalls: [
      { x: 1740, y: 224, w: 32, h: 96 }
    ],
    batteries: [
      { x: 310, y: 394, type: 'small' },
      { x: 460, y: 304, type: 'large' },
      { x: 1060, y: 284, type: 'small' },
      { x: 1840, y: 284, type: 'large', hidden: true },
      { x: 2280, y: 384, type: 'large' },
      { x: 2730, y: 364, type: 'small' },
      { x: 3050, y: 364, type: 'large' }
    ],
    crystals: [
      { x: 430, y: 304 },
      { x: 1030, y: 284 },
      { x: 1800, y: 284 },
      { x: 2250, y: 384 },
      { x: 2700, y: 364 },
      { x: 3020, y: 364 }
    ],
    ammoPacks: [
      { x: 180, y: 500 },
      { x: 800, y: 500 },
      { x: 1520, y: 500 },
      { x: 2140, y: 500 },
      { x: 2630, y: 500 },
      { x: 2920, y: 500 }
    ],
    healthPacks: [
      { x: 1160, y: 500 },
      { x: 1820, y: 500 },
      { x: 2680, y: 500 },
      { x: 3120, y: 500 }
    ],
    enemies: [
      { type: 'walker', x: 430, y: 490, minX: 390, maxX: 490 },
      { type: 'flyer', x: 600, y: 260 },
      { type: 'strong', x: 1020, y: 480, minX: 960, maxX: 1180 },
      { type: 'flyer', x: 1320, y: 250 },
      { type: 'strong', x: 1700, y: 480, minX: 1660, maxX: 1860 },
      { type: 'flyer', x: 2020, y: 240 },
      { type: 'walker', x: 2380, y: 490, minX: 2330, maxX: 2450 },
      { type: 'finalboss', x: 2920, y: 450, minX: 2630, maxX: 3180 }
    ]
  }
];
