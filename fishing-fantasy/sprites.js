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
      // Tralalero Tralala (Blue Shark wearing Nike-style Blue/White Sneakers!)
      px(ctx, 9, 2, '#3a86ff', 3, 4);
      px(ctx, 4, 6, '#4ea8de', 11, 5);
      px(ctx, 5, 10, '#f8f9fa', 9, 2);
      px(ctx, 2, 7 + b, '#3a86ff', 2, 3);
      // Sneakers on feet
      px(ctx, 5, 12 + b, '#1d3557', 2, 2);
      px(ctx, 5, 14 + b, '#ffffff', 3, 2);
      px(ctx, 11, 12 + (1 - b), '#1d3557', 2, 2);
      px(ctx, 11, 14 + (1 - b), '#ffffff', 3, 2);
      px(ctx, 13, 7, '#111111', 1, 2);
      break;
    }
    case 'shadow_serpent': {
      // Bombardiro Crocodilo (Green Crocodile Bomber Plane!)
      px(ctx, 2, 7 + b, '#2d6a4f', 15, 5);
      px(ctx, 7, 4 + b, '#52b788', 5, 3);
      px(ctx, 8, 12 + b, '#adb5bd', 4, 2);
      // Propeller & bomb
      px(ctx, 17, 6, '#adb5bd', 2, 5);
      px(ctx, 13, 8 + b, '#ffffff', 2, 2);
      px(ctx, 14, 8 + b, '#111111', 1, 1);
      break;
    }
    case 'crystal_fish': {
      // Ballerina Cappuccina (Cappuccino Cup Head + Pink Tutu!)
      px(ctx, 7, 2, '#f8f9fa', 6, 5);
      px(ctx, 8, 2, '#8d5524', 4, 2);
      px(ctx, 5, 9, '#ff85a1', 10, 3);
      px(ctx, 7, 7, '#f8f9fa', 6, 2);
      px(ctx, 7, 12 + b, '#ffb3c6', 2, 4);
      px(ctx, 11, 12 + (1 - b), '#ffb3c6', 2, 4);
      px(ctx, 8, 4, '#111111', 1, 2);
      px(ctx, 11, 4, '#111111', 1, 2);
      break;
    }
    case 'moon_fish': {
      // Brr Brr Patapim (Mossy Big-Footed Forest Creature)
      px(ctx, 6, 3, '#386641', 8, 8);
      px(ctx, 7, 5, '#a7c957', 6, 4);
      px(ctx, 4, 11 + b, '#6a994e', 5, 5);
      px(ctx, 11, 11 + (1 - b), '#6a994e', 5, 5);
      px(ctx, 8, 6, '#ffffff', 2, 2);
      px(ctx, 11, 6, '#ffffff', 2, 2);
      px(ctx, 9, 7, '#111111', 1, 1);
      px(ctx, 12, 7, '#111111', 1, 1);
      break;
    }
    case 'electric_eel_monster': {
      // Lirilì Larilà (Cactus Elephant with Flip-Flop Sandals)
      px(ctx, 5, 4, '#52b788', 9, 8);
      px(ctx, 14, 7 + b, '#74c69d', 3, 4);
      px(ctx, 6, 12 + b, '#40916c', 3, 3);
      px(ctx, 10, 12 + (1 - b), '#40916c', 3, 3);
      // Sandals
      px(ctx, 5, 15 + b, '#ffbe0b', 4, 2);
      px(ctx, 10, 15 + (1 - b), '#ffbe0b', 4, 2);
      px(ctx, 11, 6, '#111111', 2, 2);
      break;
    }
    case 'lava_fish': {
      // Chimpanzini Bananini (Chimp peeking out of Yellow Banana!)
      px(ctx, 6, 8, '#ffd60a', 8, 8);
      px(ctx, 4, 9 + b, '#ffea00', 2, 4);
      px(ctx, 14, 9 + b, '#ffea00', 2, 4);
      // Green chimp head
      px(ctx, 7, 3, '#52b788', 6, 6);
      px(ctx, 8, 5, '#d8f3dc', 4, 3);
      px(ctx, 8, 5, '#111111', 1, 1);
      px(ctx, 11, 5, '#111111', 1, 1);
      break;
    }
    case 'dragon_fish': {
      // Bombombini Gusini (White Goose Bomber Jet!)
      px(ctx, 4, 7 + b, '#f8f9fa', 11, 6);
      px(ctx, 13, 3, '#f8f9fa', 3, 5);
      px(ctx, 16, 4, '#ff9f1c', 3, 2);
      px(ctx, 7, 5 + b, '#adb5bd', 5, 2);
      px(ctx, 8, 13 + b, '#ff0054', 3, 2);
      px(ctx, 14, 4, '#111111', 1, 1);
      break;
    }
    case 'golden_phoenix_fish': {
      // La Vaca Saturno Saturnita (Cow inside Glowing Saturn Rings!)
      // Saturn Rings
      px(ctx, 1, 9 + b, '#ffd166', 18, 2);
      // Cow body & spots
      px(ctx, 5, 5, '#f8f9fa', 10, 9);
      px(ctx, 6, 6, '#212529', 3, 3);
      px(ctx, 11, 9, '#212529', 3, 3);
      px(ctx, 7, 3, '#adb5bd', 2, 2);
      px(ctx, 11, 3, '#adb5bd', 2, 2);
      px(ctx, 8, 10, '#ffb5a7', 4, 3);
      px(ctx, 8, 7, '#111111', 1, 2);
      px(ctx, 12, 7, '#111111', 1, 2);
      break;
    }
    case 'sharubhai_lion': {
      // Sharubhai (Common White Lion of Lake 1 with Animated Flowing Silver-White Mane & Tail!)
      px(ctx, 9 - b, 3, '#e2eafc', 8 + b, 9);
      px(ctx, 10, 2, '#ffffff', 6, 10);
      px(ctx, 4, 8, '#f8f9fa', 7, 5);
      px(ctx, 4, 13 + b, '#edf2fb', 2, 3);
      px(ctx, 9, 13 + (1 - b), '#edf2fb', 2, 3);
      px(ctx, 2, 7 + b, '#dee2e6', 2, 3);
      px(ctx, 1, 6 + b, '#7df9ff', 2, 2);
      px(ctx, 12, 6, '#00f5d4', 2, 2);
      px(ctx, 15, 6, '#00f5d4', 2, 2);
      px(ctx, 13, 9 + b, '#ff4d6d', 2, 2);
      break;
    }
    case 'hidden_prism_wisp': {
      // Bobrito Bandito (Beaver Gangster with Fedora Hat & Shades!)
      px(ctx, 5, 3 + b, '#212529', 10, 2);
      px(ctx, 7, 1 + b, '#343a40', 6, 2);
      px(ctx, 5, 5, '#7f5539', 10, 9);
      px(ctx, 7, 10, '#ede0d4', 6, 3);
      px(ctx, 2, 9 + b, '#5c3a21', 3, 4);
      px(ctx, 7, 7, '#111111', 6, 2);
      break;
    }
    case 'hidden_royal_jelly': {
      // Tung Tung Tung Sahur (Wooden Log Drummer holding Baseball Bat!)
      px(ctx, 6, 3 + b, '#b08968', 7, 12);
      px(ctx, 7, 5 + b, '#ddb892', 5, 4);
      px(ctx, 14, 4 - b, '#e6ccb2', 2, 8);
      px(ctx, 7, 6 + b, '#111111', 2, 2);
      px(ctx, 10, 6 + b, '#111111', 2, 2);
      break;
    }
    case 'hidden_void_eye': {
      // Cappuccino Assassino (Ninja Coffee Cup with Twin Katanas!)
      px(ctx, 6, 5 + b, '#f8f9fa', 8, 9);
      px(ctx, 5, 6 + b, '#d90429', 10, 2);
      px(ctx, 2, 4 + b, '#adb5bd', 2, 7);
      px(ctx, 16, 4 + b, '#adb5bd', 2, 7);
      px(ctx, 8, 9 + b, '#111111', 1, 1);
      px(ctx, 11, 9 + b, '#111111', 1, 1);
      break;
    }
    case 'hidden_aurora_fox': {
      // Frigo Camelo (Refrigerator Camel with Big Boots!)
      px(ctx, 5, 4 + b, '#e0fbfc', 9, 9);
      px(ctx, 14, 5 + b, '#ddb892', 3, 4);
      px(ctx, 6, 13 + b, '#5c3a21', 3, 3);
      px(ctx, 11, 13 + (1 - b), '#5c3a21', 3, 3);
      px(ctx, 15, 6 + b, '#111111', 1, 1);
      break;
    }
    case 'hidden_cosmic_wyrm': {
      // Trippi Troppi (Chaotic Shrimp-Cat Hybrid!)
      px(ctx, 5, 7 + b, '#ff758f', 10, 6);
      px(ctx, 11, 3 + b, '#f8f9fa', 5, 5);
      px(ctx, 11, 2 + b, '#ff85a1', 1, 2);
      px(ctx, 15, 2 + b, '#ff85a1', 1, 2);
      px(ctx, 2, 9 - b, '#ff4d6d', 3, 3);
      px(ctx, 12, 5 + b, '#111111', 1, 1);
      px(ctx, 14, 5 + b, '#111111', 1, 1);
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
