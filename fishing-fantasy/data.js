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
    name: 'Glitter Wing-Bloop',
    rarity: 'Common',
    difficulty: 2,
    catchPoints: 45,
    biteMin: 1.4,
    biteMax: 3.0,
    xp: 22,
    catchBonus: 1,
    sellPrice: 6,
    desc: 'Tiny glowing weirdo with sparkly fairy wings that hums off-key.',
    swimSpeed: 38
  },
  {
    id: 'mushroom_fish',
    name: 'Boing-Shroom Blorp',
    rarity: 'Common',
    difficulty: 2.5,
    catchPoints: 48,
    biteMin: 1.6,
    biteMax: 3.3,
    xp: 26,
    catchBonus: 1,
    sellPrice: 8,
    desc: 'Bouncy mushroom-headed underwater creature that puffs silly spores.',
    swimSpeed: 28
  },
  {
    id: 'jelly_spirit',
    name: 'Wobbly Goo-Phantom',
    rarity: 'Rare',
    difficulty: 4.2,
    catchPoints: 90,
    biteMin: 1.8,
    biteMax: 3.8,
    xp: 55,
    catchBonus: 3,
    sellPrice: 20,
    desc: 'Floating jiggly jelly-blob that wobbles suspiciously.',
    swimSpeed: 24
  },
  {
    id: 'bee_fish',
    name: 'Buzzy Honey-Chonk',
    rarity: 'Common',
    difficulty: 3.0,
    catchPoints: 52,
    biteMin: 1.3,
    biteMax: 2.8,
    xp: 32,
    catchBonus: 2,
    sellPrice: 10,
    desc: 'Chubby yellow-and-black striped swimmer with tiny buzzing wings.',
    swimSpeed: 48
  },
  {
    id: 'candy_fish',
    name: 'Sugar-Chomp Fizzler',
    rarity: 'Common',
    difficulty: 3.2,
    catchPoints: 58,
    biteMin: 1.5,
    biteMax: 3.1,
    xp: 36,
    catchBonus: 2,
    sellPrice: 12,
    desc: 'Hyperactive peppermint-swirl creature that smells like cotton candy.',
    swimSpeed: 42
  },
  {
    id: 'snake_fish',
    name: 'Noodle Wiggle-Hiss',
    rarity: 'Rare',
    difficulty: 4.8,
    catchPoints: 98,
    biteMin: 1.7,
    biteMax: 3.6,
    xp: 68,
    catchBonus: 4,
    sellPrice: 24,
    desc: 'Ridiculously long green pool-noodle creature that zigzags nonstop.',
    swimSpeed: 56
  },
  {
    id: 'ghost_fish',
    name: 'Boo-Boo Floaty-Sheet',
    rarity: 'Common',
    difficulty: 3.8,
    catchPoints: 60,
    biteMin: 1.6,
    biteMax: 3.5,
    xp: 48,
    catchBonus: 2,
    sellPrice: 15,
    desc: 'Spooky-cute bedsheet ghost that yells "boo!" underwater.',
    swimSpeed: 34
  },
  {
    id: 'skull_fish',
    name: 'Clack-Jaw Bone-Boi',
    rarity: 'Rare',
    difficulty: 5.5,
    catchPoints: 104,
    biteMin: 1.9,
    biteMax: 3.9,
    xp: 85,
    catchBonus: 4,
    sellPrice: 30,
    desc: 'Rattling skeleton-headed weirdo with glowing red eyes.',
    swimSpeed: 44
  },
  {
    id: 'shadow_serpent',
    name: 'Sneaky Purple Slink-Beast',
    rarity: 'Epic',
    difficulty: 7.4,
    catchPoints: 200,
    biteMin: 2.2,
    biteMax: 4.4,
    xp: 175,
    catchBonus: 8,
    sellPrice: 68,
    desc: 'Mysterious violet danger-noodle wrapped in shadowy mist.',
    swimSpeed: 64
  },
  {
    id: 'crystal_fish',
    name: 'Shiny Crunch-Rocko',
    rarity: 'Rare',
    difficulty: 5.8,
    catchPoints: 110,
    biteMin: 1.8,
    biteMax: 3.8,
    xp: 110,
    catchBonus: 5,
    sellPrice: 36,
    desc: 'See-through icy oddball stuffed with clinking glowing crystals.',
    swimSpeed: 40
  },
  {
    id: 'moon_fish',
    name: 'Moo-Fish (Cow-Blub)',
    rarity: 'Rare',
    difficulty: 6.2,
    catchPoints: 115,
    biteMin: 2.0,
    biteMax: 4.2,
    xp: 125,
    catchBonus: 5,
    sellPrice: 42,
    desc: 'Weird crescent-horned sea-cow creature that moos at the moon.',
    swimSpeed: 36
  },
  {
    id: 'electric_eel_monster',
    name: 'Bow-Bow Zap-Hound',
    rarity: 'Epic',
    difficulty: 7.8,
    catchPoints: 225,
    biteMin: 2.1,
    biteMax: 4.3,
    xp: 210,
    catchBonus: 10,
    sellPrice: 82,
    desc: 'Barking lightning-eel monster that yaps "bow-bow!" with electric sparks.',
    swimSpeed: 68
  },
  {
    id: 'lava_fish',
    name: 'Spicy Magma-Burp',
    rarity: 'Rare',
    difficulty: 6.8,
    catchPoints: 120,
    biteMin: 2.0,
    biteMax: 4.0,
    xp: 155,
    catchBonus: 6,
    sellPrice: 48,
    desc: 'Super-spicy molten rock creature that burps tiny lava bubbles.',
    swimSpeed: 50
  },
  {
    id: 'dragon_fish',
    name: 'Snort-Fire Mini-Chonk',
    rarity: 'Epic',
    difficulty: 8.5,
    catchPoints: 250,
    biteMin: 2.3,
    biteMax: 4.6,
    xp: 280,
    catchBonus: 12,
    sellPrice: 110,
    desc: 'Grumpy miniature underwater dragon with oversized golden horns.',
    swimSpeed: 62
  },
  {
    id: 'golden_phoenix_fish',
    name: 'Ultra Bling-Cluck Phoenix',
    rarity: 'Legendary',
    difficulty: 9.6,
    catchPoints: 500,
    biteMin: 2.6,
    biteMax: 5.0,
    xp: 650,
    catchBonus: 25,
    sellPrice: 320,
    desc: 'Legendary golden space-chicken of the abyss trailing solar embers.',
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
    easyRarities: ['Common'],
    easyDiscount: 0.20,
    masteryGain: 1,
    rarityBonus: { Common: 1.1 },
    specialtyLabel: 'Easy Commons (-20% catch pts)',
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
    cost: 450,
    minLevel: 2,
    difficultyMult: 1.08,
    rewardMult: 1.12,
    easyRarities: ['Rare'],
    easyDiscount: 0.20,
    masteryGain: 1,
    rarityBonus: { Rare: 1.35 },
    specialtyLabel: 'Rare Haven (-20% Rare pts & +Rare odds)',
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
    cost: 1400,
    minLevel: 4,
    difficultyMult: 1.16,
    rewardMult: 1.24,
    easyRarities: ['Epic'],
    easyDiscount: 0.20,
    masteryGain: 1,
    rarityBonus: { Epic: 1.4 },
    specialtyLabel: 'Epic Bog (-20% Epic pts & +Epic odds)',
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
    cost: 3500,
    minLevel: 7,
    difficultyMult: 1.24,
    rewardMult: 1.4,
    easyRarities: ['Rare'],
    easyDiscount: 0.15,
    masteryGain: 2,
    rarityBonus: { Rare: 1.25 },
    specialtyLabel: '2x Fish Mastery & -15% Rare pts',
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
    cost: 8500,
    minLevel: 10,
    difficultyMult: 1.32,
    rewardMult: 1.6,
    easyRarities: ['Epic', 'Legendary'],
    easyDiscount: 0.15,
    masteryGain: 1,
    rarityBonus: { Epic: 1.3, Legendary: 1.8 },
    specialtyLabel: 'Legendary Surge (-15% Epic/Leg pts & +Leg odds)',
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
    cost: 280,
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
    cost: 900,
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
    cost: 2500,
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
    cost: 6000,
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
    cost: 65,
    packSize: 10,
    biteSpeedMult: 1.25,
    luckBonus: 0.15,
    desc: 'Sweet luminous berries that speed up bites.'
  },
  {
    id: 'starlight_lure',
    name: 'Starlight Lure (x10)',
    cost: 210,
    packSize: 10,
    biteSpeedMult: 1.45,
    luckBonus: 0.35,
    desc: 'Sparkling arcane bait that draws Rare & Epic creatures.'
  },
  {
    id: 'phoenix_nectar',
    name: 'Phoenix Nectar (x8)',
    cost: 520,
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
    levels: [1, 2, 3, 4, 5, 6],
    prices: [80, 180, 380, 750, 1400],
    minLevels: [1, 2, 4, 7, 10],
    formatEffect: (val) => `${val} pts / click`
  },
  {
    id: 'multi_click',
    name: 'Multi-Click',
    desc: 'Each physical click registers multiple catch hits.',
    levels: [1, 2, 3, 4, 5],
    prices: [160, 420, 950, 2000],
    minLevels: [2, 5, 8, 12],
    formatEffect: (val) => `${val}x hits`
  },
  {
    id: 'reel_speed',
    name: 'Advanced Fishing Reel',
    desc: 'Reduces delay between registered clicks for rapid reeling.',
    levels: [65, 50, 38, 25, 14, 0],
    prices: [100, 240, 520, 1050, 2100],
    minLevels: [1, 3, 6, 9, 12],
    formatEffect: (val) => (val === 0 ? 'Instant (0ms)' : `${val}ms delay`)
  },
  {
    id: 'crit_click',
    name: 'Critical Click',
    desc: 'Chance for a click to deal bonus critical progress.',
    levels: [
      { chance: 0, mult: 1.5 },
      { chance: 0.08, mult: 1.6 },
      { chance: 0.14, mult: 1.8 },
      { chance: 0.20, mult: 2.0 },
      { chance: 0.28, mult: 2.2 }
    ],
    prices: [120, 280, 620, 1300],
    minLevels: [2, 4, 7, 11],
    formatEffect: (val) => `${Math.round(val.chance * 100)}% (${val.mult}x)`
  },
  {
    id: 'auto_reel',
    name: 'Auto Reel',
    desc: 'Automatically generates catch progress every second.',
    levels: [0, 2, 5, 10, 18, 30],
    prices: [450, 1000, 2000, 3800, 6500],
    minLevels: [4, 7, 10, 14, 18],
    formatEffect: (val) => `${val} pts / sec`
  }
];

