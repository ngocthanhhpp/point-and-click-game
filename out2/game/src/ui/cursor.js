// The painted cursor says what a click will do before you make it: a footstep ring to walk, a hand
// to use, a speech bubble to talk, an eye to look, an arrow at a doorway, or the item you hold.
import { ellipse } from '../paint/brush.js';
import { ITEMS } from '../world/items.js';

export function drawCursor(ctx, kind, x, y, time, itemId) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (itemId) {
    ITEMS[itemId].icon(ctx, 16, 14, 0.85);
    crosshair(ctx, kind === 'walk' ? 'rgba(255,255,255,0.7)' : '#ffd98a');
  } else if (kind === 'talk') {
    outlined(ctx, () => {
      ctx.beginPath();
      ctx.ellipse(14, -6, 20, 15, 0, 0, Math.PI * 2);
      ctx.moveTo(2, 4);
      ctx.lineTo(-4, 16);
      ctx.lineTo(10, 7);
    }, '#fff4d6');
    for (let i = 0; i < 3; i++) ellipse(ctx, 6 + i * 8, -6, 2.4, 2.4, '#5a3a20');
  } else if (kind === 'use') {
    outlined(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -20);
      ctx.quadraticCurveTo(4, -24, 8, -20);
      ctx.lineTo(8, -8);
      ctx.lineTo(10, -14);
      ctx.quadraticCurveTo(14, -17, 17, -13);
      ctx.lineTo(17, -6);
      ctx.quadraticCurveTo(21, -9, 24, -5);
      ctx.lineTo(24, 8);
      ctx.quadraticCurveTo(22, 18, 12, 20);
      ctx.lineTo(4, 20);
      ctx.quadraticCurveTo(-6, 12, -8, 2);
      ctx.quadraticCurveTo(-6, -2, 0, 2);
      ctx.closePath();
    }, '#f6d3b0');
  } else if (kind === 'look') {
    outlined(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.quadraticCurveTo(0, -18, 18, 0);
      ctx.quadraticCurveTo(0, 18, -18, 0);
      ctx.closePath();
    }, '#fdf7ea');
    ellipse(ctx, 0, 0, 7, 7, '#3a6f86');
    ellipse(ctx, 0, 0, 3, 3, '#111');
  } else if (kind === 'exit') {
    const nudge = Math.sin(time * 6) * 3;
    outlined(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(-14 + nudge, -8);
      ctx.lineTo(4 + nudge, -8);
      ctx.lineTo(4 + nudge, -18);
      ctx.lineTo(22 + nudge, 0);
      ctx.lineTo(4 + nudge, 18);
      ctx.lineTo(4 + nudge, 8);
      ctx.lineTo(-14 + nudge, 8);
      ctx.closePath();
    }, '#ffd98a');
  } else {
    // Walk: a little ring on the floor with an arrow tip.
    ctx.strokeStyle = 'rgba(20,10,10,0.7)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 6, 14, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#fff4d6';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    outlined(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -22);
      ctx.lineTo(14, -10);
      ctx.lineTo(6, -9);
      ctx.closePath();
    }, '#fff4d6');
  }
  ctx.restore();
}

function outlined(ctx, path, fill) {
  path();
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(25,12,8,0.85)';
  ctx.stroke();
  ctx.fillStyle = fill;
  ctx.fill();
}

function crosshair(ctx, colour) {
  ctx.strokeStyle = 'rgba(20,10,10,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2;
  ctx.stroke();
}
