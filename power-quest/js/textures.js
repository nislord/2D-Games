// Procedural 2D Pixel-Art Texture Generator for Phaser 3
window.PowerTextures = (function () {
  function drawRects(ctx, rects, scale = 2) {
    rects.forEach(([x, y, w, h, color]) => {
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, w * scale, h * scale);
    });
  }

  function makeCanvasTex(scene, key, w, h, drawFn) {
    if (scene.textures.exists(key)) return;
    const canvasTex = scene.textures.createCanvas(key, w, h);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, w, h);
    canvasTex.refresh();
  }

  function generatePlayer(scene) {
    const frames = [
      { key: 'player_idle_0', legOffset: 0, armY: 8, visor: '#3cf2ff', bob: 0 },
      { key: 'player_idle_1', legOffset: 0, armY: 9, visor: '#7cf8ff', bob: 1 },
      { key: 'player_walk_0', legOffset: -2, armY: 8, visor: '#3cf2ff', bob: 0 },
      { key: 'player_walk_1', legOffset: 0, armY: 8, visor: '#3cf2ff', bob: -1 },
      { key: 'player_walk_2', legOffset: 2, armY: 8, visor: '#3cf2ff', bob: 0 },
      { key: 'player_walk_3', legOffset: 0, armY: 8, visor: '#3cf2ff', bob: -1 },
      { key: 'player_jump', legOffset: -1, armY: 6, visor: '#7cf8ff', bob: -1 },
      { key: 'player_fall', legOffset: 2, armY: 10, visor: '#3cf2ff', bob: 0 },
      { key: 'player_shoot', legOffset: 0, armY: 7, visor: '#fff066', bob: 0, muzzle: true }
    ];

    frames.forEach((f) => {
      makeCanvasTex(scene, f.key, 24, 32, (ctx) => {
        const b = f.bob;
        // Backpack battery pack
        drawRects(ctx, [
          [1, 6 + b, 3, 7, '#1d3557'],
          [1, 7 + b, 2, 5, '#00f5d4']
        ], 2);
        // Helmet & visor
        drawRects(ctx, [
          [3, 1 + b, 6, 5, '#d8e2dc'],
          [4, 0 + b, 4, 1, '#a8dadc'],
          [6, 2 + b, 3, 3, '#0b132b'],
          [7, 2 + b, 2, 2, f.visor]
        ], 2);
        // Suit torso
        drawRects(ctx, [
          [4, 6 + b, 5, 6, '#3a86ff'],
          [5, 7 + b, 3, 3, '#1d3557'],
          [6, 8 + b, 1, 2, '#00f5d4']
        ], 2);
        // Legs
        drawRects(ctx, [
          [4 + Math.min(0, f.legOffset), 12, 2, 4, '#2b2d42'],
          [7 + Math.max(0, f.legOffset), 12, 2, 4, '#2b2d42'],
          [4 + Math.min(0, f.legOffset), 15, 2, 1, '#8d99ae'],
          [7 + Math.max(0, f.legOffset), 15, 2, 1, '#8d99ae']
        ], 2);
        // Energy Gun Arm
        drawRects(ctx, [
          [7, f.armY, 4, 2, '#495057'],
          [10, f.armY, 2, 1, '#00f5d4']
        ], 2);
        if (f.muzzle) {
          drawRects(ctx, [[11, f.armY - 1, 1, 3, '#fff066']], 2);
        }
      });
    });
  }

  function generateEnemies(scene) {
    // 1. Walking monster (28x28)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `enemy_walker_${i}`, 28, 28, (ctx) => {
        const leg = i === 0 ? 0 : 2;
        drawRects(ctx, [
          [2, 3, 10, 8, '#9b2226'],
          [3, 2, 8, 2, '#ae2012'],
          [4, 5, 2, 2, '#ffd166'],
          [8, 5, 2, 2, '#ffd166'],
          [5, 8, 4, 1, '#000000'],
          [3 + leg, 11, 2, 3, '#6a040f'],
          [9 - leg, 11, 2, 3, '#6a040f']
        ], 2);
      });
    });

    // 2. Flying monster (28x24)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `enemy_flyer_${i}`, 28, 24, (ctx) => {
        const wingY = i === 0 ? 1 : 4;
        drawRects(ctx, [
          [0, wingY, 4, 3, '#7209b7'],
          [10, wingY, 4, 3, '#7209b7'],
          [4, 3, 6, 6, '#b5179e'],
          [5, 5, 1, 2, '#00f5d4'],
          [8, 5, 1, 2, '#00f5d4'],
          [6, 9, 2, 2, '#f72585']
        ], 2);
      });
    });

    // 3. Strong monster (36x40)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `enemy_strong_${i}`, 36, 40, (ctx) => {
        const step = i === 0 ? 0 : 1;
        drawRects(ctx, [
          [3, 2, 12, 12, '#3d405b'],
          [2, 4, 14, 4, '#5c677d'],
          [5, 5, 3, 2, '#ff4d6d'],
          [10, 5, 3, 2, '#ff4d6d'],
          [6, 9, 6, 3, '#ff9f1c'],
          [4 + step, 14, 3, 6, '#2b2d42'],
          [11 - step, 14, 3, 6, '#2b2d42'],
          [1, 8, 2, 5, '#e07a5f'],
          [15, 8, 2, 5, '#e07a5f']
        ], 2);
      });
    });

    // Mini-boss (56x56)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `boss_miniboss_${i}`, 56, 56, (ctx) => {
        const pulse = i === 0 ? '#ff0054' : '#ffbd00';
        drawRects(ctx, [
          [4, 4, 20, 18, '#2b2d42'],
          [2, 8, 24, 6, '#5c0029'],
          [7, 9, 4, 3, '#ff0054'],
          [17, 9, 4, 3, '#ff0054'],
          [11, 14, 6, 4, pulse],
          [5, 22, 5, 6, '#1a1a2e'],
          [18, 22, 5, 6, '#1a1a2e'],
          [0, 10, 3, 8, '#8d99ae'],
          [25, 10, 3, 8, '#8d99ae']
        ], 2);
      });
    });

    // Final Boss (72x72)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `boss_final_${i}`, 72, 72, (ctx) => {
        const core = i === 0 ? '#00f5d4' : '#ff006e';
        drawRects(ctx, [
          [6, 4, 24, 22, '#1b1b3a'],
          [3, 8, 30, 10, '#3a0ca3'],
          [9, 10, 5, 4, '#ffbe0b'],
          [22, 10, 5, 4, '#ffbe0b'],
          [14, 16, 8, 6, core],
          [8, 26, 6, 9, '#2b2d42'],
          [22, 26, 6, 9, '#2b2d42'],
          [0, 12, 4, 10, '#f72585'],
          [32, 12, 4, 10, '#f72585']
        ], 2);
      });
    });
  }

  function generatePickups(scene) {
    // Small battery (18x22)
    makeCanvasTex(scene, 'battery_small', 18, 22, (ctx) => {
      drawRects(ctx, [
        [3, 0, 3, 2, '#adb5bd'],
        [1, 2, 7, 9, '#1b4332'],
        [2, 3, 5, 7, '#00f5d4'],
        [3, 5, 3, 3, '#ffffff']
      ], 2);
    });

    // Large battery (22x26)
    makeCanvasTex(scene, 'battery_large', 22, 26, (ctx) => {
      drawRects(ctx, [
        [3, 0, 5, 2, '#ffd166'],
        [1, 2, 9, 11, '#073b4c'],
        [2, 3, 7, 9, '#06d6a0'],
        [4, 5, 3, 5, '#ffd166']
      ], 2);
    });

    // Emergency battery (20x24)
    makeCanvasTex(scene, 'battery_emergency', 20, 24, (ctx) => {
      drawRects(ctx, [
        [3, 0, 4, 2, '#ff9f1c'],
        [1, 2, 8, 10, '#590d22'],
        [2, 3, 6, 8, '#ffbe0b'],
        [4, 5, 2, 4, '#ffffff']
      ], 2);
    });

    // Crystal (16x20)
    makeCanvasTex(scene, 'crystal', 16, 20, (ctx) => {
      drawRects(ctx, [
        [3, 0, 2, 2, '#ffffff'],
        [2, 2, 4, 6, '#b5179e'],
        [3, 3, 2, 4, '#f72585'],
        [3, 8, 2, 2, '#7209b7']
      ], 2);
    });

    // Ammo pack (18x18)
    makeCanvasTex(scene, 'ammo_pack', 18, 18, (ctx) => {
      drawRects(ctx, [
        [1, 1, 7, 7, '#2b2d42'],
        [2, 2, 5, 5, '#ffb703'],
        [3, 3, 1, 3, '#fb8500'],
        [5, 3, 1, 3, '#fb8500']
      ], 2);
    });

    // Health pack (18x18)
    makeCanvasTex(scene, 'health_pack', 18, 18, (ctx) => {
      drawRects(ctx, [
        [1, 1, 7, 7, '#f8f9fa'],
        [4, 2, 1, 5, '#e63946'],
        [2, 4, 5, 1, '#e63946']
      ], 2);
    });
  }

  function generateTilesAndObjects(scene) {
    const themes = [
      { id: 1, top: '#52b788', mid: '#2d6a4f', dark: '#1b4332' }, // Green Valley
      { id: 2, top: '#4ea8de', mid: '#2c3e50', dark: '#1a252f' }, // Dark Forest
      { id: 3, top: '#9d4edd', mid: '#4a3b5c', dark: '#241b35' }, // Underground Cave
      { id: 4, top: '#f77f00', mid: '#495057', dark: '#212529' }, // Abandoned Factory
      { id: 5, top: '#e63946', mid: '#590d22', dark: '#2b0912' }, // Danger Zone
      { id: 6, top: '#00f5d4', mid: '#1d3557', dark: '#0b132b' }  // Final Escape
    ];

    themes.forEach((t) => {
      makeCanvasTex(scene, `tile_${t.id}`, 32, 32, (ctx) => {
        drawRects(ctx, [
          [0, 0, 16, 16, t.dark],
          [0, 0, 16, 4, t.top],
          [1, 5, 6, 4, t.mid],
          [9, 7, 5, 4, t.mid],
          [2, 11, 5, 3, t.mid]
        ], 2);
      });

      makeCanvasTex(scene, `false_wall_${t.id}`, 32, 32, (ctx) => {
        ctx.globalAlpha = 0.78;
        drawRects(ctx, [
          [0, 0, 16, 16, t.mid],
          [2, 2, 4, 4, t.top],
          [10, 10, 4, 4, t.top]
        ], 2);
        ctx.globalAlpha = 1;
      });
    });

    makeCanvasTex(scene, 'moving_plat', 96, 18, (ctx) => {
      drawRects(ctx, [
        [0, 0, 48, 9, '#3d5a80'],
        [2, 1, 44, 3, '#98c1d9'],
        [4, 6, 8, 2, '#00f5d4'],
        [36, 6, 8, 2, '#00f5d4']
      ], 2);
    });

    makeCanvasTex(scene, 'spikes', 32, 16, (ctx) => {
      for (let s = 0; s < 4; s++) {
        const x = s * 4;
        drawRects(ctx, [
          [x + 1, 0, 2, 3, '#e5e5e5'],
          [x, 3, 4, 5, '#8d99ae']
        ], 2);
      }
    });

    makeCanvasTex(scene, 'switch_off', 24, 28, (ctx) => {
      drawRects(ctx, [
        [2, 10, 8, 4, '#495057'],
        [5, 2, 2, 8, '#e63946'],
        [4, 1, 4, 2, '#ff4d6d']
      ], 2);
    });

    makeCanvasTex(scene, 'switch_on', 24, 28, (ctx) => {
      drawRects(ctx, [
        [2, 10, 8, 4, '#495057'],
        [5, 2, 2, 8, '#06d6a0'],
        [4, 1, 4, 2, '#80ffdb']
      ], 2);
    });

    makeCanvasTex(scene, 'door_locked', 28, 96, (ctx) => {
      drawRects(ctx, [
        [0, 0, 14, 48, '#495057'],
        [2, 2, 10, 44, '#212529'],
        [4, 20, 6, 8, '#e63946']
      ], 2);
    });

    makeCanvasTex(scene, 'door_battery', 28, 96, (ctx) => {
      drawRects(ctx, [
        [0, 0, 14, 48, '#1d3557'],
        [2, 2, 10, 44, '#0b132b'],
        [4, 18, 6, 12, '#ffd166'],
        [5, 20, 4, 8, '#00f5d4']
      ], 2);
    });

    makeCanvasTex(scene, 'electric_off', 32, 64, (ctx) => {
      drawRects(ctx, [
        [2, 0, 12, 3, '#495057'],
        [2, 29, 12, 3, '#495057']
      ], 2);
    });

    makeCanvasTex(scene, 'electric_on', 32, 64, (ctx) => {
      drawRects(ctx, [
        [2, 0, 12, 3, '#495057'],
        [2, 29, 12, 3, '#495057'],
        [6, 3, 4, 26, '#00f5d4'],
        [7, 4, 2, 24, '#ffffff']
      ], 2);
    });

    makeCanvasTex(scene, 'falling_rock', 28, 28, (ctx) => {
      drawRects(ctx, [
        [2, 0, 10, 4, '#6c757d'],
        [1, 4, 12, 6, '#495057'],
        [3, 10, 8, 4, '#343a40']
      ], 2);
    });

    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `portal_${i}`, 48, 64, (ctx) => {
        const outer = i === 0 ? '#00bbf9' : '#00f5d4';
        const inner = i === 0 ? '#9b5de5' : '#f15bb5';
        drawRects(ctx, [
          [2, 1, 20, 30, outer],
          [5, 4, 14, 24, inner],
          [8, 8, 8, 16, '#ffffff']
        ], 2);
      });
    });

    makeCanvasTex(scene, 'bullet_player', 12, 6, (ctx) => {
      drawRects(ctx, [
        [0, 0, 6, 3, '#00f5d4'],
        [1, 1, 4, 1, '#ffffff']
      ], 2);
    });

    makeCanvasTex(scene, 'bullet_enemy', 10, 10, (ctx) => {
      drawRects(ctx, [
        [0, 0, 5, 5, '#ff4d6d'],
        [1, 1, 3, 3, '#ffd166']
      ], 2);
    });

    const particles = {
      particle_cyan: '#00f5d4',
      particle_gold: '#ffd166',
      particle_red: '#ff4d6d',
      particle_green: '#52b788',
      particle_purple: '#b5179e'
    };
    Object.entries(particles).forEach(([key, color]) => {
      makeCanvasTex(scene, key, 6, 6, (ctx) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 6, 6);
      });
    });
  }

  function generateAll(scene) {
    generatePlayer(scene);
    generateEnemies(scene);
    generatePickups(scene);
    generateTilesAndObjects(scene);
  }

  return { generateAll };
})();
