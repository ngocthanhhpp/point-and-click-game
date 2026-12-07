// Moves Pell across the scene's walkable floor, scaling with depth and stepping in time with the stride.
import { WALK_SPEED } from '../world/config.js';

/** Clamp a point onto the scene's walkable floor. */
export function clampToFloor(scene, x, y) {
  const b = scene.walkBox;
  return [Math.max(b.x0, Math.min(b.x1, x)), Math.max(b.y0, Math.min(b.y1, y))];
}

/** Move the player toward their target; calls onStep at each footfall. */
export function updateWalker(state, scene, dt, onStep) {
  const p = state.player;
  if (!p.moving) return;
  const dx = p.targetX - p.x;
  const dy = p.targetY - p.y;
  const dist = Math.hypot(dx, dy);
  const speed = WALK_SPEED * scene.depthScale(p.y) * dt;
  if (Math.abs(dx) > 2) p.facing = dx > 0 ? 1 : -1;
  if (dist <= speed) {
    p.x = p.targetX;
    p.y = p.targetY;
    p.moving = false;
    p.walkTime = 0;
    const done = p.onArrive;
    p.onArrive = null;
    if (done) done(true);
    return;
  }
  p.x += (dx / dist) * speed;
  // Depth moves look slower, as they should on a receding floor.
  p.y += (dy / dist) * speed * 0.8;
  const before = Math.floor(p.walkTime / Math.PI);
  p.walkTime += dt * 11;
  if (Math.floor(p.walkTime / Math.PI) !== before && onStep) onStep();
}

/** Put the player at a scene entry point, standing still. */
export function placePlayer(state, entry) {
  const p = state.player;
  if (p.onArrive) p.onArrive(false);
  Object.assign(p, { x: entry.x, y: entry.y, targetX: entry.x, targetY: entry.y, facing: entry.facing, moving: false, walkTime: 0, onArrive: null });
}
