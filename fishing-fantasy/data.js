// Core game data for FISHING FANTASY

const RARITY_CONFIG = {
  Common: {
    label: 'Common',
    weight: 60,
    color: '#8ed081',
    glow: 'rgba(142, 208, 129, 0.4)'
  },
  Rare: {
    label: 'Rare',
    weight: 26,
    color: '#4da6ff',
    glow: 'rgba(77, 166, 255, 0.55)'
  },
  Epic: {
    label: 'Epic',
    weight: 11,
    color: '#c46bff',
    glow: 'rgba(196, 107, 255, 0.65)'
  },
  Legendary: {
    label: 'Legendary',
    weight: 3,
    color: '#ffae2b',
    glow: 'rgba(255, 174, 43, 0.85)'
  }
};

const CREATURES = [
  {
    id: 'fairy_fish',
    name: 'Fairy Fish',
    rarity: 'Common',
    difficulty: 2,
    catchPoints: 15,
    biteMin: 1.4,
    biteMax: 3.0,
    xp: 22,
    catchBonus: 5,
    sellPrice: 28,
    desc: 'Tiny glowing fish with shimmering magical wings.',
    swimSpeed: 38
  },
  {
    id: 'mushroom_fish',
    name: 'Mushroom Fish',
    rarity: 'Common',
    difficulty: 2.5,
    catchPoints: 18,
    biteMin: 1.6,
    biteMax: 3.3,
    xp: 26,
    catchBonus: 6,
    sellPrice: 34,
    desc: 'Spotted mushroom-shaped underwater creature that puffs glowing spores.',
    swimSpeed: 28
  },
  {
    id: 'jelly_spirit',
    name: 'Jelly Spirit',
    rarity: 'Rare',
    difficulty: 4.2,
    catchPoints: 42,
    biteMin: 1.8,
    biteMax: 3.8,
    xp: 55,
    catchBonus: 12,
    sellPrice: 78,
    desc: 'Floating translucent jelly-like magical spirit.',
    swimSpeed: 24
  },
  {
    id: 'bee_fish',
    name: 'Bee Fish',
    rarity: 'Common',
    difficulty: 3.0,
    catchPoints: 22,
    biteMin: 1.3,
    biteMax: 2.8,
    xp: 32,
    catchBonus: 8,
    sellPrice: 45,
    desc: 'Yellow and black striped fish with tiny buzzing wings.',
    swimSpeed: 48
  },
  {
    id: 'candy_fish',
    name: 'Candy Fish',
    rarity: 'Common',
    difficulty: 3.2,
    catchPoints: 25,
    biteMin: 1.5,
    biteMax: 3.1,
    xp: 36,
    catchBonus: 9,
    sellPrice: 52,
    desc: 'Colourful peppermint-swirl fish that smells like sugar.',
    swimSpeed: 42
  },
  {
    id: 'snake_fish',
    name: 'Snake Fish',
    rarity: 'Rare',
    difficulty: 4.8,
    catchPoints: 50,
    biteMin: 1.7,
    biteMax: 3.6,
    xp: 68,
    catchBonus: 16,
    sellPrice: 98,
    desc: 'Long serpentine swimmer that weaves rapidly through currents.',
    swimSpeed: 56
  },
  {
    id: 'ghost_fish',
    name: 'Ghost Fish',
    rarity: 'Common',
    difficulty: 3.8,
    catchPoints: 29,
    biteMin: 1.6,
    biteMax: 3.5,
    xp: 48,
    catchBonus: 12,
    sellPrice: 70,
    desc: 'Transparent spectral fish that phases in and out of sight.',
    swimSpeed: 34
  },
  {
    id: 'skull_fish',
    name: 'Skull Fish',
    rarity: 'Rare',
    difficulty: 5.5,
    catchPoints: 58,
    biteMin: 1.9,
    biteMax: 3.9,
    xp: 85,
    catchBonus: 20,
    sellPrice: 135,
    desc: 'Dark armored creature with an eerie bone-white skull head.',
    swimSpeed: 44
  },
  {
    id: 'shadow_serpent',
    name: 'Shadow Serpent',
    rarity: 'Epic',
    difficulty: 7.4,
    catchPoints: 115,
    biteMin: 2.2,
    biteMax: 4.4,
    xp: 175,
    catchBonus: 42,
    sellPrice: 290,
    desc: 'Rare dark underwater serpent wreathed in violet mist.',
    swimSpeed: 64
  },
  {
    id: 'crystal_fish',
    name: 'Crystal Fish',
    rarity: 'Rare',
    difficulty: 5.8,
    catchPoints: 64,
    biteMin: 1.8,
    biteMax: 3.8,
    xp: 110,
    catchBonus: 26,
    sellPrice: 175,
    desc: 'Transparent icy body housing refracting glowing crystals.',
    swimSpeed: 40
  },
  {
    id: 'moon_fish',
    name: 'Moon Fish',
    rarity: 'Rare',
    difficulty: 6.2,
    catchPoints: 70,
    biteMin: 2.0,
    biteMax: 4.2,
    xp: 125,
    catchBonus: 30,
    sellPrice: 195,
    desc: 'Luminous crescent-finned creature that glows brightest under starlight.',
    swimSpeed: 36
  },
  {
    id: 'electric_eel_monster',
    name: 'Electric Eel Monster',
    rarity: 'Epic',
    difficulty: 7.8,
    catchPoints: 140,
    biteMin: 2.1,
    biteMax: 4.3,
    xp: 210,
    catchBonus: 50,
    sellPrice: 340,
    desc: 'Fierce abyssal eel crackling with arcs of golden lightning.',
    swimSpeed: 68
  },
  {
    id: 'lava_fish',
    name: 'Lava Fish',
    rarity: 'Rare',
    difficulty: 6.8,
    catchPoints: 78,
    biteMin: 2.0,
    biteMax: 4.0,
    xp: 155,
    catchBonus: 38,
    sellPrice: 245,
    desc: 'Molten-scaled creature radiating heat from glowing magma cracks.',
    swimSpeed: 50
  },
  {
    id: 'dragon_fish',
    name: 'Dragon Fish',
    rarity: 'Epic',
    difficulty: 8.5,
    catchPoints: 175,
    biteMin: 2.3,
    biteMax: 4.6,
    xp: 280,
    catchBonus: 70,
    sellPrice: 460,
    desc: 'Fierce miniature underwater dragon with horned crest and whiskers.',
    swimSpeed: 62
  },
  {
    id: 'golden_phoenix_fish',
    name: 'Golden Phoenix Fish',
    rarity: 'Legendary',
    difficulty: 9.6,
    catchPoints: 380,
    biteMin: 2.6,
    biteMax: 5.0,
    xp: 650,
    catchBonus: 180,
    sellPrice: 1200,
    desc: 'Mythical golden-winged legend trailing solar embers beneath the waves.',
    swimSpeed: 76
  }
];

