// Every object Pell can carry: its name, what Pell thinks of it, and its painted icon.
import { ellipse, linear, radial, roundRect } from '../paint/brush.js';

export const ITEMS = {
  herring: {
    name: 'smoked herring',
    look: 'A smoked herring, gold as a coin and twice as smelly. Gulls would sell their mothers for one.',
    icon: drawHerring,
  },
  brassKey: {
    name: 'brass key',
    look: "Amos Brack's key to the lighthouse. It still has a peck mark from Captain Grabbit's beak.",
    icon: drawKey,
  },
  oilCan: {
    name: 'empty oil can',
    look: 'The keeper\'s oil can, bone dry. It rattles with nothing at all.',
    icon: (ctx, x, y, s) => drawOilCan(ctx, x, y, s, false),
  },
  oilCanFull: {
    name: 'can of lamp oil',
    look: 'Full to the brim with thick fish oil. It sloshes in a promising way.',
    icon: (ctx, x, y, s) => drawOilCan(ctx, x, y, s, true),
  },
  twine: {
    name: 'tarred twine',
    look: "A coil of Ottilie's tarred net twine. Amos swore it made a wick that burns true.",
    icon: drawTwine,
  },
  tinderbox: {
    name: 'tinderbox',
    look: "Amos's tinderbox: flint, steel, and a pinch of dry char cloth. Ottilie kept it safe for him.",
    icon: drawTinderbox,
  },
};

function drawHerring(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  ellipse(ctx, 0, 0, 26 * s, 9 * s, linear(ctx, 0, -9 * s, 0, 9 * s, [[0, '#f4c35a'], [0.5, '#c97d2a'], [1, '#7a3f17']]));
  ctx.beginPath();
  ctx.moveTo(22 * s, 0);
  ctx.lineTo(36 * s, -11 * s);
  ctx.lineTo(33 * s, 0);
  ctx.lineTo(36 * s, 11 * s);
  ctx.closePath();
  ctx.fillStyle = '#9a5520';
  ctx.fill();
  ellipse(ctx, -16 * s, -2 * s, 2.6 * s, 2.6 * s, '#1c1410');
  ctx.strokeStyle = 'rgba(255,240,190,0.7)';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(-10 * s, -4 * s);
  ctx.quadraticCurveTo(4 * s, -8 * s, 18 * s, -3 * s);
  ctx.stroke();
  ctx.restore();
}

function drawKey(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.6);
  const brass = linear(ctx, -20 * s, -10 * s, 20 * s, 10 * s, [[0, '#ffe7a0'], [0.5, '#d4a23c'], [1, '#7c5418']]);
  ctx.strokeStyle = brass;
  ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.arc(-18 * s, 0, 9 * s, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = brass;
  ctx.fillRect(-9 * s, -3 * s, 36 * s, 6 * s);
  ctx.fillRect(18 * s, 3 * s, 5 * s, 9 * s);
  ctx.fillRect(25 * s, 3 * s, 4 * s, 6 * s);
  ctx.restore();
}

function drawOilCan(ctx, x, y, s, full) {
  ctx.save();
  ctx.translate(x, y);
  const body = linear(ctx, -16 * s, 0, 16 * s, 0, [[0, '#3c5a5e'], [0.45, '#8fb3a8'], [1, '#243a3e']]);
  roundRect(ctx, -15 * s, -8 * s, 30 * s, 26 * s, 5 * s);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10 * s, -8 * s);
  ctx.lineTo(-4 * s, -18 * s);
  ctx.lineTo(4 * s, -18 * s);
  ctx.lineTo(10 * s, -8 * s);
  ctx.fillStyle = '#5f8580';
  ctx.fill();
  ctx.strokeStyle = '#2b3f42';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(8 * s, -12 * s);
  ctx.lineTo(30 * s, -26 * s);
  ctx.stroke();
  if (full) {
    ellipse(ctx, 31 * s, -24 * s, 3.5 * s, 4.5 * s, '#e6b23a');
    ctx.fillStyle = 'rgba(230,178,58,0.9)';
    ctx.fillRect(-12 * s, 6 * s, 24 * s, 3 * s);
  }
  ctx.restore();
}

function drawTwine(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = i % 2 ? '#3a2a1d' : '#5a412b';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.ellipse(0, 0, (22 - i * 3.5) * s, (14 - i * 2.2) * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#4a3422';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(18 * s, 6 * s);
  ctx.quadraticCurveTo(30 * s, 14 * s, 26 * s, 24 * s);
  ctx.stroke();
  ctx.restore();
}

function drawTinderbox(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  roundRect(ctx, -22 * s, -12 * s, 44 * s, 26 * s, 4 * s);
  ctx.fillStyle = linear(ctx, 0, -12 * s, 0, 14 * s, [[0, '#9c6a3c'], [1, '#4b2c16']]);
  ctx.fill();
  ctx.strokeStyle = '#d9b26a';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  ctx.fillStyle = radial(ctx, 0, 0, 9 * s, [[0, '#ffe0a0'], [1, '#c47a2a']]);
  ctx.beginPath();
  ctx.arc(0, 1 * s, 7 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d1c10';
  ctx.beginPath();
  ctx.moveTo(-3 * s, -3 * s);
  ctx.lineTo(4 * s, -1 * s);
  ctx.lineTo(-1 * s, 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
