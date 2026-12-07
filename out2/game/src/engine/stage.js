// Draws one frame of a scene: its cached painted backdrop, the moving atmosphere, then every prop and
// Pell sorted by where their feet touch the floor, so whoever stands nearer is drawn in front.
import { canvasGrain, offscreen, vignette } from '../paint/brush.js';
import { seededRandom } from '../paint/random.js';
import { drawPell } from '../actors/pell.js';
import { STAGE_H, VIEW_W } from '../world/config.js';
import { quay } from '../scenes/quay.js';
import { lampRoom } from '../scenes/lampRoom.js';
import { netShed } from '../scenes/netShed.js';

export const SCENES = { quay, lampRoom, netShed };

const backdrops = new Map();

/** The scene's backdrop, painted once from its seed and kept. */
export function backdropFor(scene) {
  if (!backdrops.has(scene.id)) {
    const canvas = offscreen(VIEW_W, STAGE_H);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const rng = seededRandom(scene.seed);
    scene.paintBackdrop(ctx, rng);
    canvasGrain(ctx, rng, VIEW_W, STAGE_H, 9);
    vignette(ctx, VIEW_W, STAGE_H, 0.5);
    backdrops.set(scene.id, canvas);
  }
  return backdrops.get(scene.id);
}

/** Draw the scene and everyone in it. `withPlayer` is false on the title card. */
export function drawStage(ctx, state, scene, { withPlayer = true } = {}) {
  const time = state.time;
  ctx.drawImage(backdropFor(scene), 0, 0);
  scene.drawAtmosphere(ctx, state, time);
  const drawables = scene.props(state, time);
  if (withPlayer) {
    const p = state.player;
    drawables.push({
      y: p.y,
      draw: (c) => drawPell(c, p.x, p.y, scene.depthScale(p.y), p.facing, p.moving ? p.walkTime : 0, { rim: scene.keyLight, pose: state.pose ?? 'idle', time }),
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw(ctx);
  if (scene.drawForeground) scene.drawForeground(ctx, state, time);
}
