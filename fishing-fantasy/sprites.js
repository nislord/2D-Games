// 20x20 Pixel-Art Brain-Rot Character Sprite Generator for FISHING FANTASY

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

function addOutline(ctx, w, h, outlineColor = '#0b0e1c') {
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
      // Manga Manjula (Golden-Orange Mango with leaf & goofy face)
      px(ctx, 9, 2 + b, '#38b000', 4, 2);
      px(ctx, 10, 4, '#2d6a4f', 2, 2);
      px(ctx, 6, 5, '#ff9e00', 8, 10);
      px(ctx, 5, 7, '#ff7b00', 10, 6);
      px(ctx, 8, 15, '#ff6d00', 5, 2);
      px(ctx, 7, 7, '#ffd166', 3, 4);
      // Goofy brain-rot eyes & grin
      px(ctx, 8, 8, '#ffffff', 2, 2);
      px(ctx, 12, 8, '#ffffff', 2, 2);
      px(ctx, 9, 9, '#111111', 1, 1);
      px(ctx, 12, 9, '#111111', 1, 1);
      px(ctx, 9, 12, '#7a2e00', 4, 1);
      break;
    }
    case 'mushroom_fish': {
      // Thenga Thenandal (Hairy Brown Coconut with white milk-crack & goofy grin)
      px(ctx, 5, 4 + b, '#5c3a21', 10, 11);
      px(ctx, 4, 6 + b, '#4a2e1a', 12, 7);
      px(ctx, 7, 5 + b, '#7f5539', 6, 3);
      // White coconut crack & tuft
      px(ctx, 9, 2 + b, '#6f4518', 2, 2);
      px(ctx, 6, 11 + b, '#f8f9fa', 8, 2);
      // Big eyes
      px(ctx, 7, 8 + b, '#ffffff', 2, 2);
      px(ctx, 11, 8 + b, '#ffffff', 2, 2);
      px(ctx, 8, 9 + b, '#111111', 1, 1);
      px(ctx, 12, 9 + b, '#111111', 1, 1);
      break;
    }
    case 'jelly_spirit': {
      // Thaluke Buluke Thakalai (Glossy Red Tomato with green stem)
      px(ctx, 9, 2 + b, '#2b9348', 2, 3);
      px(ctx, 7, 3 + b, '#55a630', 6, 2);
      px(ctx, 5, 5, '#e63946', 10, 10);
      px(ctx, 4, 7, '#d62828', 12, 6);
      px(ctx, 6, 7, '#ff758f', 3, 3);
      px(ctx, 8, 9, '#111111', 2, 2);
      px(ctx, 12, 9, '#111111', 2, 2);
      px(ctx, 8, 9, '#ffffff', 1, 1);
      px(ctx, 12, 9, '#ffffff', 1, 1);
      px(ctx, 9, 12, '#660708', 4, 2);
      break;
    }
    case 'bee_fish': {
      // Minnel Minike Berry (Glowing Red Strawberry with yellow seeds & green cap)
      px(ctx, 7, 3 + b, '#38b000', 6, 2);
      px(ctx, 5, 5, '#ff1e56', 10, 6);
      px(ctx, 6, 11, '#e61c4d', 8, 3);
      px(ctx, 8, 14, '#c9184a', 4, 2);
      // Seeds
      px(ctx, 7, 7, '#ffe66d', 1, 1);
      px(ctx, 12, 7, '#ffe66d', 1, 1);
      px(ctx, 10, 12, '#ffe66d', 1, 1);
      // Eyes
      px(ctx, 8, 8, '#ffffff', 2, 2);
      px(ctx, 11, 8, '#ffffff', 2, 2);
      px(ctx, 9, 9, '#111111', 1, 1);
      px(ctx, 12, 9, '#111111', 1, 1);
      break;
    }
    case 'candy_fish': {
      // Pavapata Pavaka (Bumpy Green Bitter Gourd)
      px(ctx, 3, 7 + b, '#2d6a4f', 14, 6);
      px(ctx, 5, 5 + b, '#40916c', 10, 10);
      // Bumps
      px(ctx, 6, 4 + b, '#52b788', 2, 2);
      px(ctx, 10, 4 + b, '#52b788', 2, 2);
      px(ctx, 8, 14 + b, '#52b788', 3, 2);
      // Sour eyes & squiggly mouth
      px(ctx, 7, 8 + b, '#ffffff', 2, 2);
      px(ctx, 11, 8 + b, '#ffffff', 2, 2);
      px(ctx, 8, 9 + b, '#111111', 1, 1);
      px(ctx, 12, 9 + b, '#111111', 1, 1);
      px(ctx, 8, 12 + b, '#1b4332', 4, 1);
      break;
    }
    case 'snake_fish': {
      // Veramani Vengayam (Layered Purple Onion with green sprout)
      px(ctx, 9, 1 + b, '#52b788', 2, 4);
      px(ctx, 6, 5, '#9d4edd', 8, 10);
      px(ctx, 5, 7, '#7b2cbf', 10, 7);
      px(ctx, 7, 6, '#e0aaff', 2, 7);
      px(ctx, 11, 6, '#c77dff', 2, 7);
      // Crying eyes
      px(ctx, 8, 9, '#111111', 1, 2);
      px(ctx, 12, 9, '#111111', 1, 2);
      px(ctx, 8, 11, '#7df9ff', 1, 2);
      px(ctx, 12, 11, '#7df9ff', 1, 2);
      break;
    }
    case 'ghost_fish': {
      // Uruchuvecha Urula (Peeled Golden-Tan Potato)
      px(ctx, 5, 5 + b, '#ddb892', 10, 9);
      px(ctx, 4, 7 + b, '#b08968', 12, 6);
      px(ctx, 7, 6 + b, '#ede0d4', 4, 3);
      px(ctx, 8, 9 + b, '#111111', 2, 2);
      px(ctx, 12, 9 + b, '#111111', 2, 2);
      px(ctx, 9, 12 + b, '#7f5539', 3, 1);
      break;
    }
    case 'skull_fish': {
      // Croissantino Bombardiro (Golden Croissant with Aviator Goggles & Propeller!)
      px(ctx, 9, 2 + b, '#d90429', 4, 1);
      px(ctx, 10, 3 + b, '#adb5bd', 2, 2);
      px(ctx, 4, 7, '#f4a261', 12, 6);
      px(ctx, 6, 5, '#e76f51', 8, 3);
      px(ctx, 2, 10, '#e9c46a', 3, 3);
      px(ctx, 15, 10, '#e9c46a', 3, 3);
      // Aviator goggles
      px(ctx, 6, 8, '#1d3557', 3, 3);
      px(ctx, 11, 8, '#1d3557', 3, 3);
      px(ctx, 7, 9, '#a8dadc', 2, 1);
      px(ctx, 12, 9, '#a8dadc', 2, 1);
      break;
    }
    case 'shadow_serpent': {
      // Baguetteo Le Bonk (Long Crusty French Baguette with Cool Sunglasses!)
      px(ctx, 2, 7 + b, '#dda15e', 16, 6);
      px(ctx, 4, 6 + b, '#bc6c25', 12, 8);
      // Crust slashes
      px(ctx, 5, 7 + b, '#fefae0', 2, 2);
      px(ctx, 9, 7 + b, '#fefae0', 2, 2);
      // Cool sunglasses
      px(ctx, 12, 8 + b, '#111111', 5, 2);
      px(ctx, 13, 8 + b, '#ffffff', 1, 1);
      break;
    }
    case 'crystal_fish': {
      // Eiffelo Tour-Goblin (Mini Eiffel Tower with running legs & eyes!)
      px(ctx, 9, 2, '#adb5bd', 2, 4);
      px(ctx, 8, 6, '#ced4da', 4, 4);
      px(ctx, 6, 10, '#6c757d', 8, 4);
      px(ctx, 6, 14 + b, '#495057', 2, 3);
      px(ctx, 12, 14 + (1 - b), '#495057', 2, 3);
      px(ctx, 8, 8, '#ffbe0b', 1, 2);
      px(ctx, 11, 8, '#ffbe0b', 1, 2);
      break;
    }
    case 'moon_fish': {
      // Fromageo Stinko-Brie (Melty Cheese Wedge with stink lines)
      px(ctx, 5, 7, '#ffd166', 11, 7);
      px(ctx, 7, 5, '#ffe699', 8, 3);
      px(ctx, 8, 9, '#e09f3e', 2, 2);
      px(ctx, 12, 11, '#e09f3e', 2, 2);
      // Green stink waves
      px(ctx, 7, 2 + b, '#80ed99', 1, 2);
      px(ctx, 12, 2 + (1 - b), '#80ed99', 1, 2);
      px(ctx, 10, 8, '#111111', 1, 2);
      px(ctx, 13, 8, '#111111', 1, 2);
      break;
    }
    case 'electric_eel_monster': {
      // Escargot Turbo-Vroom (Racing Snail with Turbo Exhaust Flames!)
      px(ctx, 5, 5, '#e76f51', 8, 8);
      px(ctx, 7, 7, '#f4a261', 4, 4);
      px(ctx, 13, 8, '#a8dadc', 4, 5);
      px(ctx, 15, 5, '#a8dadc', 1, 3);
      // Turbo flame
      px(ctx, 1, 9 + b, '#ff0054', 4, 3);
      px(ctx, 2, 10 + b, '#ffbe0b', 2, 1);
      px(ctx, 15, 6, '#111111', 1, 1);
      break;
    }
    case 'lava_fish': {
      // Macaron Madame-Pop (Fancy Pink French Macaron)
      px(ctx, 5, 5 + b, '#ff85a1', 10, 3);
      px(ctx, 4, 8 + b, '#fff0f3', 12, 3);
      px(ctx, 5, 11 + b, '#ff477e', 10, 3);
      px(ctx, 7, 6 + b, '#111111', 2, 2);
      px(ctx, 11, 6 + b, '#111111', 2, 2);
      break;
    }
    case 'dragon_fish': {
      // Cafe Espresso-Zoom (Vibrating Espresso Cup with Lightning)
      px(ctx, 5 + b, 6, '#f8f9fa', 9, 8);
      px(ctx, 14 + b, 8, '#dee2e6', 2, 4);
      px(ctx, 6 + b, 6, '#6f4e37', 7, 2);
      // Lightning steam
      px(ctx, 8, 2 + b, '#ffe600', 2, 3);
      px(ctx, 11, 3 - b, '#ffe600', 2, 2);
      px(ctx, 7 + b, 9, '#111111', 2, 2);
      px(ctx, 11 + b, 9, '#111111', 2, 2);
      break;
    }
    case 'golden_phoenix_fish': {
      // Beretto Hon-Hon (Legendary Golden French Beret & Mustache!)
      px(ctx, 5, 4 + b, '#ffd60a', 10, 5);
      px(ctx, 9, 2 + b, '#ff9e00', 2, 2);
      // Giant fancy mustache
      px(ctx, 3, 10, '#f8f9fa', 6, 3);
      px(ctx, 11, 10, '#f8f9fa', 6, 3);
      px(ctx, 7, 11, '#dee2e6', 6, 2);
      // Golden sparkle eyes
      px(ctx, 7, 7 + b, '#111111', 2, 2);
      px(ctx, 11, 7 + b, '#111111', 2, 2);
      break;
    }
    case 'hidden_prism_wisp': {
      // Sharubhai (White Lion with Animated Flowing Silver-White Mane & Tail!)
      // Flowing white mane (animates size slightly with b)
      px(ctx, 9 - b, 3, '#e2eafc', 8 + b, 9);
      px(ctx, 10, 2, '#ffffff', 6, 10);
      // White lion body & legs
      px(ctx, 4, 8, '#f8f9fa', 7, 5);
      px(ctx, 4, 13 + b, '#edf2fb', 2, 3);
      px(ctx, 9, 13 + (1 - b), '#edf2fb', 2, 3);
      // Animated tail
      px(ctx, 2, 7 + b, '#dee2e6', 2, 3);
      px(ctx, 1, 6 + b, '#7df9ff', 2, 2);
      // Fierce glowing cyan/gold eyes & roar mouth
      px(ctx, 12, 6, '#00f5d4', 2, 2);
      px(ctx, 15, 6, '#00f5d4', 2, 2);
      px(ctx, 13, 9 + b, '#ff4d6d', 2, 2);
      break;
    }
    case 'hidden_royal_jelly': {
      // Napoléon Frog-King
      px(ctx, 6, 2 + b, '#1d3557', 8, 3);
      px(ctx, 8, 1 + b, '#ffd447', 4, 1);
      px(ctx, 5, 5, '#52b788', 10, 9);
      px(ctx, 7, 10, '#d8f3dc', 6, 4);
      px(ctx, 7, 6, '#ffffff', 2, 2);
      px(ctx, 11, 6, '#ffffff', 2, 2);
      px(ctx, 8, 7, '#111111', 1, 1);
      px(ctx, 12, 7, '#111111', 1, 1);
      break;
    }
    case 'hidden_void_eye': {
      // Phantom Mime-Baguette
      px(ctx, 5, 4 + b, '#f8f9fa', 10, 6);
      px(ctx, 5, 10 + b, '#111111', 10, 5);
      px(ctx, 6, 11 + b, '#ffffff', 8, 1);
      px(ctx, 6, 13 + b, '#ffffff', 8, 1);
      px(ctx, 7, 6 + b, '#111111', 2, 2);
      px(ctx, 11, 6 + b, '#111111', 2, 2);
      px(ctx, 9, 8 + b, '#e63946', 2, 1);
      break;
    }
    case 'hidden_aurora_fox': {
      // Glacier Camembert-Yeti
      px(ctx, 5, 4 + b, '#caf0f8', 10, 11);
      px(ctx, 7, 6 + b, '#90e0ef', 6, 5);
      px(ctx, 8, 7 + b, '#0077b6', 2, 2);
      px(ctx, 11, 7 + b, '#0077b6', 2, 2);
      px(ctx, 8, 10 + b, '#ffd166', 4, 2);
      break;
    }
    case 'hidden_cosmic_wyrm': {
      // Empereur Croissant-Dragon
      px(ctx, 4, 6 + b, '#ff5400', 12, 7);
      px(ctx, 6, 3 + b, '#ffbd00', 8, 4);
      px(ctx, 1, 8 + b, '#ff0054', 3, 3);
      px(ctx, 16, 8 + b, '#ff0054', 3, 3);
      px(ctx, 8, 7 + b, '#ffffff', 2, 2);
      px(ctx, 12, 7 + b, '#ffffff', 2, 2);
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
