// Simple plain-JS level definitions for POWER QUEST: THE LAST BATTERY
// Canvas height is 540px. Ground top is at y = 480.
window.POWER_LEVELS = [
  {
    id: 1,
    name: 'SECTOR 1: BIO-DOME RUINS',
    bgType: 'biodome',
    rankTargets: { C: 400, B: 700, A: 1000, S: 1300 },
    skyTop: '#03191e',
    skyBottom: '#0b3b36',
    accent: '#00f5d4',
    plate: '#143d3b',
    trim: '#2ec4b6',
    width: 2400,
    spawn: { x: 70, y: 420 },
    portal: { x: 2290, y: 416 },
    platforms: [
      { x: 0, y: 480, w: 620, h: 60 },
      { x: 720, y: 480, w: 540, h: 60 },
      { x: 1360, y: 480, w: 480, h: 60 },
      { x: 1940, y: 480, w: 460, h: 60 },
      { x: 250, y: 390, w: 130, h: 24 },
      { x: 450, y: 320, w: 130, h: 24 },
      { x: 860, y: 380, w: 150, h: 24 },
      { x: 1080, y: 310, w: 130, h: 24 },
      { x: 1470, y: 380, w: 150, h: 24 },
      { x: 1680, y: 300, w: 130, h: 24 },
      { x: 2020, y: 380, w: 130, h: 24 }
    ],
    movingPlatforms: [],
    spikes: [
      { x: 520, y: 464, w: 64 },
      { x: 1120, y: 464, w: 64 },
      { x: 1740, y: 464, w: 64 }
    ],
    electricTraps: [],
    fallingRocks: [],
    switches: [],
    doors: [],
    falseWalls: [],
    batteries: [
      { x: 300, y: 356, type: 'small' },
      { x: 500, y: 286, type: 'small' },
      { x: 790, y: 446, type: 'small' },
      { x: 920, y: 346, type: 'large' },
      { x: 1140, y: 276, type: 'small' },
      { x: 1530, y: 346, type: 'small' },
      { x: 1740, y: 266, type: 'large', hidden: true },
      { x: 2080, y: 346, type: 'small' }
    ],
    boosters: [{ x: 980, y: 446 }],
    crystals: [
      { x: 280, y: 356 },
      { x: 480, y: 286 },
      { x: 1110, y: 276 },
      { x: 1710, y: 266 },
      { x: 2060, y: 346 }
    ],
    ammoPacks: [
      { x: 820, y: 448 },
      { x: 1500, y: 448 }
    ],
    healthPacks: [{ x: 1410, y: 448 }],
    enemies: [
      { type: 'walker', x: 900, y: 446, minX: 760, maxX: 1080 },
      { type: 'walker', x: 1560, y: 446, minX: 1390, maxX: 1700 },
      { type: 'walker', x: 2120, y: 446, minX: 1970, maxX: 2230 }
    ]
  },

  {
    id: 2,
    name: 'SECTOR 2: NEON SPORE WASTELAND',
    bgType: 'spores',
    rankTargets: { C: 600, B: 1000, A: 1450, S: 1900 },
    skyTop: '#120428',
    skyBottom: '#2d1059',
    accent: '#e040fb',
    plate: '#29154f',
    trim: '#a855f7',
    width: 2700,
    spawn: { x: 70, y: 420 },
    portal: { x: 2580, y: 416 },
    platforms: [
      { x: 0, y: 480, w: 500, h: 60 },
      { x: 750, y: 480, w: 480, h: 60 },
      { x: 1480, y: 480, w: 500, h: 60 },
      { x: 2240, y: 480, w: 460, h: 60 },
      { x: 240, y: 390, w: 130, h: 24 },
      { x: 400, y: 300, w: 130, h: 24 },
      { x: 230, y: 215, w: 130, h: 24 },
      { x: 900, y: 370, w: 160, h: 24 },
      { x: 1100, y: 290, w: 130, h: 24 },
      { x: 1600, y: 380, w: 160, h: 24 },
      { x: 1800, y: 290, w: 130, h: 24 },
      { x: 1960, y: 210, w: 130, h: 24 }
    ],
    movingPlatforms: [
      { x: 540, y: 425, toX: 670, toY: 425, w: 96, speed: 85 },
      { x: 1270, y: 415, toX: 1400, toY: 365, w: 96, speed: 95 },
      { x: 2020, y: 425, toX: 2160, toY: 425, w: 96, speed: 105 }
    ],
    spikes: [
      { x: 380, y: 464, w: 64 },
      { x: 1050, y: 464, w: 64 },
      { x: 1760, y: 464, w: 64 }
    ],
    electricTraps: [],
    fallingRocks: [],
    switches: [],
    doors: [],
    falseWalls: [],
    batteries: [
      { x: 300, y: 356, type: 'small' },
      { x: 290, y: 180, type: 'large', hidden: true },
      { x: 800, y: 446, type: 'small' },
      { x: 960, y: 336, type: 'small' },
      { x: 1160, y: 256, type: 'small' },
      { x: 1660, y: 346, type: 'large' },
      { x: 2020, y: 176, type: 'large', hidden: true },
      { x: 2360, y: 446, type: 'small' }
    ],
    boosters: [{ x: 1540, y: 446 }],
    crystals: [
      { x: 260, y: 180 },
      { x: 460, y: 266 },
      { x: 1130, y: 256 },
      { x: 1860, y: 256 },
      { x: 1990, y: 176 },
      { x: 2420, y: 446 }
    ],
    ammoPacks: [
      { x: 830, y: 448 },
      { x: 1580, y: 448 },
      { x: 2300, y: 448 }
    ],
    healthPacks: [
      { x: 980, y: 448 },
      { x: 1840, y: 448 }
    ],
    enemies: [
      { type: 'walker', x: 880, y: 446, minX: 780, maxX: 1020 },
      { type: 'flyer', x: 640, y: 260 },
      { type: 'flyer', x: 1360, y: 240 },
      { type: 'walker', x: 1620, y: 446, minX: 1500, maxX: 1730 },
      { type: 'flyer', x: 2120, y: 250 },
      { type: 'walker', x: 2380, y: 446, minX: 2260, maxX: 2500 }
    ]
  },

  {
    id: 3,
    name: 'SECTOR 3: ABYSSAL CRYO-CAVERN',
    bgType: 'cryo',
    rankTargets: { C: 800, B: 1300, A: 1850, S: 2400 },
    skyTop: '#020b1c',
    skyBottom: '#0a294f',
    accent: '#38bdf8',
    plate: '#102c54',
    trim: '#7dd3fc',
    width: 2850,
    spawn: { x: 70, y: 420 },
    portal: { x: 2720, y: 416 },
    platforms: [
      { x: 0, y: 480, w: 640, h: 60 },
      { x: 740, y: 480, w: 640, h: 60 },
      { x: 1480, y: 480, w: 640, h: 60 },
      { x: 2220, y: 480, w: 630, h: 60 },
      { x: 400, y: 90, w: 480, h: 24 },
      { x: 1200, y: 90, w: 640, h: 24 },
      { x: 280, y: 390, w: 130, h: 24 },
      { x: 480, y: 310, w: 160, h: 24 },
      { x: 896, y: 390, w: 160, h: 24 },
      { x: 1120, y: 330, w: 160, h: 24 },
      { x: 1620, y: 380, w: 130, h: 24 },
      { x: 1820, y: 290, w: 160, h: 24 },
      { x: 2360, y: 380, w: 130, h: 24 }
    ],
    movingPlatforms: [
      { x: 1360, y: 420, toX: 1460, toY: 365, w: 96, speed: 85 }
    ],
    spikes: [
      { x: 350, y: 464, w: 64 },
      { x: 1020, y: 464, w: 96 },
      { x: 1720, y: 464, w: 64 },
      { x: 2450, y: 464, w: 64 }
    ],
    electricTraps: [],
    fallingRocks: [
      { x: 460, y: 114 },
      { x: 780, y: 114 },
      { x: 1300, y: 114 },
      { x: 1650, y: 114 }
    ],
    switches: [],
    doors: [
      { id: 'bat_door_1', x: 2040, y: 384, type: 'battery', cost: 20 }
    ],
    falseWalls: [
      { x: 896, y: 294, w: 32, h: 96 }
    ],
    batteries: [
      { x: 340, y: 356, type: 'small' },
      { x: 560, y: 276, type: 'large' },
      { x: 990, y: 356, type: 'large', hidden: true },
      { x: 1200, y: 296, type: 'small' },
      { x: 1680, y: 346, type: 'small' },
      { x: 1900, y: 256, type: 'large' },
      { x: 2420, y: 346, type: 'small' }
    ],
    boosters: [{ x: 1530, y: 446 }],
    crystals: [
      { x: 520, y: 276 },
      { x: 950, y: 356 },
      { x: 1020, y: 356 },
      { x: 1880, y: 256 },
      { x: 2400, y: 346 }
    ],
    ammoPacks: [
      { x: 200, y: 448 },
      { x: 1180, y: 448 },
      { x: 1960, y: 448 }
    ],
    healthPacks: [
      { x: 820, y: 448 },
      { x: 1560, y: 448 },
      { x: 2300, y: 448 }
    ],
    enemies: [
      { type: 'walker', x: 520, y: 446, minX: 430, maxX: 610 },
      { type: 'flyer', x: 700, y: 250 },
      { type: 'walker', x: 1240, y: 446, minX: 1130, maxX: 1350 },
      { type: 'flyer', x: 1580, y: 230 },
      { type: 'strong', x: 1920, y: 436, minX: 1800, maxX: 2000 },
      { type: 'walker', x: 2560, y: 446, minX: 2510, maxX: 2680 }
    ]
  },

  {
    id: 4,
    name: 'SECTOR 4: CYBER FOUNDRY',
    bgType: 'foundry',
    rankTargets: { C: 1000, B: 1650, A: 2300, S: 3000 },
    skyTop: '#140c08',
    skyBottom: '#331c10',
    accent: '#ff9f1c',
    plate: '#36261d',
    trim: '#f97316',
    width: 3000,
    spawn: { x: 70, y: 420 },
    portal: { x: 2870, y: 416 },
    platforms: [
      { x: 0, y: 480, w: 672, h: 60 },
      { x: 800, y: 480, w: 704, h: 60 },
      { x: 1640, y: 480, w: 608, h: 60 },
      { x: 2360, y: 480, w: 640, h: 60 },
      { x: 260, y: 380, w: 160, h: 24 },
      { x: 460, y: 290, w: 160, h: 24 },
      { x: 900, y: 370, w: 192, h: 24 },
      { x: 1140, y: 270, w: 160, h: 24 },
      { x: 1760, y: 370, w: 160, h: 24 },
      { x: 1980, y: 280, w: 160, h: 24 },
      { x: 2480, y: 370, w: 160, h: 24 }
    ],
    movingPlatforms: [
      { x: 670, y: 425, toX: 760, toY: 375, w: 96, speed: 95 },
      { x: 1500, y: 410, toX: 1600, toY: 410, w: 96, speed: 110 },
      { x: 2240, y: 425, toX: 2330, toY: 355, w: 96, speed: 105 }
    ],
    spikes: [
      { x: 480, y: 464, w: 64 },
      { x: 1320, y: 464, w: 64 },
      { x: 2060, y: 464, w: 64 }
    ],
    electricTraps: [
      { x: 340, y: 416, period: 2100, offset: 0 },
      { x: 1020, y: 416, period: 1900, offset: 800 },
      { x: 1860, y: 416, period: 1800, offset: 400 },
      { x: 2580, y: 416, period: 1700, offset: 1000 }
    ],
    fallingRocks: [],
    switches: [
      { id: 'sw_fac_1', x: 520, y: 262, targetDoor: 'door_fac_1' },
      { id: 'sw_fac_2', x: 2040, y: 252, targetDoor: 'door_fac_2' }
    ],
    doors: [
      { id: 'door_fac_1', x: 1420, y: 384, type: 'locked' },
      { id: 'door_fac_2', x: 2740, y: 384, type: 'locked' }
    ],
    falseWalls: [],
    batteries: [
      { x: 320, y: 346, type: 'small' },
      { x: 560, y: 256, type: 'large' },
      { x: 980, y: 336, type: 'small' },
      { x: 1200, y: 236, type: 'large', hidden: true },
      { x: 1820, y: 336, type: 'small' },
      { x: 2540, y: 336, type: 'large' }
    ],
    boosters: [{ x: 860, y: 446 }, { x: 1710, y: 446 }],
    crystals: [
      { x: 480, y: 256 },
      { x: 1180, y: 236 },
      { x: 1240, y: 236 },
      { x: 1840, y: 336 },
      { x: 2100, y: 246 },
      { x: 2560, y: 336 }
    ],
    ammoPacks: [
      { x: 200, y: 448 },
      { x: 880, y: 448 },
      { x: 1700, y: 448 },
      { x: 2420, y: 448 }
    ],
    healthPacks: [
      { x: 1120, y: 448 },
      { x: 1960, y: 448 },
      { x: 2660, y: 448 }
    ],
    enemies: [
      { type: 'walker', x: 560, y: 446, minX: 520, maxX: 650 },
      { type: 'strong', x: 960, y: 436, minX: 830, maxX: 1000 },
      { type: 'flyer', x: 1220, y: 210 },
      { type: 'strong', x: 1780, y: 436, minX: 1670, maxX: 1840 },
      { type: 'flyer', x: 2140, y: 220 },
      { type: 'strong', x: 2520, y: 436, minX: 2400, maxX: 2560 }
    ]
  },

  {
    id: 5,
    name: 'SECTOR 5: PLASMA MELTDOWN',
    bgType: 'meltdown',
    rankTargets: { C: 1400, B: 2200, A: 3000, S: 3800 },
    skyTop: '#1f030a',
    skyBottom: '#520a1c',
    accent: '#ff2a54',
    plate: '#450d1a',
    trim: '#fb7185',
    width: 3150,
    spawn: { x: 70, y: 420 },
    portal: { x: 3020, y: 416, requiresBoss: true },
    platforms: [
      { x: 0, y: 480, w: 480, h: 60 },
      { x: 640, y: 480, w: 480, h: 60 },
      { x: 1280, y: 480, w: 512, h: 60 },
      { x: 1960, y: 480, w: 416, h: 60 },
      { x: 2440, y: 480, w: 710, h: 60 },
      { x: 260, y: 380, w: 130, h: 24 },
      { x: 760, y: 370, w: 160, h: 24 },
      { x: 960, y: 280, w: 130, h: 24 },
      { x: 1420, y: 370, w: 160, h: 24 },
      { x: 1640, y: 280, w: 130, h: 24 },
      { x: 2060, y: 370, w: 160, h: 24 },
      { x: 2520, y: 355, w: 130, h: 24 },
      { x: 2820, y: 355, w: 130, h: 24 }
    ],
    movingPlatforms: [
      { x: 480, y: 425, toX: 600, toY: 425, w: 96, speed: 115 },
      { x: 1120, y: 415, toX: 1240, toY: 360, w: 96, speed: 120 },
      { x: 1790, y: 425, toX: 1920, toY: 425, w: 96, speed: 125 }
    ],
    spikes: [
      { x: 320, y: 464, w: 64 },
      { x: 860, y: 464, w: 64 },
      { x: 1520, y: 464, w: 64 },
      { x: 2140, y: 464, w: 64 }
    ],
    electricTraps: [
      { x: 700, y: 416, period: 1650, offset: 0 },
      { x: 1360, y: 416, period: 1650, offset: 700 },
      { x: 2020, y: 416, period: 1550, offset: 300 }
    ],
    fallingRocks: [
      { x: 1000, y: 100 },
      { x: 1680, y: 100 }
    ],
    switches: [],
    doors: [],
    falseWalls: [],
    batteries: [
      { x: 310, y: 346, type: 'small' },
      { x: 1020, y: 246, type: 'large' },
      { x: 1700, y: 246, type: 'small' },
      { x: 2120, y: 336, type: 'large' },
      { x: 2580, y: 321, type: 'small' },
      { x: 2880, y: 321, type: 'small' }
    ],
    boosters: [{ x: 1460, y: 446 }, { x: 2510, y: 446 }],
    crystals: [
      { x: 280, y: 346 },
      { x: 1000, y: 246 },
      { x: 1680, y: 246 },
      { x: 2100, y: 336 },
      { x: 2560, y: 321 },
      { x: 2860, y: 321 }
    ],
    ammoPacks: [
      { x: 180, y: 448 },
      { x: 780, y: 448 },
      { x: 1440, y: 448 },
      { x: 2300, y: 448 },
      { x: 2660, y: 448 }
    ],
    healthPacks: [
      { x: 1100, y: 448 },
      { x: 1740, y: 448 },
      { x: 2480, y: 448 }
    ],
    enemies: [
      { type: 'walker', x: 400, y: 446, minX: 360, maxX: 460 },
      { type: 'flyer', x: 580, y: 240 },
      { type: 'strong', x: 960, y: 436, minX: 900, maxX: 1090 },
      { type: 'flyer', x: 1220, y: 220 },
      { type: 'strong', x: 1640, y: 436, minX: 1580, maxX: 1760 },
      { type: 'flyer', x: 2180, y: 210 },
      { type: 'miniboss', x: 2760, y: 420, minX: 2500, maxX: 2960 }
    ]
  },

  {
    id: 6,
    name: 'SECTOR 6: ORBITAL CORE',
    bgType: 'orbital',
    rankTargets: { C: 1800, B: 2700, A: 3700, S: 4800 },
    skyTop: '#02030d',
    skyBottom: '#0b1842',
    accent: '#00f5d4',
    plate: '#13224a',
    trim: '#60a5fa',
    width: 3400,
    spawn: { x: 70, y: 420 },
    portal: { x: 3270, y: 416, requiresBoss: true },
    platforms: [
      { x: 0, y: 480, w: 512, h: 60 },
      { x: 672, y: 480, w: 544, h: 60 },
      { x: 1380, y: 480, w: 576, h: 60 },
      { x: 2100, y: 480, w: 416, h: 60 },
      { x: 2580, y: 480, w: 820, h: 60 },
      { x: 250, y: 380, w: 130, h: 24 },
      { x: 400, y: 290, w: 130, h: 24 },
      { x: 820, y: 370, w: 160, h: 24 },
      { x: 1020, y: 270, w: 160, h: 24 },
      { x: 1540, y: 370, w: 160, h: 24 },
      { x: 1740, y: 270, w: 160, h: 24 },
      { x: 2220, y: 370, w: 160, h: 24 },
      { x: 2660, y: 350, w: 140, h: 24 },
      { x: 2980, y: 350, w: 140, h: 24 }
    ],
    movingPlatforms: [
      { x: 510, y: 425, toX: 630, toY: 375, w: 96, speed: 120 },
      { x: 1220, y: 415, toX: 1340, toY: 415, w: 96, speed: 125 },
      { x: 1950, y: 415, toX: 2060, toY: 365, w: 96, speed: 125 }
    ],
    spikes: [
      { x: 350, y: 464, w: 64 },
      { x: 920, y: 464, w: 64 },
      { x: 1620, y: 464, w: 64 },
      { x: 2280, y: 464, w: 64 }
    ],
    electricTraps: [
      { x: 740, y: 416, period: 1550, offset: 0 },
      { x: 1460, y: 416, period: 1450, offset: 500 },
      { x: 2160, y: 416, period: 1450, offset: 900 }
    ],
    fallingRocks: [
      { x: 860, y: 90 },
      { x: 1580, y: 90 }
    ],
    switches: [
      { id: 'sw_fin_1', x: 1080, y: 242, targetDoor: 'door_fin_1' }
    ],
    doors: [
      { id: 'door_fin_1', x: 1890, y: 384, type: 'locked' },
      { id: 'door_fin_bat', x: 2470, y: 384, type: 'battery', cost: 25 }
    ],
    falseWalls: [
      { x: 1740, y: 174, w: 32, h: 96 }
    ],
    batteries: [
      { x: 310, y: 346, type: 'small' },
      { x: 460, y: 256, type: 'large' },
      { x: 1060, y: 236, type: 'small' },
      { x: 1840, y: 236, type: 'large', hidden: true },
      { x: 2280, y: 336, type: 'large' },
      { x: 2730, y: 316, type: 'small' },
      { x: 3050, y: 316, type: 'large' }
    ],
    boosters: [{ x: 840, y: 446 }, { x: 2630, y: 446 }],
    crystals: [
      { x: 430, y: 256 },
      { x: 1030, y: 236 },
      { x: 1800, y: 236 },
      { x: 2250, y: 336 },
      { x: 2700, y: 316 },
      { x: 3020, y: 316 }
    ],
    ammoPacks: [
      { x: 180, y: 448 },
      { x: 800, y: 448 },
      { x: 1520, y: 448 },
      { x: 2140, y: 448 },
      { x: 2630, y: 448 },
      { x: 2920, y: 448 }
    ],
    healthPacks: [
      { x: 1160, y: 448 },
      { x: 1820, y: 448 },
      { x: 2680, y: 448 },
      { x: 3120, y: 448 }
    ],
    enemies: [
      { type: 'walker', x: 430, y: 446, minX: 390, maxX: 490 },
      { type: 'flyer', x: 600, y: 220 },
      { type: 'strong', x: 1020, y: 436, minX: 960, maxX: 1180 },
      { type: 'flyer', x: 1320, y: 210 },
      { type: 'strong', x: 1700, y: 436, minX: 1660, maxX: 1860 },
      { type: 'flyer', x: 2020, y: 200 },
      { type: 'walker', x: 2380, y: 446, minX: 2330, maxX: 2450 },
      { type: 'finalboss', x: 2920, y: 400, minX: 2630, maxX: 3180 }
    ]
  }
];
