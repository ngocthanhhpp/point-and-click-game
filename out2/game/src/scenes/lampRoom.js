// The lamp room at the top of the lighthouse: the great glass lens in the middle, the sea through
// the storm panes behind it, Amos Brack's logbook on his desk, and his dry oil can on the floor.
import { brushPass, ellipse, fillShape, glow, linear, planks, radial, roundRect } from '../paint/brush.js';
import { between } from '../paint/random.js';
import { ITEMS } from '../world/items.js';
import { STAGE_H, VIEW_W } from '../world/config.js';

const LENS = { x: 640, y: 236, rx: 132, ry: 168 };

export const lampRoom = {
  id: 'lampRoom',
  title: 'The Lamp Room',
  seed: 2211,
  walkBox: { x0: 110, x1: 1170, y0: 486, y1: 600 },
  depthScale: (y) => 0.86 + ((y - 486) / 114) * 0.2,
  keyLight: '150,190,255',
  entries: {
    fromQuay: { x: 1110, y: 560, facing: -1 },
  },

  hotspots(state) {
    const spots = [
      { id: 'lamp', name: 'great lamp', kind: 'use', rect: [500, 60, 280, 360], walkTo: [640, 500] },
      { id: 'logbook', name: "keeper's logbook", kind: 'use', rect: [118, 370, 200, 80], walkTo: [250, 500], face: -1 },
      { id: 'window', name: 'storm window', kind: 'look', rect: [850, 70, 230, 250] },
      { id: 'stairs', name: 'stairs down', kind: 'exit', rect: [1070, 500, 190, 108], walkTo: [1130, 570] },
    ];
    if (!state.flags.tookCan) spots.push({ id: 'oilCan', name: 'oil can', kind: 'use', rect: [905, 440, 90, 80], walkTo: [900, 540] });
    return spots;
  },

  paintBackdrop(ctx, rng) {
    // Curved whitewashed wall in cool dusk light.
    ctx.fillStyle = linear(ctx, 0, 0, 0, STAGE_H, [[0, '#2b3350'], [0.6, '#4b5370'], [1, '#2a2638']]);
    ctx.fillRect(0, 0, VIEW_W, STAGE_H);
    // The storm panes: dusk sea and fog seen through brass mullions.
    const top = 50, bottom = 370;
    ctx.fillStyle = linear(ctx, 0, top, 0, bottom, [[0, '#33305e'], [0.5, '#b2667a'], [0.62, '#f0a36e'], [0.64, '#59607e'], [1, '#22344c']]);
    ctx.fillRect(150, top, 980, bottom - top);
    for (let i = 0; i < 40; i++) {
      ellipse(ctx, between(rng, 160, 1120), between(rng, 230, 300), between(rng, 60, 160), between(rng, 6, 14), 'rgba(230,200,215,0.18)');
    }
    // A distant ferry lamp in the fog.
    glow(ctx, 960, 262, 26, '255,210,140', 0.9);
    ellipse(ctx, 960, 262, 3, 3, '#fff6d8');
    ctx.strokeStyle = '#8a6a33';
    ctx.lineWidth = 10;
    for (let x = 150; x <= 1130; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + (x - 640) * 0.04, bottom);
      ctx.stroke();
    }
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(150, 210);
    ctx.lineTo(1130, 210);
    ctx.stroke();
    ctx.fillStyle = '#3c3449';
    ctx.fillRect(130, top - 16, 1020, 20);
    ctx.fillRect(110, bottom, 1060, 70);
    ctx.fillStyle = 'rgba(255,190,140,0.18)';
    ctx.fillRect(110, bottom, 1060, 8);
    // Floorboards radiating from the pedestal.
    planks(ctx, rng, 0, 440, VIEW_W, STAGE_H - 440, { count: 8, base: '#4a3428' });
    for (let i = 0; i < 16; i++) {
      ctx.strokeStyle = 'rgba(20,10,10,0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(640, 440);
      ctx.lineTo(640 + (i - 7.5) * 140, STAGE_H);
      ctx.stroke();
    }
    // Pedestal.
    ctx.fillStyle = linear(ctx, 560, 0, 720, 0, [[0, '#3a2a20'], [0.5, '#8c6a42'], [1, '#2e2018']]);
    roundRect(ctx, 566, 392, 148, 88, 10);
    ctx.fill();
    ellipse(ctx, 640, 392, 80, 14, '#a07f4e');
    paintLens(ctx);

    // Amos's desk, the logbook open on it, a cold pipe and a mug.
    ctx.fillStyle = linear(ctx, 0, 410, 0, 520, [[0, '#6b4b2f'], [1, '#2c1d12']]);
    ctx.fillRect(110, 420, 230, 20);
    ctx.fillRect(124, 440, 16, 80);
    ctx.fillRect(310, 440, 16, 80);
    ctx.fillStyle = '#efe2c2';
    ctx.beginPath();
    ctx.moveTo(150, 418);
    ctx.lineTo(214, 404);
    ctx.lineTo(214, 418);
    ctx.lineTo(278, 404);
    ctx.lineTo(286, 418);
    ctx.lineTo(214, 430);
    ctx.lineTo(142, 430);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,50,40,0.6)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(160, 418 + i * 3);
      ctx.lineTo(205, 410 + i * 3);
      ctx.moveTo(224, 418 + i * 3);
      ctx.lineTo(270, 410 + i * 3);
      ctx.stroke();
    }
    ctx.fillStyle = '#5c6f7a';
    ctx.fillRect(300, 396, 22, 24);

    // The hatch and stair rail going down.
    ctx.fillStyle = '#120c10';
    ctx.beginPath();
    ctx.ellipse(1160, 566, 104, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a07f4e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1070, 560);
    ctx.lineTo(1080, 470);
    ctx.lineTo(1250, 470);
    ctx.stroke();

    brushPass(ctx, rng, { x: 0, y: 0, w: VIEW_W, h: STAGE_H }, { count: 15000, size: 6, jitter: 11, alpha: 0.45 });
  },

  props(state, time) {
    const props = [];
    if (!state.flags.tookCan) props.push({ y: 512, draw: (ctx) => ITEMS.oilCan.icon(ctx, 950, 492, 1.5) });
    return props;
  },

  drawAtmosphere(ctx, state, time) {
    const lit = state.flags.lampLit;
    const wick = state.flags.wickFitted;
    const oil = state.flags.lampOiled;
    // Pieces Pell has fitted show in the lamp's heart.
    if (wick) {
      ctx.fillStyle = '#3a2a1d';
      ctx.fillRect(634, 250, 12, 30);
    }
    if (oil) ellipse(ctx, 640, 290, 26, 6, 'rgba(230,180,60,0.9)');
    if (lit) {
      const flicker = 1 + Math.sin(time * 17) * 0.05 + Math.sin(time * 7) * 0.04;
      glow(ctx, 640, 244, 420 * flicker, '255,220,150', 0.9);
      glow(ctx, 640, 244, 90, '255,255,230', 1);
    } else {
      // A faint cold sheen sliding across the dead glass.
      const p = (time * 0.12) % 1;
      ctx.fillStyle = 'rgba(200,230,255,0.08)';
      ctx.fillRect(LENS.x - LENS.rx + p * LENS.rx * 2, LENS.y - LENS.ry, 16, LENS.ry * 2);
    }
    // Fog drifting past the panes.
    for (let i = 0; i < 5; i++) {
      const x = ((time * 14 + i * 260) % 1300) - 60;
      ctx.fillStyle = radial(ctx, x, 280, 120, [[0, 'rgba(220,210,230,0.12)'], [1, 'rgba(220,210,230,0)']]);
      ctx.fillRect(x - 120, 160, 240, 240);
    }
  },
};

