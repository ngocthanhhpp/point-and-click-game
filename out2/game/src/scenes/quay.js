// Saltmoss Quay at dusk: the net shed on the left, Ottilie on her barrel, the herring crate, Captain
// Grabbit on his bollard, the harbour bell, and the dark lighthouse that is the whole point of the night.
import { brushPass, ellipse, fillShape, glow, linear, planks, radial } from '../paint/brush.js';
import { between } from '../paint/random.js';
import { drawOttilie, drawPipeSmoke } from '../actors/ottilie.js';
import { drawGull } from '../actors/critters.js';
import { STAGE_H, VIEW_W } from '../world/config.js';

const HORIZON = 318;
const TOWER = { x: 1080, base: 470, top: 66, baseHalf: 78, topHalf: 50 };

export const quay = {
  id: 'quay',
  title: 'Saltmoss Quay',
  seed: 1907,
  walkBox: { x0: 70, x1: 1230, y0: 482, y1: 600 },
  depthScale: (y) => 0.74 + ((y - 482) / 118) * 0.26,
  keyLight: '255,170,110',
  entries: {
    start: { x: 620, y: 560, facing: 1 },
    fromShed: { x: 230, y: 505, facing: 1 },
    fromLighthouse: { x: 1060, y: 500, facing: -1 },
  },

  hotspots(state) {
    const spots = [
      { id: 'shedDoor', name: 'net shed door', kind: 'exit', rect: [168, 340, 86, 132], walkTo: [214, 492] },
      { id: 'ottilie', name: 'Ottilie Brack', kind: 'talk', rect: [322, 300, 170, 230], walkTo: [520, 548], face: -1 },
      { id: 'crate', name: 'herring crate', kind: 'use', rect: [520, 418, 120, 66], walkTo: [600, 520] },
      { id: 'bell', name: 'harbour bell', kind: 'use', rect: [862, 296, 70, 96], walkTo: [880, 512] },
      { id: 'lighthouseDoor', name: 'lighthouse door', kind: state.flags.doorUnlocked ? 'exit' : 'use', rect: [1046, 372, 70, 104], walkTo: [1080, 494] },
      { id: 'beacon', name: 'beacon lantern', kind: 'look', rect: [1024, 0, 112, 80] },
      { id: 'boat', name: "Ottilie's rowboat", kind: 'look', rect: [585, 372, 210, 44] },
    ];
    if (!state.flags.gullFed) spots.push({ id: 'gull', name: 'Captain Grabbit', kind: 'talk', rect: [734, 340, 92, 92], walkTo: [740, 520] });
    return spots;
  },

  paintBackdrop(ctx, rng) {
    // Sky: indigo overhead melting into coral at the horizon.
    ctx.fillStyle = linear(ctx, 0, 0, 0, HORIZON, [[0, '#26244f'], [0.38, '#5d3f74'], [0.7, '#c66a6e'], [1, '#f6b16b']]);
    ctx.fillRect(0, 0, VIEW_W, HORIZON + 2);
    glow(ctx, 780, HORIZON - 6, 260, '255,190,120', 0.75);
    ellipse(ctx, 780, HORIZON - 8, 40, 40, radial(ctx, 780, HORIZON - 8, 40, [[0, '#fff4c8'], [1, '#ffb066']]));
    // Long lit clouds.
    for (let i = 0; i < 14; i++) {
      const cx = between(rng, -100, 1300);
      const cy = between(rng, 40, 250);
      const lit = cy / 250;
      ellipse(ctx, cx, cy, between(rng, 90, 220), between(rng, 8, 20), `rgba(${Math.floor(120 + lit * 120)},${Math.floor(80 + lit * 70)},${Math.floor(120 - lit * 20)},0.55)`);
      ellipse(ctx, cx + 10, cy + 6, between(rng, 60, 160), 5, `rgba(255,${Math.floor(170 + lit * 50)},140,${0.25 + lit * 0.3})`);
    }
    // Far shore: purple hills with the village's first lit windows.
    fillShape(ctx, rng, [[0, HORIZON + 4], [0, 268], [120, 252], [260, 274], [380, 260], [520, 290], [600, HORIZON + 4]], '#4b3460', 4);
    for (let i = 0; i < 9; i++) glow(ctx, between(rng, 40, 520), between(rng, 278, 300), 9, '255,200,120', 0.9);
    // Sea.
    ctx.fillStyle = linear(ctx, 0, HORIZON, 0, 450, [[0, '#d98a72'], [0.25, '#6d5b7e'], [1, '#203b55']]);
    ctx.fillRect(0, HORIZON, VIEW_W, 140);
    for (let i = 0; i < 260; i++) {
      const y = between(rng, HORIZON + 4, 440);
      const near = (y - HORIZON) / 120;
      const x = 780 + between(rng, -1, 1) * (40 + near * 260);
      ctx.fillStyle = `rgba(255,${Math.floor(between(rng, 170, 230))},140,${0.55 - near * 0.3})`;
      ctx.fillRect(x, y, between(rng, 10, 40) * (0.4 + near), 2);
    }
    // The moored boat, the Mildred Ann's little sister.
    fillShape(ctx, rng, [[590, 396], [790, 396], [770, 420], [612, 420]], '#2e2230', 2);
    ctx.fillStyle = '#b3473a';
    ctx.fillRect(600, 398, 180, 5);
    ctx.strokeStyle = '#2e2230';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(690, 396);
    ctx.lineTo(690, 300);
    ctx.stroke();

    paintLighthouse(ctx, rng);
    paintShed(ctx, rng);

    // Quay planks running across the foreground.
    planks(ctx, rng, 0, 438, VIEW_W, STAGE_H - 438, { count: 9, base: '#5d3f2c' });
    ctx.fillStyle = linear(ctx, 0, 438, 0, STAGE_H, [[0, 'rgba(255,170,110,0.28)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(20,8,20,0.45)']]);
    ctx.fillRect(0, 438, VIEW_W, STAGE_H - 438);
    ctx.fillStyle = '#3a2619';
    ctx.fillRect(0, 436, VIEW_W, 8);
    for (let x = 30; x < VIEW_W; x += 150) {
      ctx.fillStyle = '#2f1f15';
      ctx.fillRect(x, 420, 16, 26);
      ellipse(ctx, x + 8, 420, 9, 4, '#4d3524');
    }

    // Herring crate, heaped with golden fish.
    ctx.fillStyle = linear(ctx, 0, 440, 0, 486, [[0, '#8b5f37'], [1, '#4b301b']]);
    ctx.fillRect(522, 440, 116, 46);
    ctx.strokeStyle = '#2e1c10';
    ctx.lineWidth = 3;
    ctx.strokeRect(522, 440, 116, 46);
    ctx.beginPath();
    ctx.moveTo(522, 463);
    ctx.lineTo(638, 463);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      ellipse(ctx, between(rng, 532, 628), between(rng, 428, 442), 15, 5, linear(ctx, 0, 424, 0, 446, [[0, '#f8cd6a'], [1, '#a5621f']]), between(rng, -0.5, 0.5));
    }
    ctx.fillStyle = '#f1e6c8';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('FERRY STORES', 534, 480);

    // Captain Grabbit's bollard.
    ctx.fillStyle = linear(ctx, 752, 0, 800, 0, [[0, '#1f1d24'], [0.5, '#4e4a57'], [1, '#1b1a20']]);
    ctx.fillRect(754, 430, 44, 52);
    ellipse(ctx, 776, 430, 26, 9, '#57525f');
    ctx.strokeStyle = '#a58660';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(760, 456);
    ctx.quadraticCurveTo(700, 470, 660, 414);
    ctx.stroke();

    // The bell post and its crossbeam.
    ctx.fillStyle = '#3b2819';
    ctx.fillRect(916, 296, 12, 190);
    ctx.fillRect(866, 294, 66, 10);

    // Painted texture over everything, then warm light raking from the sunset.
    brushPass(ctx, rng, { x: 0, y: 0, w: VIEW_W, h: STAGE_H }, { count: 16000, size: 6, jitter: 12, alpha: 0.5 });
    glow(ctx, 780, 330, 420, '255,150,90', 0.18);
  },

  /** Living things and moving light, drawn behind (layer 'back') or among the actors by their feet. */
  props(state, time) {
    const props = [];
    props.push({ y: 522, draw: (ctx) => {
      drawOttilie(ctx, 400, 522, 0.98, { time, talking: state.dialogue?.who === 'ottilie', mood: state.flags.herringStolen ? 'cross' : 'calm' });
      drawPipeSmoke(ctx, 400, 522, 0.98, time);
    } });
    const gullFlight = state.flags.gullFed ? Math.min(1, (time - (state.flags.gullFedAt ?? time)) / 2.4) : 0;
    if (gullFlight < 1) {
      props.push({ y: 431, draw: (ctx) => drawGull(ctx, 776, 428, 1, time, { hasKey: !state.flags.gullFed, eating: state.flags.gullFed, flight: Math.max(0, gullFlight - 0.25) / 0.75 }) });
    }
    props.push({ y: 300, draw: (ctx) => drawBell(ctx, 898, 304, time, state.flags.bellRungAt) });
    return props;
  },

  /** Sea sparkle, the beacon (dark or blazing) and the ferry's lights once the lamp is lit. */
  drawAtmosphere(ctx, state, time) {
    for (let i = 0; i < 18; i++) {
      const p = (time * 0.15 + i * 0.137) % 1;
      const x = 780 + Math.sin(i * 12.9) * (60 + p * 220);
      const y = HORIZON + 10 + p * 110;
      ctx.fillStyle = `rgba(255,236,190,${0.6 * Math.sin(p * Math.PI)})`;
      ctx.fillRect(x, y, 14 + p * 20, 2);
    }
    if (state.flags.lampLit) {
      // Night falls once the lamp is lit: the sky deepens and the beacon takes over.
      ctx.fillStyle = 'rgba(16,14,48,0.42)';
      ctx.fillRect(0, 0, VIEW_W, STAGE_H);
      if (state.flags.ferryAt !== undefined) drawFerry(ctx, Math.min(1, (time - state.flags.ferryAt) / 10), time);
      drawBeam(ctx, time);
    }
  },
};

