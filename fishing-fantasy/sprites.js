// Upgraded 20x20 Pixel-Art Sprite Generator for all 15 imaginary creatures in FISHING FANTASY

const SPRITE_CACHE = {};

function createPixelCanvas(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, w, h);
  return c;
}

function px(ctx, x, y, color, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function addOutline(ctx, w, h, outlineColor = '#0c1021') {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const toOutline = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (d[idx + 3] === 0) {
        const neighbors = [
          [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]
        ];
        for (const [nx, ny] of neighbors) {
          if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
            if (d[(ny * w + nx) * 4 + 3] > 20) {
              toOutline.push([x, y]);
              break;
            }
          }
        }
      }
    }
  }
  ctx.fillStyle = outlineColor;
  for (const [ox, oy] of toOutline) {
    ctx.fillRect(ox, oy, 1, 1);
  }
}

function drawCreaturePixels(ctx, id, frame = 0) {
  const b = frame % 2;
  switch (id) {
    case 'fairy_fish': {
      // Iridescent fairy wings
      px(ctx, 7, 3 + b, '#a6f6ff', 4, 3);
      px(ctx, 8, 2 + b, '#ffffff', 3, 2);
      px(ctx, 6, 4 + b, '#7ce8ff', 2, 2);
      // Shimmering body + belly highlight
      px(ctx, 5, 7, '#ff6ec7', 9, 6);
      px(ctx, 6, 8, '#ff9be0', 7, 3);
      px(ctx, 4, 8, '#ff4fb8', 2, 4);
      px(ctx, 14, 8, '#ffb8ea', 2, 4);
      // Ribbon tail
      px(ctx, 2, 7 + b, '#9deeff', 2, 2);
      px(ctx, 2, 11 - b, '#9deeff', 2, 2);
      px(ctx, 1, 6 + b, '#ffffff', 1, 1);
      // Eye & magic dust
      px(ctx, 13, 8, '#1a0e2e', 2, 2);
      px(ctx, 13, 8, '#ffffff', 1, 1);
      px(ctx, 8, 10, '#ffe77a', 2, 1);
      break;
    }
    case 'bee_fish': {
      // Translucent wings
      px(ctx, 8, 2 + b, '#e6fbff', 4, 3);
      px(ctx, 9, 3 + b, '#b8ecff', 3, 2);
      // Plump striped body
      px(ctx, 5, 6, '#ffd629', 10, 7);
      px(ctx, 6, 7, '#ffe869', 8, 2);
      px(ctx, 7, 6, '#231b15', 2, 7);
      px(ctx, 11, 6, '#231b15', 2, 7);
      // Stinger tail
      px(ctx, 3, 8, '#231b15', 2, 3);
      px(ctx, 1, 9, '#ffe26a', 2, 1);
      // Cute rosy cheek & eye
      px(ctx, 14, 8, '#111111', 2, 2);
      px(ctx, 14, 8, '#ffffff', 1, 1);
      px(ctx, 13, 11, '#ff7b89', 2, 1);
      break;
    }
    case 'snake_fish': {
      const y1 = b;
      const y2 = 1 - b;
      px(ctx, 2, 9 + y1, '#248a41', 3, 3);
      px(ctx, 5, 7 + y2, '#35b85a', 3, 4);
      px(ctx, 8, 9 + y1, '#248a41', 3, 4);
      px(ctx, 11, 7 + y2, '#4ee075', 3, 4);
      px(ctx, 14, 7 + y2, '#7aff99', 4, 5);
      // Belly & dorsal spots
      px(ctx, 6, 8 + y2, '#aaffbd', 1, 1);
      px(ctx, 12, 8 + y2, '#aaffbd', 1, 1);
      // Eye & forked tongue
      px(ctx, 16, 8 + y2, '#111111', 1, 2);
      px(ctx, 18, 10 + y2, '#ff3d5a', 2, 1);
      break;
    }
    case 'ghost_fish': {
      ctx.globalAlpha = 0.84;
      px(ctx, 6, 5, '#d4f6ff', 9, 8);
      px(ctx, 5, 6, '#b3ebff', 11, 6);
      px(ctx, 8, 6, '#ffffff', 5, 2);
      // Wispy spectral tail
      px(ctx, 3, 6 + b, '#8fd8ff', 2, 2);
      px(ctx, 2, 9, '#74c6f2', 3, 2);
      px(ctx, 3, 12 - b, '#8fd8ff', 2, 2);
      ctx.globalAlpha = 1;
      // Hollow glowing eyes
      px(ctx, 13, 7, '#152038', 2, 3);
      px(ctx, 13, 8, '#7df9ff', 1, 1);
      px(ctx, 10, 10, '#152038', 2, 1);
      break;
    }
    case 'mushroom_fish': {
      // Spotted dome cap
      px(ctx, 4, 4, '#e63946', 12, 5);
      px(ctx, 6, 2, '#ff4d5a', 8, 2);
      // White spots
      px(ctx, 6, 4, '#ffffff', 2, 2);
      px(ctx, 11, 3, '#ffffff', 2, 2);
      px(ctx, 14, 6, '#ffffff', 1, 1);
      // Stem body & glowing fins
      px(ctx, 6, 9, '#f5e6cc', 8, 6);
      px(ctx, 7, 10, '#fff4e0', 6, 3);
      px(ctx, 3, 10 + b, '#ffbe6b', 3, 3);
      px(ctx, 14, 10 + b, '#ffbe6b', 3, 3);
      // Eyes
      px(ctx, 8, 10, '#2b1d1d', 1, 2);
      px(ctx, 11, 10, '#2b1d1d', 1, 2);
      break;
    }
    case 'candy_fish': {
      // Wrapper fins
      px(ctx, 2, 6 + b, '#ff70a6', 3, 2);
      px(ctx, 2, 11 - b, '#70d6ff', 3, 2);
      px(ctx, 4, 8, '#ffd670', 2, 3);
      // Swirled candy body
      px(ctx, 6, 6, '#ff70a6', 3, 7);
      px(ctx, 9, 6, '#ffffff', 2, 7);
      px(ctx, 11, 6, '#70d6ff', 3, 7);
      px(ctx, 14, 7, '#ff9770', 3, 5);
      px(ctx, 8, 7, '#ffe680', 6, 1);
      // Eye
      px(ctx, 15, 8, '#241529', 1, 2);
      px(ctx, 15, 8, '#ffffff', 1, 1);
      break;
    }
    case 'skull_fish': {
      // Ribbed dark body
      px(ctx, 3, 7 + b, '#342e47', 2, 5);
      px(ctx, 5, 7, '#4c4266', 6, 5);
      px(ctx, 6, 8, '#c2bbd9', 1, 3);
      px(ctx, 8, 8, '#c2bbd9', 1, 3);
      // Detailed skull head
      px(ctx, 11, 5, '#f2f0e6', 7, 8);
      px(ctx, 12, 13, '#d4d0c1', 5, 1);
      // Glowing crimson sockets
      px(ctx, 13, 7, '#1a0c14', 2, 2);
      px(ctx, 16, 7, '#1a0c14', 2, 2);
      px(ctx, 13, 7, '#ff2e4c', 1, 1);
      px(ctx, 16, 7, '#ff2e4c', 1, 1);
      break;
    }
    case 'lava_fish': {
      // Obsidian armor
      px(ctx, 5, 6, '#2e1818', 10, 7);
      px(ctx, 15, 7, '#422222', 3, 5);
      // Glowing molten veins
      px(ctx, 6, 8, '#ff6a00', 3, 2);
      px(ctx, 9, 7, '#ffd000', 3, 3);
      px(ctx, 12, 9, '#ff4500', 3, 2);
      // Flame dorsal & tail
      px(ctx, 2, 6 + b, '#ff5500', 3, 2);
      px(ctx, 2, 11 - b, '#ffaa00', 3, 2);
      px(ctx, 8, 3, '#ff7700', 4, 3);
      px(ctx, 9, 2, '#ffe066', 2, 1);
      // Glowing eye
      px(ctx, 15, 8, '#ffee55', 2, 2);
      break;
    }
    case 'crystal_fish': {
      // Jutting crystal shards
      px(ctx, 8, 2, '#99f3ff', 2, 4);
      px(ctx, 11, 3, '#c48aff', 2, 3);
      px(ctx, 9, 13, '#99f3ff', 2, 4);
      // Faceted body
      px(ctx, 5, 6, '#4ad6ff', 10, 7);
      px(ctx, 7, 7, '#e0fcff', 5, 4);
      px(ctx, 15, 7, '#87efff', 3, 5);
      // Prism tail
      px(ctx, 2, 6 + b, '#b57aff', 3, 3);
      px(ctx, 2, 10 - b, '#70e1ff', 3, 3);
      px(ctx, 15, 8, '#112244', 1, 2);
      break;
    }
    case 'dragon_fish': {
      // Golden horns & dorsal crest
      px(ctx, 12, 2, '#ffd447', 2, 4);
      px(ctx, 9, 4, '#ff5436', 2, 2);
      px(ctx, 6, 4, '#ff5436', 2, 2);
      // Crimson scaled body & gold belly
      px(ctx, 5, 6, '#b81d24', 11, 7);
      px(ctx, 7, 11, '#f4a261', 8, 2);
      // Whiskers & snout
      px(ctx, 16, 7, '#d62828', 2, 4);
      px(ctx, 17, 11, '#ffd447', 2, 1);
      // Fiery tail
      px(ctx, 2, 6 + b, '#e63946', 3, 2);
      px(ctx, 3, 8, '#ffd447', 2, 3);
      px(ctx, 2, 11 - b, '#e63946', 3, 2);
      // Fierce gold eye
      px(ctx, 15, 7, '#ffe066', 2, 2);
      break;
    }
    case 'jelly_spirit': {
      // Luminous bell dome
      px(ctx, 5, 4 + b, '#b37dff', 10, 6);
      px(ctx, 6, 2 + b, '#e2b8ff', 8, 3);
      px(ctx, 8, 5 + b, '#8cf5ff', 4, 2);
      // Flowing tentacles
      px(ctx, 5, 10 + b, '#72efdd', 2, 6);
      px(ctx, 9, 10 + (1 - b), '#c77dff', 2, 7);
      px(ctx, 13, 10 + b, '#72efdd', 2, 6);
      // Eyes
      px(ctx, 7, 7 + b, '#1d1136', 1, 2);
      px(ctx, 11, 7 + b, '#1d1136', 1, 2);
      break;
    }
    case 'electric_eel_monster': {
      const s = b;
      px(ctx, 2, 8 + s, '#184e77', 4, 4);
      px(ctx, 6, 7 + (1 - s), '#1e6091', 4, 4);
      px(ctx, 10, 8 + s, '#184e77', 4, 4);
      px(ctx, 14, 7 + s, '#168aad', 4, 5);
      // Crackling arcs
      px(ctx, 4, 5, '#ffe600', 3, 1);
      px(ctx, 8, 12, '#ffe600', 3, 1);
      px(ctx, 12, 4, '#99ffea', 3, 1);
      px(ctx, 16, 8 + s, '#ffe600', 1, 2);
      break;
    }
    case 'moon_fish': {
      // Crescent moon body
      px(ctx, 6, 3, '#4c599e', 7, 13);
      px(ctx, 4, 6, '#7383d9', 3, 7);
      px(ctx, 13, 5, '#29305c', 3, 9);
      // Glowing moon horns & starlight core
      px(ctx, 8, 4, '#fff199', 4, 2);
      px(ctx, 8, 13, '#fff199', 4, 2);
      px(ctx, 7, 8, '#d9f2ff', 3, 3);
      // Tail
      px(ctx, 2, 7 + b, '#fff199', 2, 5);
      px(ctx, 11, 8, '#ffffff', 2, 2);
      break;
    }
    case 'shadow_serpent': {
      const y1 = b;
      const y2 = 1 - b;
      px(ctx, 2, 9 + y1, '#240b36', 3, 4);
      px(ctx, 5, 7 + y2, '#431259', 3, 4);
      px(ctx, 8, 9 + y1, '#240b36', 3, 4);
      px(ctx, 11, 7 + y2, '#5e177a', 3, 4);
      px(ctx, 14, 6 + y2, '#1a0629', 4, 6);
      // Neon violet spines & eyes
      px(ctx, 6, 5 + y2, '#c74dff', 2, 2);
      px(ctx, 12, 5 + y2, '#c74dff', 2, 2);
      px(ctx, 16, 8 + y2, '#ff33cc', 2, 2);
      break;
    }
    case 'golden_phoenix_fish': {
      // Sweeping phoenix wings
      px(ctx, 6, 1 + b, '#ffbe0b', 6, 4);
      px(ctx, 7, 4 + b, '#fb5607', 5, 2);
      px(ctx, 6, 13 - b, '#ffbe0b', 5, 4);
      // Radiant golden body
      px(ctx, 5, 6, '#ffd60a', 10, 7);
      px(ctx, 7, 7, '#fff3b0', 6, 3);
      px(ctx, 15, 7, '#ff9e00', 3, 5);
      // Ember tail
      px(ctx, 2, 5 + b, '#ff006e', 3, 2);
      px(ctx, 1, 8, '#ffbe0b', 4, 3);
      px(ctx, 2, 12 - b, '#fb5607', 3, 2);
      // Crown & bright eye
      px(ctx, 13, 3, '#ff006e', 2, 3);
      px(ctx, 15, 8, '#ffffff', 2, 2);
      break;
    }
    case 'hidden_prism_wisp': {
      px(ctx, 7, 3 + b, '#7df9ff', 6, 10);
      px(ctx, 5, 5, '#ff8ad4', 10, 6);
      px(ctx, 8, 6, '#ffffff', 4, 4);
      px(ctx, 2, 7 + b, '#ffe77a', 3, 2);
      px(ctx, 15, 7, '#a6ffcb', 3, 4);
      px(ctx, 13, 8, '#1a1033', 1, 2);
      break;
    }
    case 'hidden_royal_jelly': {
      px(ctx, 7, 2 + b, '#ffd447', 6, 2);
      px(ctx, 8, 1 + b, '#ff4d6d', 1, 1);
      px(ctx, 11, 1 + b, '#ff4d6d', 1, 1);
      px(ctx, 5, 4, '#ffbe0b', 10, 8);
      px(ctx, 7, 6, '#fff3b0', 6, 4);
      px(ctx, 6, 12 + b, '#fb8500', 2, 4);
      px(ctx, 12, 12 + (1 - b), '#fb8500', 2, 4);
      px(ctx, 9, 8, '#241400', 1, 2);
      px(ctx, 12, 8, '#241400', 1, 2);
      break;
    }
    case 'hidden_void_eye': {
      px(ctx, 5, 5, '#3c096c', 10, 9);
      px(ctx, 6, 4, '#5a189a', 8, 11);
      px(ctx, 8, 7, '#f8f9fa', 4, 4);
      px(ctx, 9, 8 + b, '#ff007f', 2, 2);
      px(ctx, 2, 6 + b, '#c77dff', 3, 2);
      px(ctx, 2, 11 - b, '#c77dff', 3, 2);
      break;
    }
    case 'hidden_aurora_fox': {
      px(ctx, 6, 6, '#64dfdf', 9, 6);
      px(ctx, 13, 4, '#80ffdb', 3, 3);
      px(ctx, 15, 7, '#b8f2e6', 3, 4);
      px(ctx, 1, 5 + b, '#5e60ce', 5, 3);
      px(ctx, 2, 9 - b, '#80ffdb', 4, 3);
      px(ctx, 15, 8, '#102542', 1, 2);
      break;
    }
    case 'hidden_cosmic_wyrm': {
      px(ctx, 3, 8 + b, '#ff0054', 4, 4);
      px(ctx, 7, 6 + (1 - b), '#ffbd00', 4, 5);
      px(ctx, 11, 7 + b, '#9e0059', 4, 5);
      px(ctx, 14, 5, '#ff5400', 4, 6);
      px(ctx, 15, 3, '#ffe66d', 2, 2);
      px(ctx, 16, 7, '#ffffff', 1, 2);
      break;
    }
  }
}

function getCreatureSprite(id, frame = 0, silhouette = false) {
  const key = `${id}_${frame}_${silhouette ? 'sil' : 'col'}`;
  if (SPRITE_CACHE[key]) return SPRITE_CACHE[key];

  const canvas = createPixelCanvas(20, 20, (ctx, w, h) => {
    drawCreaturePixels(ctx, id, frame);
    addOutline(ctx, w, h, '#0b0e1c');
    if (silhouette) {
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = '#182038';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
  });

  SPRITE_CACHE[key] = canvas;
  return canvas;
}
