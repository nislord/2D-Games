import {
  AIR_DRAG,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  GRAVITY,
  GROUND_FRICTION,
  HUD_HEIGHT,
  JUMP_VELOCITY,
  MAX_MOVE_SPEED,
  MOVE_ACCEL
} from './state.js';
import { getPlatformSurfaceY } from './platforms.js';
import { kilnAudio } from './audio.js';

export function createPlayer(x, y) {
  return {
    x,
    y,
    w: 26,
    h: 34,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    standingPlatform: null,
    invulnTimer: 0,
    hp: 3,
    maxHp: 3,
    pathHistory: [] // Array of { x, y, t }
  };
}

export function updatePlayer(player, input, platforms, elapsed, dt) {
  if (player.invulnTimer > 0) {
    player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  }

  let moveDir = 0;
  if (input.left) moveDir -= 1;
  if (input.right) moveDir += 1;

  if (moveDir !== 0) {
    player.facing = moveDir;
    player.vx += moveDir * MOVE_ACCEL * dt;
  } else {
    player.vx *= player.onGround ? GROUND_FRICTION : AIR_DRAG;
  }

  // Apply slope slide when standing on a tilting platform
  if (player.onGround && player.standingPlatform && player.standingPlatform.tilting) {
    const slopeForce = Math.sin(player.standingPlatform.tilt) * 520;
    player.vx += slopeForce * dt;
  }

  if (player.vx > MAX_MOVE_SPEED) player.vx = MAX_MOVE_SPEED;
  if (player.vx < -MAX_MOVE_SPEED) player.vx = -MAX_MOVE_SPEED;

  if (input.jump && player.onGround) {
    player.vy = JUMP_VELOCITY;
    player.onGround = false;
    player.standingPlatform = null;
    kilnAudio.playJump();
  }

  player.vy += GRAVITY * dt;
  if (player.vy > 780) player.vy = 780;

  const prevFootY = player.y + player.h;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Keep player within chamber walls
  if (player.x < 18) {
    player.x = 18;
    player.vx = 0;
  } else if (player.x + player.w > CANVAS_WIDTH - 18) {
    player.x = CANVAS_WIDTH - 18 - player.w;
    player.vx = 0;
  }

  if (player.y < HUD_HEIGHT + 8) {
    player.y = HUD_HEIGHT + 8;
    if (player.vy < 0) player.vy = 0;
  }

  // Platform landing / surface collision
  player.onGround = false;
  player.standingPlatform = null;
  const centerX = player.x + player.w * 0.5;
  const currFootY = player.y + player.h;

  for (const p of platforms) {
    if (centerX < p.x - 6 || centerX > p.x + p.w + 6) continue;
    const surfaceY = getPlatformSurfaceY(p, centerX);
    if (player.vy >= 0 && prevFootY <= surfaceY + 14 && currFootY >= surfaceY - 2) {
      player.y = surfaceY - player.h;
      player.vy = 0;
      player.onGround = true;
      player.standingPlatform = p;
      break;
    }
  }

  // Record path history for 3-second trailing shadow hazard
  player.pathHistory.push({ x: player.x, y: player.y, t: elapsed });
  // Prune samples older than 6 seconds to keep memory bounded
  while (player.pathHistory.length > 0 && elapsed - player.pathHistory[0].t > 6.5) {
    player.pathHistory.shift();
  }

  return player.y > CANVAS_HEIGHT - 12;
}
