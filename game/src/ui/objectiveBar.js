// The goal bar across the top of the scene: what Pell is trying to do tonight, what the great lamp
// still needs, how many puzzles and places are done, and how much Ottilie now remembers.
import { linear, roundRect } from '../paint/brush.js';
import { lampNeeds } from '../story/memory.js';

export const BAR_H = 40;
const BAR_W = 770;
const CHIPS_X = 420;

export function drawObjectiveBar(ctx, state) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, BAR_H, [[0, 'rgba(18,12,26,0.92)'], [1, 'rgba(18,12,26,0.78)']]);
  ctx.fillRect(0, 0, BAR_W, BAR_H);
  ctx.fillStyle = linear(ctx, 0, 0, BAR_W, 0, [[0, 'rgba(232,190,110,0.9)'], [1, 'rgba(232,190,110,0)']]);
  ctx.fillRect(0, BAR_H - 2, BAR_W, 2);

  ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f3c96b';
  ctx.fillText('GOAL', 14, BAR_H / 2);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#fbf0da';
  ctx.fillText(state.flags.lampLit ? 'The beacon burns! The ferry is safe.' : 'Light the beacon before the ferry comes in', 62, BAR_H / 2);

  // What the lamp needs, ticked off as Pell finds it.
  let x = CHIPS_X;
  for (const need of lampNeeds(state)) {
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(need.name).width + 34;
    roundRect(ctx, x, 8, w, 24, 12);
    ctx.fillStyle = need.done ? 'rgba(120,200,120,0.28)' : 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = need.done ? '#9be29b' : 'rgba(240,220,180,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = need.done ? '#c8f5c8' : 'rgba(250,235,205,0.75)';
    ctx.fillText(`${need.done ? '✓' : '○'} ${need.name}`, x + 10, BAR_H / 2 + 1);
    x += w + 6;
  }

  ctx.textBaseline = 'alphabetic';
}