const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

function xpForLevel(level) {
  return Math.floor(80 * Math.pow(1.28, level - 1));
}

function getFishMasteryLevel(catchCount = 0) {
  // Easy leveling: +1 Fish Level every 2 catches!
  return 1 + Math.floor(catchCount / 2);
}

function getPassiveIncomePerSec(playerLevel, loc) {
  const mult = loc ? loc.rewardMult : 1;
  return Number((playerLevel * mult * 0.25).toFixed(2));
}

function getFishQualityOdds(fishLv) {
  // Per-fish quality odds based on THIS fish's own Fish Level (Lv 1: 80/16/3/1 -> Lv 20: 20/40/30/10)
  const t = Math.min(1, Math.max(0, (fishLv - 1) / 19));
  return {
    Common: Math.round(80 - 60 * t),
    Rare: Math.round(16 + 24 * t),
    Epic: Math.round(3 + 27 * t),
    Legendary: Math.round(1 + 9 * t)
  };
}

function rollFishQuality(fishLv) {
  const odds = getFishQualityOdds(fishLv);
  const total = odds.Common + odds.Rare + odds.Epic + odds.Legendary;
  let r = Math.random() * total;
  for (const rar of ['Common', 'Rare', 'Epic', 'Legendary']) {
    r -= odds[rar];
    if (r <= 0) return rar;
  }
  return 'Common';
}