const CREATURE_BY_ID = Object.fromEntries(CREATURES.map((c) => [c.id, c]));

const LOCATIONS = [
  {
    id: 'fairy_pond',
    name: 'Fairy Forest Pond',
    cost: 0,
    minLevel: 1,
    difficultyMult: 1.0,
    rewardMult: 1.0,
    description: 'Magical forest with glowing plants, fireflies, and gentle fairy creatures.',
    creatures: ['fairy_fish', 'mushroom_fish', 'jelly_spirit', 'moon_fish'],
    returningId: 'moon_fish',
    theme: {
      skyTop: '#162844',
      skyBottom: '#2b5868',
      horizon: '#1e4248',
      waterTop: '#248f8d',
      waterBottom: '#0d3646',
      waterSurface: '#7df5e8',
      bankColor: '#29573b',
      bankTop: '#489157',
      ambientType: 'fireflies'
    }
  },
  {
    id: 'honey_valley',
    name: 'Honey Valley',
    cost: 250,
    minLevel: 2,
    difficultyMult: 1.08,
    rewardMult: 1.15,
    description: 'Golden sunlit waters, cascading honey waterfalls, and buzzing bee creatures.',
    creatures: ['bee_fish', 'candy_fish', 'snake_fish', 'fairy_fish'],
    returningId: 'fairy_fish',
    theme: {
      skyTop: '#4b3869',
      skyBottom: '#d98a4e',
      horizon: '#8f5932',
      waterTop: '#d99826',
      waterBottom: '#78460b',
      waterSurface: '#ffe278',
      bankColor: '#694e25',
      bankTop: '#96a83b',
      ambientType: 'pollen'
    }
  },
  {
    id: 'shadow_swamp',
    name: 'Shadow Swamp',
    cost: 800,
    minLevel: 4,
    difficultyMult: 1.16,
    rewardMult: 1.3,
    description: 'Dark purple bog with bubbling toxins, twisted trees, and mysterious creatures.',
    creatures: ['ghost_fish', 'skull_fish', 'shadow_serpent', 'snake_fish'],
    returningId: 'snake_fish',
    theme: {
      skyTop: '#130c24',
      skyBottom: '#2d1c47',
      horizon: '#1b112e',
      waterTop: '#492569',
      waterBottom: '#1c0b2e',
      waterSurface: '#b56bff',
      bankColor: '#251a33',
      bankTop: '#3e4232',
      ambientType: 'spores'
    }
  },
  {
    id: 'frozen_lake',
    name: 'Frozen Dream Lake',
    cost: 2000,
    minLevel: 7,
    difficultyMult: 1.24,
    rewardMult: 1.5,
    description: 'Crystalline glacial lake under aurora skies with snow and crystal creatures.',
    creatures: ['crystal_fish', 'moon_fish', 'electric_eel_monster', 'jelly_spirit'],
    returningId: 'jelly_spirit',
    theme: {
      skyTop: '#0b1936',
      skyBottom: '#1c4f73',
      horizon: '#27688a',
      waterTop: '#3798c9',
      waterBottom: '#113a5e',
      waterSurface: '#b5f3ff',
      bankColor: '#4c6d8a',
      bankTop: '#d7f3ff',
      ambientType: 'snow'
    }
  },
  {
    id: 'dragons_abyss',
    name: "Dragon's Abyss",
    cost: 5000,
    minLevel: 10,
    difficultyMult: 1.32,
    rewardMult: 1.75,
    description: 'Volcanic fantasy chasm with ember-lit waters and legendary dragonkin.',
    creatures: ['lava_fish', 'dragon_fish', 'golden_phoenix_fish', 'electric_eel_monster'],
    returningId: 'electric_eel_monster',
    theme: {
      skyTop: '#1c080d',
      skyBottom: '#57151a',
      horizon: '#360c12',
      waterTop: '#7d1e1e',
      waterBottom: '#26060b',
      waterSurface: '#ff7a33',
      bankColor: '#2b191d',
      bankTop: '#4f2424',
      ambientType: 'embers'
    }
  }
];

