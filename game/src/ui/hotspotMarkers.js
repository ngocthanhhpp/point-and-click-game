// What makes a hotspot look usable: a soft glint that drifts over each one now and then, the
// hover label naming the action a click would take, and the lantern view that rings every hotspot.
import { glow, roundRect } from '../paint/brush.js';
import { ITEMS } from '../world/items.js';
import { STAGE_H } from '../world/config.js';

const VERB = { talk: 'Talk to', use: 'Use', look: 'Look at', exit: 'Go through' };

/** The words a click on `spot` would act out, with the selected item if any. */
export function actionLabel(spot, itemId) {
  if (itemId) return `Use ${ITEMS[itemId].name} on ${spot.name}`;
  if (spot.kind === 'exit' && spot.id === 'stairs') return 'Go down the stairs';
  return `${VERB[spot.kind] ?? 'Use'} ${spot.name}`;
}

/** Idle glints: each hotspot sparkles in its turn so the eye finds what can be touched. */
export function drawGlints(ctx, spots, time) {
  spots.forEach((spot, i) => {
    const phase = (time * 0.45 + i * 0.37) % 2.2;
    if (phase > 1) return;
    const [x, y, w, h] = spot.rect;
    const cx = x + w * 0.5 + Math.sin(i * 3.1) * w * 0.2;
    const cy = y + h * 0.35;
    const a = Math.sin(phase * Math.PI);
    glow(ctx, cx, cy, 22, '255,236,180', 0.55 * a);
    star(ctx, cx, cy, 9 * a + 2, `rgba(255,250,225,${0.9 * a})`);
  });
}

/** The lantern view (Tab): ring every hotspot and name it. */
export function drawHintRings(ctx, spots, time) {
  for (const spot of spots) {
    const [x, y, w, h] = spot.rect;
    const cx = x + w / 2;
    const cy = Math.max(30, y + h / 2);
    const pulse = 1 + Math.sin(time * 4) * 0.08;
    ctx.strokeStyle = 'rgba(255,217,138,0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, (w / 2 + 6) * pulse, (h / 2 + 6) * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    tag(ctx, spot.name, cx, Math.min(STAGE_H - 20, y + h + 20));
  }
}

/** The label of what a click would do, in a painted banner at the foot of the scene. */
export function drawActionLabel(ctx, text, hint) {
  ctx.font = 'bold 22px Georgia, "Times New Roman", serif';
  const w = ctx.measureText(text).width + 60;
  const x = 640 - w / 2, y = STAGE_H - 50;
  roundRect(ctx, x, y, w, 38, 19);
  ctx.fillStyle = 'rgba(24,16,30,0.82)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(243,201,107,0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe7b0';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, y + 26);
  if (hint) {
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillStyle = 'rgba(255,240,210,0.75)';
    ctx.fillText(hint, 640, y - 8);
  }
  ctx.textAlign = 'left';
}

function tag(ctx, text, x, y) {
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(text).width + 18;
  roundRect(ctx, x - w / 2, y - 14, w, 24, 12);
  ctx.fillStyle = 'rgba(24,16,30,0.85)';
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 3);
  ctx.textAlign = 'left';
}

function star(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rr = i % 2 ? r * 0.3 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}
