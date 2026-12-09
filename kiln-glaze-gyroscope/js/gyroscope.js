import { kilnAudio } from './audio.js';

export function normalizeAngle(angle) {
  let a = angle % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function angleDiff(a, b) {
  return normalizeAngle(a - b);
}

export function createGyroNode({
  id,
  name,
  x,
  y,
  radius = 42,
  color = '#ffae42',
  innerAngle = 0.55,
  targetAngle = 0,
  linkedPlatformIds = []
}) {
  return {
    id,
    name,
    x,
    y,
    radius,
    color,
    outerAngle: -innerAngle * 0.6,
    innerAngle,
    targetAngle,
    precessVelocity: 0,
    linkedPlatformIds,
    alignment: 0,
    stabilized: false,
    tolerance: 0.28 // ~16 degrees
  };
}

export function precessNode(node, direction, dt) {
  const rate = 2.65; // radians per second
  const delta = direction * rate * dt;
  node.innerAngle = normalizeAngle(node.innerAngle + delta);
  node.outerAngle = normalizeAngle(node.outerAngle - delta * 0.65);
  node.precessVelocity = direction * rate;
}

export function setNodeAngleFromPointer(node, px, py) {
  const angle = Math.atan2(py - node.y, px - node.x);
  const diff = angleDiff(angle, node.innerAngle);
  node.innerAngle = normalizeAngle(angle);
  node.outerAngle = normalizeAngle(node.outerAngle - diff * 0.65);
}

export function applyJoltToGyroNode(node, impulseAngle) {
  node.targetAngle = normalizeAngle(node.targetAngle + impulseAngle);
  node.outerAngle = normalizeAngle(node.outerAngle + impulseAngle * 0.8);
  node.stabilized = false;
}

export function updateGyroNodes(nodes, dt) {
  for (const node of nodes) {
    // Passive gyroscopic drift when not actively precessed
    node.outerAngle = normalizeAngle(node.outerAngle + 0.55 * dt);
    node.precessVelocity *= 0.86;

    const err = Math.abs(angleDiff(node.innerAngle, node.targetAngle));
    node.alignment = Math.max(0, 1 - err / Math.PI);

    const wasStabilized = node.stabilized;
    node.stabilized = err <= node.tolerance;

    if (node.stabilized && !wasStabilized) {
      // Snap gently toward exact alignment when entering tolerance
      node.innerAngle = normalizeAngle(
        node.innerAngle + angleDiff(node.targetAngle, node.innerAngle) * 0.25
      );
      kilnAudio.playStabilize();
    }
  }
}

export function getOverallStability(nodes) {
  if (!nodes.length) return 1;
  const total = nodes.reduce((sum, n) => sum + n.alignment, 0);
  return total / nodes.length;
}