const LOCATION_BY_ID = Object.fromEntries(LOCATIONS.map((l) => [l.id, l]));

const RODS = [
  {
    id: 'twig_rod',
    name: 'Twig Rod',
    cost: 0,
    minLevel: 1,
    biteSpeedMult: 1.0,
    catchZoneBonus: 0,
    luckBonus: 0,
    color: '#9c6b3f',
    tipColor: '#d9b589',
    desc: 'A humble wooden branch. Reliable for beginners.'
  },
  {
    id: 'glowwood_rod',
    name: 'Glowwood Rod',
    cost: 160,
    minLevel: 2,
    biteSpeedMult: 1.2,
    catchZoneBonus: 8,
    luckBonus: 0.12,
    color: '#3aa885',
    tipColor: '#7fffd4',
    desc: 'Carved from enchanted timber. Faster bites and wider catch bar.'
  },
  {
    id: 'amber_rod',
    name: 'Honeycomb Rod',
    cost: 550,
    minLevel: 4,
    biteSpeedMult: 1.4,
    catchZoneBonus: 16,
    luckBonus: 0.25,
    color: '#e09f24',
    tipColor: '#ffe77a',
    desc: 'Infused with golden nectar to attract rarer creatures.'
  },
  {
    id: 'frost_rod',
    name: 'Crystal Frost Rod',
    cost: 1600,
    minLevel: 6,
    biteSpeedMult: 1.65,
    catchZoneBonus: 24,
    luckBonus: 0.45,
    color: '#4ea8e8',
    tipColor: '#c9f5ff',
    desc: 'Tempered in glacial magic for steady reeling against Epic fish.'
  },
  {
    id: 'phoenix_rod',
    name: 'Dragonfire Rod',
    cost: 4200,
    minLevel: 9,
    biteSpeedMult: 1.95,
    catchZoneBonus: 34,
    luckBonus: 0.75,
    color: '#d93d3d',
    tipColor: '#ffcf4d',
    desc: 'Masterwork rod forged for taming Legendary abyssal beasts.'
  }
];