const QUALITY_SELL_MULT = {
  Common: 1.0,
  Rare: 1.6,
  Epic: 2.6,
  Legendary: 5.0,
  Secret: 8.0
};

const HIDDEN_CREATURES = [
  {
    id: 'hidden_prism_wisp',
    pondId: 'fairy_pond',
    name: 'Starlight Prism-Wisp',
    rarity: 'Secret',
    catchPoints: 250,
    biteMin: 1.2,
    biteMax: 2.2,
    xp: 600,
    catchBonus: 80,
    sellPrice: 400,
    desc: 'A 0.5% hidden pond spirit shimmering in rainbow starlight.',
    swimSpeed: 72
  },
  {
    id: 'hidden_royal_jelly',
    pondId: 'honey_valley',
    name: 'Golden Crown-Nectar',
    rarity: 'Secret',
    catchPoints: 320,
    biteMin: 1.3,
    biteMax: 2.4,
    xp: 800,
    catchBonus: 110,
    sellPrice: 550,
    desc: 'A 0.5% hidden royal honey-jelly wearing a sparkling crown.',
    swimSpeed: 70
  },
  {
    id: 'hidden_void_eye',
    pondId: 'shadow_swamp',
    name: 'Abyssal Blink-Orb',
    rarity: 'Secret',
    catchPoints: 400,
    biteMin: 1.4,
    biteMax: 2.5,
    xp: 1100,
    catchBonus: 150,
    sellPrice: 750,
    desc: 'A 0.5% hidden swamp phantom that blinks with neon-violet light.',
    swimSpeed: 74
  },
  {
    id: 'hidden_aurora_fox',
    pondId: 'frozen_lake',
    name: 'Aurora Frost-Spirit',
    rarity: 'Secret',
    catchPoints: 480,
    biteMin: 1.5,
    biteMax: 2.6,
    xp: 1500,
    catchBonus: 200,
    sellPrice: 1000,
    desc: 'A 0.5% hidden glacial spirit woven from northern aurora lights.',
    swimSpeed: 78
  },
  {
    id: 'hidden_cosmic_wyrm',
    pondId: 'dragons_abyss',
    name: 'Celestial Ember-Wyrm',
    rarity: 'Secret',
    catchPoints: 560,
    biteMin: 1.6,
    biteMax: 2.8,
    xp: 2000,
    catchBonus: 300,
    sellPrice: 1500,
    desc: 'A 0.5% hidden cosmic wyrm forged from starfire and abyssal embers.',
    swimSpeed: 84
  }
];

