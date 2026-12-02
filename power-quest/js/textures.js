// Procedural 2D Cyber/Sci-Fi Pixel-Art Texture Generator for Phaser 3
window.PowerTextures = (function () {
  function drawRects(ctx, rects, scale = 2) {
    rects.forEach(([x, y, w, h, color]) => {
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, w * scale, h * scale);
    });
  }

  function makeCanvasTex(scene, key, w, h, drawFn) {
    if (scene.textures.exists(key)) {
      scene.textures.remove(key);
    }
    const canvasTex = scene.textures.createCanvas(key, w, h);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, w, h);
    canvasTex.refresh();
  }

  function generatePlayer(scene) {
    // Sleek Cyber Exo-Suit Explorer (24x32)
    const frames = [
      { key: 'player_idle_0', legOffset: 0, armY: 7, visor: '#00f5d4', bob: 0, jet: false },
      { key: 'player_idle_1', legOffset: 0, armY: 8, visor: '#72efdd', bob: 1, jet: false },
      { key: 'player_walk_0', legOffset: -2, armY: 7, visor: '#00f5d4', bob: 0, jet: false },
      { key: 'player_walk_1', legOffset: 0, armY: 7, visor: '#00f5d4', bob: -1, jet: false },
      { key: 'player_walk_2', legOffset: 2, armY: 7, visor: '#00f5d4', bob: 0, jet: false },
      { key: 'player_walk_3', legOffset: 0, armY: 7, visor: '#00f5d4', bob: -1, jet: false },
      { key: 'player_jump', legOffset: -1, armY: 6, visor: '#80ffdb', bob: -1, jet: true },
      { key: 'player_fall', legOffset: 2, armY: 9, visor: '#00f5d4', bob: 0, jet: false },
      { key: 'player_shoot', legOffset: 0, armY: 7, visor: '#ffd166', bob: 0, muzzle: true, jet: false }
    ];

    frames.forEach((f) => {
      makeCanvasTex(scene, f.key, 24, 32, (ctx) => {
        const b = f.bob;
        // Jetpack / Core Battery Module
        drawRects(ctx, [
          [1, 5 + b, 3, 7, '#1e293b'],
          [1, 6 + b, 2, 5, '#00f5d4']
        ], 2);
        if (f.jet) {
          drawRects(ctx, [
            [1, 12 + b, 2, 2, '#ffbe0b'],
            [1, 14 + b, 1, 2, '#ff006e']
          ], 2);
        }
        // Cyber Helmet & Glowing Visor
        drawRects(ctx, [
          [3, 1 + b, 6, 5, '#334155'],
          [4, 0 + b, 4, 1, '#64748b'],
          [6, 2 + b, 3, 2, '#020617'],
          [7, 2 + b, 2, 2, f.visor]
        ], 2);
        // Exo-Armor Torso
        drawRects(ctx, [
          [4, 6 + b, 5, 6, '#1e293b'],
          [5, 6 + b, 4, 2, '#475569'],
          [6, 8 + b, 2, 2, '#38bdf8']
        ], 2);
        // Armored Greaves
        drawRects(ctx, [
          [4 + Math.min(0, f.legOffset), 12, 2, 4, '#0f172a'],
          [7 + Math.max(0, f.legOffset), 12, 2, 4, '#0f172a'],
          [4 + Math.min(0, f.legOffset), 15, 2, 1, '#38bdf8'],
          [7 + Math.max(0, f.legOffset), 15, 2, 1, '#38bdf8']
        ], 2);
        // Arm-mounted Plasma Rifle
        drawRects(ctx, [
          [7, f.armY, 4, 2, '#64748b'],
          [10, f.armY, 2, 1, '#00f5d4']
        ], 2);
        if (f.muzzle) {
          drawRects(ctx, [[11, f.armY - 1, 1, 3, '#ffd166']], 2);
        }
      });
    });
  }

  function generateEnemies(scene) {
    // 1. Scrap-Crawler Security Bot (28x28)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `enemy_walker_${i}`, 28, 28, (ctx) => {
        const wheel = i === 0 ? 0 : 1;
        drawRects(ctx, [
          [2, 4, 10, 7, '#334155'],
          [3, 3, 8, 2, '#475569'],
          [8, 5, 3, 2, '#ff0054'], // Red scanner eye
          [4, 6, 3, 2, '#0f172a'],
          [2 + wheel, 11, 3, 3, '#1e293b'],
          [9 - wheel, 11, 3, 3, '#1e293b'],
          [3 + wheel, 12, 1, 1, '#f77f00'],
          [10 - wheel, 12, 1, 1, '#f77f00']
        ], 2);
      });
    });

    // 2. Hunter Seeker Drone (28x24)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `enemy_flyer_${i}`, 28, 24, (ctx) => {
        const rotor = i === 0 ? '#00f5d4' : '#f72585';
        drawRects(ctx, [
          [0, 2, 4, 1, rotor],
          [10, 2, 4, 1, rotor],
          [3, 3, 8, 5, '#1e293b'],
          [5, 4, 4, 3, '#0f172a'],
          [6, 5, 2, 2, '#ff006e'],
          [6, 8, 2, 2, '#ffbe0b']
        ], 2);
      });
    });

    // 3. Juggernaut Riot Mech (36x40)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `enemy_strong_${i}`, 36, 40, (ctx) => {
        const step = i === 0 ? 0 : 1;
        drawRects(ctx, [
          [3, 2, 12, 12, '#1e293b'],
          [2, 4, 14, 4, '#334155'],
          [5, 5, 8, 2, '#ff0054'], // Wide visor
          [6, 9, 6, 3, '#f77f00'], // Core reactor
          [4 + step, 14, 3, 6, '#0f172a'],
          [11 - step, 14, 3, 6, '#0f172a'],
          [0, 6, 2, 8, '#475569'], // Riot shield / shoulder cannon
          [16, 7, 2, 5, '#64748b']
        ], 2);
      });
    });

    // Mini-Boss: Aegis War-Mech (56x56)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `boss_miniboss_${i}`, 56, 56, (ctx) => {
        const pulse = i === 0 ? '#ff0054' : '#ffbe00';
        drawRects(ctx, [
          [4, 4, 20, 18, '#0f172a'],
          [2, 7, 24, 6, '#334155'],
          [7, 9, 14, 3, '#ff0054'],
          [11, 14, 6, 4, pulse],
          [5, 22, 5, 6, '#1e293b'],
          [18, 22, 5, 6, '#1e293b'],
          [0, 9, 3, 9, '#f77f00'],
          [25, 9, 3, 9, '#f77f00']
        ], 2);
      });
    });

    // Final Boss: Omega Core Leviathan (72x72)
    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `boss_final_${i}`, 72, 72, (ctx) => {
        const core = i === 0 ? '#00f5d4' : '#ff006e';
        drawRects(ctx, [
          [6, 4, 24, 22, '#090d16'],
          [3, 8, 30, 10, '#1e1b4b'],
          [9, 10, 5, 4, '#ffbe0b'],
          [22, 10, 5, 4, '#ffbe0b'],
          [14, 16, 8, 6, core],
          [8, 26, 6, 9, '#1e293b'],
          [22, 26, 6, 9, '#1e293b'],
          [0, 11, 4, 12, '#f72585'],
          [32, 11, 4, 12, '#f72585']
        ], 2);
      });
    });
  }

  function generatePickups(scene) {
    // Fusion Cell Small (18x22)
    makeCanvasTex(scene, 'battery_small', 18, 22, (ctx) => {
      drawRects(ctx, [
        [3, 0, 3, 2, '#94a3b8'],
        [1, 2, 7, 9, '#0f172a'],
        [2, 3, 5, 7, '#00f5d4'],
        [3, 5, 3, 3, '#ffffff']
      ], 2);
    });

    // Fusion Core Large (22x26)
    makeCanvasTex(scene, 'battery_large', 22, 26, (ctx) => {
      drawRects(ctx, [
        [3, 0, 5, 2, '#ffd166'],
        [1, 2, 9, 11, '#0f172a'],
        [2, 3, 7, 9, '#38bdf8'],
        [4, 5, 3, 5, '#ffd166']
      ], 2);
    });

    // Emergency Drop Cell (20x24)
    makeCanvasTex(scene, 'battery_emergency', 20, 24, (ctx) => {
      drawRects(ctx, [
        [3, 0, 4, 2, '#ff9f1c'],
        [1, 2, 8, 10, '#3b0712'],
        [2, 3, 6, 8, '#ffbe0b'],
        [4, 5, 2, 4, '#ffffff']
      ], 2);
    });

    // Data Crystal (16x20)
    makeCanvasTex(scene, 'crystal', 16, 20, (ctx) => {
      drawRects(ctx, [
        [3, 0, 2, 2, '#ffffff'],
        [2, 2, 4, 6, '#f72585'],
        [3, 3, 2, 4, '#ff85a1'],
        [3, 8, 2, 2, '#7209b7']
      ], 2);
    });

    // Plasma Ammo Clip (18x18)
    makeCanvasTex(scene, 'ammo_pack', 18, 18, (ctx) => {
      drawRects(ctx, [
        [1, 1, 7, 7, '#1e293b'],
        [2, 2, 5, 5, '#ffb703'],
        [3, 3, 1, 3, '#ffffff'],
        [5, 3, 1, 3, '#ffffff']
      ], 2);
    });

    // Nano-Medkit (18x18)
    makeCanvasTex(scene, 'health_pack', 18, 18, (ctx) => {
      drawRects(ctx, [
        [1, 1, 7, 7, '#0f172a'],
        [2, 2, 5, 5, '#e2e8f0'],
        [4, 2, 1, 5, '#e63946'],
        [2, 4, 5, 1, '#e63946']
      ], 2);
    });
  }

  function generateTilesAndObjects(scene) {
    // Sci-Fi Tech Bulkhead Tiles for all 6 Sectors
    const themes = [
      { id: 1, neon: '#00f5d4', plate: '#1e3a3a', dark: '#0b191e' }, // Bio-Dome Ruins
      { id: 2, neon: '#a855f7', plate: '#1e1b4b', dark: '#0c0a24' }, // Neon Spore Wasteland
      { id: 3, neon: '#38bdf8', plate: '#172554', dark: '#081029' }, // Abyssal Cryo-Cavern
      { id: 4, neon: '#f97316', plate: '#27272a', dark: '#121216' }, // Cyber Foundry
      { id: 5, neon: '#ef4444', plate: '#3b0a14', dark: '#1a0409' }, // Plasma Meltdown
      { id: 6, neon: '#00f5d4', plate: '#1e293b', dark: '#050816' }  // Orbital Core
    ];

    themes.forEach((t) => {
      makeCanvasTex(scene, `tile_${t.id}`, 32, 32, (ctx) => {
        drawRects(ctx, [
          [0, 0, 16, 16, t.dark],
          [0, 0, 16, 2, t.neon],       // Glowing neon top trim
          [1, 3, 14, 12, t.plate],     // Metallic bulkhead plate
          [2, 4, 5, 4, t.dark],        // Tech panel vent
          [9, 4, 5, 4, t.dark],
          [2, 10, 12, 2, t.dark],      // Circuit conduit
          [7, 10, 2, 2, t.neon]        // Circuit node LED
        ], 2);
      });

      makeCanvasTex(scene, `false_wall_${t.id}`, 32, 32, (ctx) => {
        ctx.globalAlpha = 0.65;
        drawRects(ctx, [
          [0, 0, 16, 16, t.plate],
          [2, 2, 12, 2, t.neon],
          [2, 7, 12, 2, t.neon],
          [2, 12, 12, 2, t.neon]
        ], 2);
        ctx.globalAlpha = 1;
      });
    });

    makeCanvasTex(scene, 'moving_plat', 96, 18, (ctx) => {
      drawRects(ctx, [
        [0, 0, 48, 9, '#1e293b'],
        [2, 1, 44, 2, '#00f5d4'],
        [4, 6, 8, 2, '#ffbe0b'],
        [36, 6, 8, 2, '#ffbe0b']
      ], 2);
    });

    makeCanvasTex(scene, 'spikes', 32, 16, (ctx) => {
      for (let s = 0; s < 4; s++) {
        const x = s * 4;
        drawRects(ctx, [
          [x + 1, 0, 2, 3, '#ff0054'],
          [x, 3, 4, 5, '#475569']
        ], 2);
      }
    });

    makeCanvasTex(scene, 'switch_off', 24, 28, (ctx) => {
      drawRects(ctx, [
        [2, 10, 8, 4, '#334155'],
        [4, 2, 4, 8, '#1e293b'],
        [5, 3, 2, 4, '#ef4444']
      ], 2);
    });

    makeCanvasTex(scene, 'switch_on', 24, 28, (ctx) => {
      drawRects(ctx, [
        [2, 10, 8, 4, '#334155'],
        [4, 2, 4, 8, '#1e293b'],
        [5, 3, 2, 4, '#00f5d4']
      ], 2);
    });

    makeCanvasTex(scene, 'door_locked', 28, 96, (ctx) => {
      drawRects(ctx, [
        [0, 0, 14, 48, '#334155'],
        [2, 2, 10, 44, '#0f172a'],
        [4, 18, 6, 12, '#ef4444']
      ], 2);
    });

    makeCanvasTex(scene, 'door_battery', 28, 96, (ctx) => {
      drawRects(ctx, [
        [0, 0, 14, 48, '#1e293b'],
        [2, 2, 10, 44, '#090d16'],
        [4, 18, 6, 12, '#ffd166'],
        [5, 20, 4, 8, '#00f5d4']
      ], 2);
    });

    makeCanvasTex(scene, 'electric_off', 32, 64, (ctx) => {
      drawRects(ctx, [
        [2, 0, 12, 3, '#475569'],
        [2, 29, 12, 3, '#475569']
      ], 2);
    });

    makeCanvasTex(scene, 'electric_on', 32, 64, (ctx) => {
      drawRects(ctx, [
        [2, 0, 12, 3, '#475569'],
        [2, 29, 12, 3, '#475569'],
        [6, 3, 4, 26, '#00f5d4'],
        [7, 4, 2, 24, '#ffffff']
      ], 2);
    });

    makeCanvasTex(scene, 'falling_rock', 28, 28, (ctx) => {
      drawRects(ctx, [
        [2, 0, 10, 4, '#38bdf8'],
        [1, 4, 12, 6, '#1e293b'],
        [3, 10, 8, 4, '#0f172a']
      ], 2);
    });

    [0, 1].forEach((i) => {
      makeCanvasTex(scene, `portal_${i}`, 48, 64, (ctx) => {
        const outer = i === 0 ? '#00f5d4' : '#38bdf8';
        const inner = i === 0 ? '#7209b7' : '#f72585';
        drawRects(ctx, [
          [2, 1, 20, 30, outer],
          [5, 4, 14, 24, inner],
          [8, 8, 8, 16, '#ffffff']
        ], 2);
      });
    });

    makeCanvasTex(scene, 'bullet_player', 14, 6, (ctx) => {
      drawRects(ctx, [
        [0, 0, 7, 3, '#00f5d4'],
        [2, 1, 4, 1, '#ffffff']
      ], 2);
    });

    makeCanvasTex(scene, 'bullet_enemy', 10, 10, (ctx) => {
      drawRects(ctx, [
        [0, 0, 5, 5, '#ff0054'],
        [1, 1, 3, 3, '#ffbe0b']
      ], 2);
    });

    const particles = {
      particle_cyan: '#00f5d4',
      particle_gold: '#ffd166',
      particle_red: '#ff0054',
      particle_green: '#38bdf8',
      particle_purple: '#f72585'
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