const ROD_BY_ID = Object.fromEntries(RODS.map((r) => [r.id, r]));

const BAITS = [
  {
    id: 'none',
    name: 'No Bait',
    cost: 0,
    packSize: 0,
    biteSpeedMult: 1.0,
    luckBonus: 0,
    desc: 'Fish using only your bare hook.'
  },
  {
    id: 'glow_worm',
    name: 'Glowberry Bait (x10)',
    cost: 45,
    packSize: 10,
    biteSpeedMult: 1.25,
    luckBonus: 0.15,
    desc: 'Sweet luminous berries that speed up bites.'
  },
  {
    id: 'starlight_lure',
    name: 'Starlight Lure (x10)',
    cost: 140,
    packSize: 10,
    biteSpeedMult: 1.45,
    luckBonus: 0.35,
    desc: 'Sparkling arcane bait that draws Rare & Epic creatures.'
  },
  {
    id: 'phoenix_nectar',
    name: 'Phoenix Nectar (x8)',
    cost: 360,
    packSize: 8,
    biteSpeedMult: 1.75,
    luckBonus: 0.75,
    desc: 'Mythic essence that dramatically boosts Legendary encounter odds.'
  }
];

const BAIT_BY_ID = Object.fromEntries(BAITS.map((b) => [b.id, b]));

const UPGRADES = [
  {
    id: 'click_strength',
    name: 'Click Strength',
    desc: 'Increases catch progress earned per click.',
    levels: [1, 2, 3, 5, 8, 12],
    prices: [60, 150, 350, 800, 1800],
    formatEffect: (val) => `${val} pts / click`
  },
  {
    id: 'multi_click',
    name: 'Multi-Click',
    desc: 'Each physical click registers multiple catch hits.',
    levels: [1, 2, 3, 5, 10],
    prices: [120, 350, 900, 2400],
    formatEffect: (val) => `${val}x hits`
  },
  {
    id: 'reel_speed',
    name: 'Advanced Fishing Reel',
    desc: 'Reduces delay between registered clicks for rapid reeling.',
    levels: [65, 50, 38, 25, 14, 0],
    prices: [90, 220, 500, 1100, 2200],
    formatEffect: (val) => (val === 0 ? 'Instant (0ms)' : `${val}ms delay`)
  },
  {
    id: 'crit_click',
    name: 'Critical Click',
    desc: 'Chance for a click to deal bonus critical progress.',
    levels: [
      { chance: 0, mult: 1.5 },
      { chance: 0.10, mult: 2.0 },
      { chance: 0.18, mult: 2.5 },
      { chance: 0.26, mult: 3.0 },
      { chance: 0.35, mult: 4.0 }
    ],
    prices: [100, 260, 620, 1450],
    formatEffect: (val) => `${Math.round(val.chance * 100)}% (${val.mult}x)`
  },
  {
    id: 'auto_reel',
    name: 'Auto Reel',
    desc: 'Automatically generates catch progress every second.',
    levels: [0, 2, 5, 10, 18, 30],
    prices: [400, 1000, 2200, 4500, 9000],
    formatEffect: (val) => `${val} pts / sec`
  }
];

const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

function xpForLevel(level) {
  return Math.floor(80 * Math.pow(1.28, level - 1));
}
