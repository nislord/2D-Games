import { createGyroNode } from './gyroscope.js';
import { createPlatform } from './platforms.js';
import { createPlayer } from './player.js';

export const LEVELS = [
  {
    id: 1,
    name: 'Level 1: Introductory Kiln',
    subtitle: 'Two-Node Gyroscope • No Active Thermal Cracks',
    joltInterval: 5.5,
    hasThermalCracks: false,
    hasTrailingShadow: false,
    build() {
      const player = createPlayer(64, 460);

      const gyroNodes = [
        createGyroNode({
          id: 'amber',
          name: 'Amber Node',
          x: 240,
          y: 165,
          radius: 42,
          color: '#ffae42',
          innerAngle: 0.9,
          targetAngle: 0.0,
          linkedPlatformIds: ['tilt-1', 'tilt-2']
        }),
        createGyroNode({
          id: 'cobalt',
          name: 'Cobalt Node',
          x: 690,
          y: 165,
          radius: 42,
          color: '#4fd1c5',
          innerAngle: -0.95,
          targetAngle: 0.0,
          linkedPlatformIds: ['tilt-3', 'tilt-4']
        })
      ];

      const platforms = [
        createPlatform({ id: 'start', x: 24, y: 520, w: 150, h: 24, tilting: false }),
        createPlatform({ id: 'tilt-1', x: 195, y: 465, w: 145, h: 18, tilting: true, nodeId: 'amber', tilt: 0.22 }),
        createPlatform({ id: 'tilt-2', x: 370, y: 405, w: 145, h: 18, tilting: true, nodeId: 'amber', tilt: -0.2 }),
        createPlatform({ id: 'mid-ledge', x: 540, y: 350, w: 105, h: 20, tilting: false }),
        createPlatform({ id: 'tilt-3', x: 670, y: 295, w: 145, h: 18, tilting: true, nodeId: 'cobalt', tilt: 0.24 }),
        createPlatform({ id: 'tilt-4', x: 500, y: 235, w: 140, h: 18, tilting: true, nodeId: 'cobalt', tilt: -0.22 }),
        createPlatform({ id: 'exit-ledge', x: 775, y: 205, w: 160, h: 24, tilting: false })
      ];

      const seals = [
        { x: 268, y: 422, r: 12, collected: false },
        { x: 442, y: 362, r: 12, collected: false },
        { x: 742, y: 252, r: 12, collected: false }
      ];

      const exitGate = { x: 855, y: 133, w: 54, h: 72, unlocked: false };

      return {
        player,
        gyroNodes,
        platforms,
        seals,
        thermalCracks: [],
        exitGate
      };
    }
  }
];