function paintLens(ctx) {
  const { x, y, rx, ry } = LENS;
  // Brass cage.
  ctx.fillStyle = '#6a4e25';
  ctx.fillRect(x - rx - 10, y - ry - 18, (rx + 10) * 2, 16);
  ctx.fillRect(x - rx - 10, y + ry - 6, (rx + 10) * 2, 16);
  // The beehive of prisms: stacked glass rings, each catching the sunset.
  const rings = 11;
  for (let i = 0; i < rings; i++) {
    const t0 = i / rings, t1 = (i + 1) / rings;
    const y0 = y - ry + t0 * ry * 2, y1 = y - ry + t1 * ry * 2;
    const w = rx * Math.sqrt(1 - Math.pow((t0 + t1) - 1, 2)) * 0.25 + rx * 0.78;
    ctx.fillStyle = linear(ctx, x - w, 0, x + w, 0, [[0, 'rgba(90,120,150,0.85)'], [0.25, 'rgba(210,235,245,0.9)'], [0.5, 'rgba(120,160,190,0.7)'], [0.78, 'rgba(255,200,150,0.85)'], [1, 'rgba(70,90,120,0.85)']]);
    ctx.beginPath();
    ctx.moveTo(x - w, y0 + 2);
    ctx.quadraticCurveTo(x, y0 + 14, x + w, y0 + 2);
    ctx.lineTo(x + w, y1 - 2);
    ctx.quadraticCurveTo(x, y1 + 12, x - w, y1 - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,245,220,0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // The central bullseye.
  ellipse(ctx, x, y, 54, 54, radial(ctx, x - 12, y - 14, 60, [[0, 'rgba(255,255,255,0.95)'], [0.4, 'rgba(180,215,235,0.8)'], [1, 'rgba(60,90,120,0.8)']]));
  for (let r = 14; r < 54; r += 10) {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Brass uprights.
  ctx.fillStyle = '#8a6a33';
  for (const dx of [-rx - 6, -rx * 0.35, rx * 0.35, rx + 2]) ctx.fillRect(x + dx, y - ry - 6, 6, ry * 2 + 6);
}
