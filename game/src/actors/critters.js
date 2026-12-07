// The quay's other residents: Captain Grabbit the key-thieving gull, and Biscuit the shed cat.
import { ellipse, linear } from '../paint/brush.js';

/**
 * Captain Grabbit on his bollard, feet at (x, y). `phase`: 'perched' (key in beak), 'eating'
 * (herring in beak, key dropped), or flying off with `flight` 0..1.
 */
export function drawGull(ctx, x, y, scale, time, { hasKey = true, eating = false, flight = 0 } = {}) {
  ctx.save();
  ctx.translate(x + flight * 520, y - flight * 260 - Math.sin(flight * 3) * 30);
  ctx.scale(scale, scale);
  const bob = Math.sin(time * 3) * 2;
  const flap = flight > 0 ? Math.sin(time * 22) * 0.9 : 0;

  // Legs.
  if (flight === 0) {
    ctx.strokeStyle = '#e39a4a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-2, -18);
    ctx.moveTo(6, 0);
    ctx.lineTo(4, -18);
    ctx.stroke();
  }
  ctx.translate(0, bob);
  // Body.
  ellipse(ctx, 0, -32, 26, 17, linear(ctx, 0, -50, 0, -14, [[0, '#ffffff'], [1, '#c9cdd6']]), -0.15);
  // Wing: folded, or beating in flight.
  ctx.save();
  ctx.translate(-4, -38);
  ctx.rotate(-0.25 + flap);
  ellipse(ctx, -12, 0, 26, 10, linear(ctx, -36, 0, 12, 0, [[0, '#2b2f3a'], [0.35, '#7b8494'], [1, '#aab1bf']]));
  ctx.restore();
  // Tail.
  ctx.fillStyle = '#2b2f3a';
  ctx.beginPath();
  ctx.moveTo(-24, -34);
  ctx.lineTo(-40, -28);
  ctx.lineTo(-24, -26);
  ctx.fill();
  // Head with a mean little eye.
  ellipse(ctx, 22, -52, 12, 11, '#ffffff');
  ellipse(ctx, 26, -55, 2.4, 2.4, '#e7b93e');
  ellipse(ctx, 26.5, -55, 1.1, 1.1, '#111');
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(22, -60);
  ctx.lineTo(30, -58);
  ctx.stroke();
  // Beak with its red spot.
  ctx.fillStyle = '#f1c232';
  ctx.beginPath();
  ctx.moveTo(32, -54);
  ctx.lineTo(48, -50);
  ctx.lineTo(32, -47);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 42, -49, 2, 1.6, '#d1362b');
  // Whatever he is holding.
  if (hasKey) {
    ctx.save();
    ctx.translate(48, -46);
    ctx.rotate(0.9);
    ctx.strokeStyle = '#e0b04a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e0b04a';
    ctx.fillRect(4, -1.5, 16, 3);
    ctx.fillRect(16, 1, 3, 5);
    ctx.restore();
  } else if (eating) {
    ctx.save();
    ctx.translate(46, -48);
    ctx.rotate(0.5);
    ellipse(ctx, 8, 0, 14, 5, '#d08a33');
    ctx.restore();
  }
  ctx.restore();
}

/** Biscuit, a round orange cat, asleep on the oil barrel or awake eating on the floor. */
export function drawCat(ctx, x, y, scale, time, { asleep = true } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const breathe = Math.sin(time * 1.6) * 1.5;
  if (asleep) {
    ellipse(ctx, 0, -18, 38 + breathe, 20 + breathe * 0.5, linear(ctx, 0, -40, 0, 0, [[0, '#f2a64b'], [1, '#b2621e']]));
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = 'rgba(120,55,15,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-6 + i * 9, -18, 14, -2.4, -1.7);
      ctx.stroke();
    }
    ellipse(ctx, 28, -16, 15, 13, '#e99a42');
    ctx.fillStyle = '#e99a42';
    ctx.beginPath();
    ctx.moveTo(22, -26);
    ctx.lineTo(26, -40);
    ctx.lineTo(32, -27);
    ctx.moveTo(32, -26);
    ctx.lineTo(39, -37);
    ctx.lineTo(41, -22);
    ctx.fill();
    ctx.strokeStyle = '#4a2a10';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(27, -16, 3, 0.2, Math.PI - 0.2);
    ctx.arc(35, -16, 3, 0.2, Math.PI - 0.2);
    ctx.stroke();
    // Tail wrapped round, its tip flicking in a dream.
    ctx.strokeStyle = '#d07a2c';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-34, -10);
    ctx.quadraticCurveTo(-10, 6, 18 + Math.sin(time * 2) * 4, -2);
    ctx.stroke();
    // Zzz.
    ctx.fillStyle = 'rgba(255,240,210,0.8)';
    ctx.font = 'italic 16px Georgia, serif';
    const z = (time * 0.6) % 1;
    ctx.fillText('z', 44 + z * 14, -36 - z * 26);
  } else {
    ellipse(ctx, 0, -20, 30, 18, linear(ctx, 0, -40, 0, 0, [[0, '#f2a64b'], [1, '#b2621e']]));
    ellipse(ctx, 30, -14 + Math.sin(time * 8) * 2, 14, 12, '#e99a42');
    ctx.fillStyle = '#e99a42';
    ctx.beginPath();
    ctx.moveTo(24, -22);
    ctx.lineTo(28, -36);
    ctx.lineTo(34, -23);
    ctx.fill();
    ellipse(ctx, 50, -2, 14, 5, '#d08a33');
    ctx.strokeStyle = '#d07a2c';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, -24);
    ctx.quadraticCurveTo(-50, -50, -40 + Math.sin(time * 3) * 6, -64);
    ctx.stroke();
  }
  ctx.restore();
}
