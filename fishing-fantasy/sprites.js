// Pixel-art sprite generator for all 15 imaginary creatures in FISHING FANTASY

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

function drawCreaturePixels(ctx, id, frame = 0) {
  const bob = frame % 2;
  switch (id) {
    case 'fairy_fish': {
      // Magical wings
      px(ctx, 7, 2 + bob, '#c9f7ff', 3, 3);
      px(ctx, 8, 1 + bob, '#ffffff', 2, 2);
      px(ctx, 5, 3 + bob, '#9de8ff', 2, 2);
      // Body
      px(ctx, 4, 6, '#ff8ad4', 8, 5);
      px(ctx, 3, 7, '#ff6ec7', 2, 3);
      px(ctx, 12, 7, '#ffb5e8', 2, 3);
      // Tail
      px(ctx, 1, 6 + bob, '#b5f7ff', 2, 2);
      px(ctx, 1, 9 - bob, '#b5f7ff', 2, 2);
      // Eye & sparkle
      px(ctx, 11, 7, '#1b112e', 1, 2);
      px(ctx, 11, 7, '#ffffff', 1, 1);
      px(ctx, 6, 8, '#ffe77a', 2, 1);
      break;
    }
    case 'bee_fish': {
      // Tiny wings
      px(ctx, 7, 2 + bob, '#e8fbff', 3, 3);
      px(ctx, 8, 3 + bob, '#b5e8ff', 2, 2);
      // Yellow & black striped body
      px(ctx, 4, 5, '#ffd629', 9, 6);
      px(ctx, 6, 5, '#221c18', 2, 6);
      px(ctx, 10, 5, '#221c18', 2, 6);
      // Stinger tail
      px(ctx, 2, 7, '#221c18', 2, 2);
      px(ctx, 1, 8, '#ffd629', 1, 1);
      // Eye
      px(ctx, 12, 7, '#111111', 1, 2);
      px(ctx, 12, 7, '#ffffff', 1, 1);
      break;
    }
    case 'snake_fish': {
      const y1 = bob;
      const y2 = 1 - bob;
      px(ctx, 1, 7 + y1, '#32a852', 3, 3);
      px(ctx, 4, 6 + y2, '#4ee075', 3, 3);
      px(ctx, 7, 7 + y1, '#32a852', 3, 3);
      px(ctx, 10, 6 + y2, '#4ee075', 3, 3);
      px(ctx, 13, 6 + y2, '#88ff9e', 3, 4);
      px(ctx, 14, 7 + y2, '#111111', 1, 1);
      px(ctx, 15, 9 + y2, '#ff4d6d', 1, 1);
      break;
    }
    case 'ghost_fish': {
      ctx.globalAlpha = 0.82;
      px(ctx, 5, 4, '#dff9ff', 8, 7);
      px(ctx, 4, 5, '#bceeff', 10, 5);
      px(ctx, 2, 5 + bob, '#9de0ff', 2, 2);
      px(ctx, 2, 8, '#9de0ff', 2, 2);
      px(ctx, 1, 10 - bob, '#74c6f2', 2, 1);
      ctx.globalAlpha = 1;
      px(ctx, 11, 6, '#1c2840', 2, 2);
      px(ctx, 8, 8, '#1c2840', 1, 1);
      break;
    }
    case 'mushroom_fish': {
      // Cap
      px(ctx, 4, 3, '#e63946', 8, 4);
      px(ctx, 3, 5, '#d62839', 10, 2);
      // White spots
      px(ctx, 5, 4, '#ffffff', 2, 1);
      px(ctx, 9, 3, '#ffffff', 2, 2);
      px(ctx, 11, 5, '#ffffff', 1, 1);
      // Stem body & fins
      px(ctx, 5, 7, '#f5e6cc', 6, 5);
      px(ctx, 3, 8 + bob, '#ffbe6b', 2, 2);
      px(ctx, 11, 8 + bob, '#ffbe6b', 2, 2);
      // Eyes
      px(ctx, 7, 8, '#2b1d1d', 1, 2);
      px(ctx, 9, 8, '#2b1d1d', 1, 2);
      break;
    }
    case 'candy_fish': {
      // Wrapper tail
      px(ctx, 1, 5 + bob, '#ff70a6', 2, 2);
      px(ctx, 1, 9 - bob, '#70d6ff', 2, 2);
      px(ctx, 3, 7, '#ffd670', 2, 2);
      // Striped sweet body
      px(ctx, 5, 5, '#ff70a6', 3, 6);
      px(ctx, 8, 5, '#ffffff', 2, 6);
      px(ctx, 10, 5, '#70d6ff', 2, 6);
      px(ctx, 12, 6, '#ff9770', 2, 4);
      // Eye
      px(ctx, 12, 7, '#241529', 1, 1);
      break;
    }
    case 'skull_fish': {
      // Dark skeletal body
      px(ctx, 2, 6 + bob, '#342e47', 2, 4);
      px(ctx, 4, 6, '#483f61', 5, 4);
      px(ctx, 5, 7, '#a59ec2', 1, 2);
      px(ctx, 7, 7, '#a59ec2', 1, 2);
      // Skull head
      px(ctx, 9, 4, '#f0eee4', 6, 7);
      px(ctx, 10, 11, '#d4d0c1', 4, 1);
      // Glowing red eyes
      px(ctx, 11, 6, '#ff2e4c', 1, 2);
      px(ctx, 13, 6, '#ff2e4c', 1, 2);
      break;
    }
    case 'lava_fish': {
      // Obsidian shell
      px(ctx, 4, 5, '#2b1818', 9, 6);
      px(ctx, 13, 6, '#3d2020', 2, 4);
      // Molten cracks
      px(ctx, 5, 7, '#ff6a00', 3, 2);
      px(ctx, 8, 6, '#ffcc00', 2, 3);
      px(ctx, 10, 8, '#ff4500', 2, 2);
      // Flame fins
      px(ctx, 1, 5 + bob, '#ff5500', 3, 2);
      px(ctx, 1, 9 - bob, '#ffaa00', 3, 2);
      px(ctx, 7, 3, '#ff7700', 3, 2);
      // Glowing eye
      px(ctx, 12, 7, '#ffee55', 1, 1);
      break;
    }
    case 'crystal_fish': {
      // Crystal spikes
      px(ctx, 6, 2, '#99f3ff', 2, 3);
      px(ctx, 9, 3, '#c48aff', 2, 2);
      px(ctx, 7, 11, '#99f3ff', 2, 3);
      // Translucent body
      px(ctx, 4, 5, '#5ce1ff', 9, 6);
      px(ctx, 6, 6, '#d9fbff', 4, 4);
      px(ctx, 13, 6, '#87efff', 2, 4);
      // Tail
      px(ctx, 1, 5 + bob, '#b57aff', 3, 2);
      px(ctx, 1, 9 - bob, '#70e1ff', 3, 2);
      px(ctx, 12, 7, '#112244', 1, 2);
      break;
    }
    case 'dragon_fish': {
      // Horns & crest
      px(ctx, 10, 2, '#ffd447', 2, 3);
      px(ctx, 7, 3, '#ff5436', 2, 2);
      // Dragon body
      px(ctx, 4, 5, '#b81d24', 10, 6);
      px(ctx, 6, 9, '#f4a261', 6, 2);
      // Whiskers
      px(ctx, 14, 9, '#ffd447', 2, 1);
      // Tail
      px(ctx, 1, 5 + bob, '#e63946', 3, 2);
      px(ctx, 2, 7, '#ffd447', 2, 2);
      px(ctx, 1, 9 - bob, '#e63946', 3, 2);
      // Fierce eye
      px(ctx, 12, 6, '#ffe066', 1, 2);
      break;
    }
    case 'jelly_spirit': {
      // Bell dome
      px(ctx, 4, 3 + bob, '#b37dff', 8, 5);
      px(ctx, 5, 2 + bob, '#e2b8ff', 6, 2);
      px(ctx, 7, 4 + bob, '#8cf5ff', 2, 2);
      // Tentacles
      px(ctx, 4, 8 + bob, '#72efdd', 1, 5);
      px(ctx, 7, 8 + (1 - bob), '#c77dff', 2, 6);
      px(ctx, 11, 8 + bob, '#72efdd', 1, 5);
      // Eyes
      px(ctx, 6, 6 + bob, '#1d1136', 1, 1);
      px(ctx, 9, 6 + bob, '#1d1136', 1, 1);
      break;
    }
    case 'electric_eel_monster': {
      const s = bob;
      // Eel body
      px(ctx, 1, 7 + s, '#184e77', 4, 3);
      px(ctx, 5, 6 + (1 - s), '#1e6091', 4, 3);
      px(ctx, 9, 7 + s, '#184e77', 4, 3);
      px(ctx, 12, 6 + s, '#168aad', 3, 4);
      // Electric sparks
      px(ctx, 3, 4, '#ffe600', 2, 1);
      px(ctx, 7, 10, '#ffe600', 2, 1);
      px(ctx, 11, 4, '#99ffea', 2, 1);
      // Glowing eye
      px(ctx, 13, 7 + s, '#ffe600', 1, 2);
      break;
    }
    case 'moon_fish': {
      // Crescent moon body
      px(ctx, 5, 3, '#4c599e', 6, 10);
      px(ctx, 3, 5, '#7383d9', 3, 6);
      px(ctx, 11, 4, '#29305c', 3, 8);
      // Luminous moon crest & star spots
      px(ctx, 7, 4, '#fff199', 3, 2);
      px(ctx, 7, 10, '#fff199', 3, 2);
      px(ctx, 5, 7, '#d9f2ff', 2, 2);
      // Tail
      px(ctx, 1, 6 + bob, '#fff199', 2, 4);
      // Eye
      px(ctx, 9, 7, '#ffffff', 1, 1);
      break;
    }
    case 'shadow_serpent': {
      const y1 = bob;
      const y2 = 1 - bob;
      px(ctx, 1, 8 + y1, '#240b36', 3, 3);
      px(ctx, 4, 6 + y2, '#431259', 3, 3);
      px(ctx, 7, 8 + y1, '#240b36', 3, 3);
      px(ctx, 10, 6 + y2, '#5e177a', 3, 3);
      px(ctx, 12, 5 + y2, '#1a0629', 4, 5);
      // Violet spines & eyes
      px(ctx, 5, 5 + y2, '#c74dff', 1, 1);
      px(ctx, 11, 5 + y2, '#c74dff', 1, 1);
      px(ctx, 14, 7 + y2, '#ff33cc', 1, 2);
      break;
    }
    case 'golden_phoenix_fish': {
      // Sweeping golden wings
      px(ctx, 5, 1 + bob, '#ffbe0b', 5, 3);
      px(ctx, 6, 3 + bob, '#fb5607', 4, 2);
      px(ctx, 5, 11 - bob, '#ffbe0b', 4, 3);
      // Radiant golden body
      px(ctx, 4, 5, '#ffd60a', 9, 6);
      px(ctx, 13, 6, '#ff9e00', 2, 4);
      // Ember tail
      px(ctx, 1, 4 + bob, '#ff006e', 3, 2);
      px(ctx, 0, 7, '#ffbe0b', 4, 2);
      px(ctx, 1, 10 - bob, '#fb5607', 3, 2);
      // Crown & eye
      px(ctx, 11, 3, '#ff006e', 2, 2);
      px(ctx, 12, 7, '#ffffff', 1, 1);
      break;
    }
  }
}

function getCreatureSprite(id, frame = 0, silhouette = false) {
  const key = `${id}_${frame}_${silhouette ? 'sil' : 'col'}`;
  if (SPRITE_CACHE[key]) return SPRITE_CACHE[key];

  const canvas = createPixelCanvas(16, 16, (ctx) => {
    drawCreaturePixels(ctx, id, frame);
    if (silhouette) {
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = '#182038';
      ctx.fillRect(0, 0, 16, 16);
      ctx.globalCompositeOperation = 'source-over';
    }
  });

  SPRITE_CACHE[key] = canvas;
  return canvas;
}
