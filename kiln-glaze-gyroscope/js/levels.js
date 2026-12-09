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
  },
  {
    id: 2,
    name: 'Level 2: High-Pressure Finale',
    subtitle: 'Moving Thermal Cracks • 3s Trailing Shadow Hazard',
    joltInterval: 4.2,
    hasThermalCracks: true,
    hasTrailingShadow: true,
    build() {
      const player = createPlayer(56, 480);

      const gyroNodes = [
        createGyroNode({
          id: 'amber',
          name: 'Amber Node',
          x: 215,
          y: 150,
          radius: 40,
          color: '#ffae42',
          innerAngle: -1.1,
          targetAngle: 0.25,
          linkedPlatformIds: ['l2-tilt-1', 'l2-tilt-3']
        }),
        createGyroNode({
          id: 'cobalt',
          name: 'Cobalt Node',
          x: 485,
          y: 150,
          radius: 40,
          color: '#4fd1c5',
          innerAngle: 1.25,
          targetAngle: -0.25,
          linkedPlatformIds: ['l2-tilt-2', 'l2-tilt-4']
        }),
        createGyroNode({
          id: 'crimson',
          name: 'Ember Node',
          x: 755,
          y: 150,
          radius: 40,
          color: '#ff7043',
          innerAngle: 0.75,
          targetAngle: -0.4,
          linkedPlatformIds: ['l2-tilt-5']
        })
      ];

      const platforms = [
        createPlatform({ id: 'l2-start', x: 24, y: 530, w: 135, h: 22, tilting: false }),
        createPlatform({ id: 'l2-tilt-1', x: 185, y: 475, w: 135, h: 18, tilting: true, nodeId: 'amber', tilt: 0.28 }),
        createPlatform({ id: 'l2-tilt-2', x: 350, y: 425, w: 135, h: 18, tilting: true, nodeId: 'cobalt', tilt: -0.26 }),
        createPlatform({ id: 'l2-mid', x: 515, y: 380, w: 105, h: 20, tilting: false }),
        createPlatform({ id: 'l2-tilt-3', x: 335, y: 315, w: 135, h: 18, tilting: true, nodeId: 'amber', tilt: -0.22 }),
        createPlatform({ id: 'l2-tilt-4', x: 505, y: 265, w: 135, h: 18, tilting: true, nodeId: 'cobalt', tilt: 0.24 }),
        createPlatform({ id: 'l2-tilt-5', x: 665, y: 235, w: 120, h: 18, tilting: true, nodeId: 'crimson', tilt: -0.25 }),
        createPlatform({ id: 'l2-exit', x: 810, y: 205, w: 126, h: 24, tilting: false })
      ];

      const seals = [
        { x: 252, y: 432, r: 12, collected: false },
        { x: 418, y: 382, r: 12, collected: false },
        { x: 402, y: 272, r: 12, collected: false },
        { x: 725, y: 192, r: 12, collected: false }
      ];

      const thermalCracks = [
        { x: 190, y: 560, vx: 68, vy: 0, len: 92, angle: 0, minX: 140, maxX: 780, active: true },
        { x: 640, y: 340, vx: -54, vy: 28, len: 78, angle: 0.35, minX: 220, maxX: 820, minY: 240, maxY: 500, active: true },
        { x: 310, y: 210, vx: 62, vy: 24, len: 74, angle: -0.25, minX: 160, maxX: 800, minY: 190, maxY: 450, active: true }
      ];

      const exitGate = { x: 858, y: 133, w: 54, h: 72, unlocked: false };

      return {
        player,
        gyroNodes,
        platforms,
        seals,
        thermalCracks,
        exitGate
      };
    }
  }
];