/** The Mildred Ann steaming in from the left, lamps lit, following the beam home. */
function drawFerry(ctx, progress, time) {
  const x = 60 + progress * 470;
  const y = 352 + Math.sin(time * 1.4) * 2;
  ctx.fillStyle = '#1c1626';
  ctx.beginPath();
  ctx.moveTo(x - 90, y - 18);
  ctx.lineTo(x + 100, y - 18);
  ctx.lineTo(x + 80, y + 6);
  ctx.lineTo(x - 76, y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 50, y - 44, 90, 26);
  ctx.fillRect(x - 10, y - 74, 16, 32);
  ctx.fillStyle = '#b33a35';
  ctx.fillRect(x - 10, y - 74, 16, 8);
  for (let i = 0; i < 5; i++) glow(ctx, x - 40 + i * 18, y - 32, 10, '255,210,130', 0.9);
  glow(ctx, x + 96, y - 22, 16, '120,255,160', 0.9);
  for (let i = 0; i < 3; i++) {
    const p = (time * 0.4 + i / 3) % 1;
    ellipse(ctx, x - 2 - p * 40, y - 80 - p * 50, 10 + p * 16, 7 + p * 10, `rgba(200,195,215,${0.4 * (1 - p)})`);
  }
  ctx.fillStyle = 'rgba(255,220,160,0.35)';
  ctx.fillRect(x - 70, y + 8, 150, 2);
}