const BUFF_ITEMS = [
  {
    id: 'buff_luck',
    name: 'Lucky Clover Potion (5 min)',
    cost: 180,
    durationSec: 300,
    effectLabel: '+50% Luck',
    desc: 'Boosts Rare, Epic & Legendary encounter odds for 5 minutes.'
  },
  {
    id: 'buff_strength',
    name: 'Titan Click Elixir (5 min)',
    cost: 220,
    durationSec: 300,
    effectLabel: '+4 Click Power',
    desc: 'Grants +4 free Click Strength on every click for 5 minutes.'
  },
  {
    id: 'buff_multi',
    name: 'Frenzy Multi-Hit Tonic (5 min)',
    cost: 320,
    durationSec: 300,
    effectLabel: '+1x Multi-Click',
    desc: 'Adds +1x bonus hit to every physical click for 5 minutes.'
  },
  {
    id: 'buff_coins',
    name: 'Golden Tide Charm (5 min)',
    cost: 280,
    durationSec: 300,
    effectLabel: '2x Coins',
    desc: 'Doubles catch & passive pond coin rewards for 5 minutes.'
  }
];

const BUFF_BY_ID = Object.fromEntries(BUFF_ITEMS.map((b) => [b.id, b]));

const HIDDEN_BY_POND = Object.fromEntries(HIDDEN_CREATURES.map((h) => [h.pondId, h]));
const HIDDEN_BY_ID = Object.fromEntries(HIDDEN_CREATURES.map((h) => [h.id, h]));

function getAnyCreature(id) {
  return CREATURE_BY_ID[id] || HIDDEN_BY_ID[id];
}

function getFishEncounterWeight(creature, fishLv, luckBonus = 0, loc = null) {
  // Per-fish rarity scaling driven by THIS fish's own Fish Level (1..16+)
  const t = Math.min(1, Math.max(0, (fishLv - 1) / 15));
  let w;
  if (creature.rarity === 'Common') {
    w = Math.max(15, 80 - 60 * t - luckBonus * 14);
  } else if (creature.rarity === 'Rare') {
    w = 16 + 28 * t + luckBonus * 12;
  } else if (creature.rarity === 'Epic') {
    w = 4 + 26 * t + luckBonus * 10;
  } else {
    w = 1 + 12 * t + luckBonus * 6;
  }
  if (loc && loc.rarityBonus && loc.rarityBonus[creature.rarity]) {
    w *= loc.rarityBonus[creature.rarity];
  }
  return w;
}