function paintLighthouse(ctx, rng) {
  const { x, base, top, baseHalf, topHalf } = TOWER;
  // Rocks it stands on.
  fillShape(ctx, rng, [[930, 446], [960, 380], [1020, 360], [1160, 352], [1250, 380], [1280, 420], [1280, 446]], '#2c2433', 6);
  fillShape(ctx, rng, [[980, 430], [1010, 390], [1060, 382], [1100, 400], [1080, 440]], '#3d3346', 5);
  // Tower bands, red and cream, tapering upward.
  const bands = 7;
  for (let i = 0; i < bands; i++) {
    const y0 = base - ((base - top) * i) / bands;
    const y1 = base - ((base - top) * (i + 1)) / bands;
    const h0 = baseHalf + ((topHalf - baseHalf) * i) / bands;
    const h1 = baseHalf + ((topHalf - baseHalf) * (i + 1)) / bands;
    ctx.beginPath();
    ctx.moveTo(x - h0, y0);
    ctx.lineTo(x - h1, y1);
    ctx.lineTo(x + h1, y1);
    ctx.lineTo(x + h0, y0);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#e9dcc4' : '#b33a35';
    ctx.fill();
  }
  // Shade on the sea side, sunset glow on the near side.
  ctx.fillStyle = linear(ctx, x - baseHalf, 0, x + baseHalf, 0, [[0, 'rgba(255,160,100,0.35)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(30,10,40,0.5)']]);
  ctx.beginPath();
  ctx.moveTo(x - baseHalf, base);
  ctx.lineTo(x - topHalf, top);
  ctx.lineTo(x + topHalf, top);
  ctx.lineTo(x + baseHalf, base);
  ctx.fill();
  // Gallery and the cold, dark lantern room.
  ctx.fillStyle = '#2a2230';
  ctx.fillRect(x - 66, top - 6, 132, 10);
  ctx.fillStyle = linear(ctx, 0, 10, 0, top, [[0, '#3a4556'], [1, '#1c2230']]);
  ctx.fillRect(x - 40, 14, 80, top - 20);
  ctx.strokeStyle = '#151820';
  ctx.lineWidth = 3;
  for (let i = -40; i <= 40; i += 20) {
    ctx.beginPath();
    ctx.moveTo(x + i, 14);
    ctx.lineTo(x + i, top - 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#2a2230';
  ctx.beginPath();
  ctx.moveTo(x - 48, 16);
  ctx.lineTo(x, -14);
  ctx.lineTo(x + 48, 16);
  ctx.fill();
  // Arched door at the foot, with stone steps down to the quay.
  ctx.fillStyle = '#2b1a12';
  ctx.beginPath();
  ctx.moveTo(1050, 472);
  ctx.lineTo(1050, 398);
  ctx.arc(1081, 398, 31, Math.PI, 0);
  ctx.lineTo(1112, 472);
  ctx.closePath();
  ctx.fill();
  planks(ctx, rng, 1056, 380, 50, 92, { count: 4, vertical: true, base: '#5a3a22' });
  ellipse(ctx, 1098, 430, 4, 4, '#e2b450');
  ctx.fillStyle = '#6d6470';
  ctx.fillRect(1036, 470, 92, 8);
  ctx.fillRect(1028, 478, 108, 8);
}

function paintShed(ctx, rng) {
  // Clapboard walls in weathered blue.
  ctx.fillStyle = '#3f5a6e';
  ctx.fillRect(20, 230, 290, 214);
  for (let y = 236; y < 444; y += 18) {
    ctx.fillStyle = `rgba(${Math.floor(between(rng, 40, 90))},${Math.floor(between(rng, 80, 120))},${Math.floor(between(rng, 110, 140))},0.6)`;
    ctx.fillRect(20, y, 290, 14);
    ctx.fillStyle = 'rgba(20,20,40,0.35)';
    ctx.fillRect(20, y + 14, 290, 3);
  }
  ctx.fillStyle = 'rgba(255,160,110,0.25)';
  ctx.fillRect(250, 230, 60, 214);
  // Roof of tarred shingles.
  fillShape(ctx, rng, [[0, 240], [165, 150], [330, 240]], '#2a1f2b', 3);
  ctx.strokeStyle = 'rgba(255,170,120,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(165, 150);
  ctx.lineTo(330, 240);
  ctx.stroke();
  // Warm window.
  ctx.fillStyle = '#ffcf7a';
  ctx.fillRect(52, 280, 70, 56);
  glow(ctx, 87, 308, 90, '255,190,110', 0.55);
  ctx.strokeStyle = '#2a1f2b';
  ctx.lineWidth = 5;
  ctx.strokeRect(52, 280, 70, 56);
  ctx.beginPath();
  ctx.moveTo(87, 280);
  ctx.lineTo(87, 336);
  ctx.moveTo(52, 308);
  ctx.lineTo(122, 308);
  ctx.stroke();
  // Door.
  ctx.fillStyle = '#28323d';
  ctx.fillRect(172, 344, 78, 128);
  planks(ctx, rng, 178, 350, 66, 122, { count: 4, vertical: true, base: '#5c4636' });
  ellipse(ctx, 234, 410, 4, 4, '#d8b25a');
  // Nets and cork floats hung to dry.
  ctx.strokeStyle = 'rgba(220,205,170,0.55)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(262 + i * 5, 250);
    ctx.quadraticCurveTo(285, 330, 270 + i * 4, 420);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) ellipse(ctx, 140 + i * 22, 256, 9, 11, i % 2 ? '#d9583e' : '#f0e2c0');
}

function drawBell(ctx, x, y, time, rungAt) {
  const since = rungAt === undefined ? 99 : time - rungAt;
  const swing = since < 2.5 ? Math.sin(since * 12) * 0.5 * (1 - since / 2.5) : Math.sin(time * 0.8) * 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(swing);
  ctx.fillStyle = linear(ctx, -24, 0, 24, 0, [[0, '#6b4a17'], [0.4, '#f2c766'], [1, '#5a3c12']]);
  ctx.beginPath();
  ctx.moveTo(-10, 6);
  ctx.quadraticCurveTo(-14, 30, -26, 52);
  ctx.lineTo(26, 52);
  ctx.quadraticCurveTo(14, 30, 10, 6);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 0, 54, 6, 6, '#3d2a10');
  ctx.strokeStyle = '#a58660';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(4, 96);
  ctx.stroke();
  ctx.restore();
}

function drawBeam(ctx, time) {
  const sweep = Math.sin(time * 0.9);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(TOWER.x, 40);
  ctx.rotate(Math.PI + sweep * 0.5);
  const len = 1500;
  ctx.fillStyle = linear(ctx, 0, 0, len, 0, [[0, 'rgba(255,240,180,0.85)'], [0.3, 'rgba(255,220,150,0.35)'], [1, 'rgba(255,220,150,0)']]);
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(len, -150);
  ctx.lineTo(len, 150);
  ctx.lineTo(0, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  glow(ctx, TOWER.x, 40, 140, '255,235,170', 1);
  glow(ctx, TOWER.x, 40, 40, '255,255,230', 1);
}
