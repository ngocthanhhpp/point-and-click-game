// Ottilie's net shed: lantern-lit boards, nets hung to dry, the fish-oil barrel, and Biscuit the
// cat asleep on its lid exactly where Pell needs to be.
import { brushPass, ellipse, fillShape, glow, linear, planks, radial } from '../paint/brush.js';
import { between } from '../paint/random.js';
import { drawCat } from '../actors/critters.js';
import { STAGE_H, VIEW_W } from '../world/config.js';

export const netShed = {
  id: 'netShed',
  title: "Ottilie's Net Shed",
  seed: 3313,
  walkBox: { x0: 140, x1: 1160, y0: 490, y1: 600 },
  depthScale: (y) => 0.9 + ((y - 490) / 110) * 0.16,
  keyLight: '255,200,120',
  entries: {
    fromQuay: { x: 200, y: 540, facing: 1 },
  },

  hotspots(state) {
    const spots = [
      { id: 'shedExit', name: 'door to the quay', kind: 'exit', rect: [50, 250, 130, 270], walkTo: [180, 530] },
      { id: 'barrel', name: 'fish-oil barrel', kind: 'use', rect: [960, 386, 160, 150], walkTo: [930, 560] },
      { id: 'nets', name: 'drying nets', kind: 'look', rect: [290, 70, 300, 230] },
      { id: 'shedWindow', name: 'little window', kind: 'look', rect: [860, 130, 170, 160] },
      { id: 'bench', name: "Ottilie's workbench", kind: 'look', rect: [380, 360, 250, 120], walkTo: [500, 520] },
    ];
    if (!state.flags.catFed) spots.push({ id: 'cat', name: 'Biscuit the cat', kind: 'talk', rect: [978, 318, 128, 70], walkTo: [930, 560] });
    else spots.push({ id: 'cat', name: 'Biscuit the cat', kind: 'talk', rect: [760, 520, 120, 70], walkTo: [700, 570] });
    return spots;
  },

  paintBackdrop(ctx, rng) {
    planks(ctx, rng, 0, 0, VIEW_W, 470, { count: 16, vertical: true, base: '#4c3324', line: 'rgba(20,10,5,0.5)' });
    planks(ctx, rng, 0, 470, VIEW_W, STAGE_H - 470, { count: 6, base: '#3a281c' });
    // Rafters.
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(0, 40, VIEW_W, 22);
    ctx.fillRect(0, 0, VIEW_W, 14);
    // Open door to the dusk quay.
    ctx.fillStyle = linear(ctx, 0, 256, 0, 520, [[0, '#4d3e72'], [0.55, '#d77d6c'], [0.62, '#f3ad6a'], [0.66, '#55627c'], [1, '#5d3f2c']]);
    ctx.fillRect(60, 256, 116, 264);
    glow(ctx, 118, 400, 160, '255,170,120', 0.35);
    ctx.strokeStyle = '#21150d';
    ctx.lineWidth = 10;
    ctx.strokeRect(56, 252, 124, 272);
    // Window.
    ctx.fillStyle = linear(ctx, 0, 140, 0, 290, [[0, '#3b3766'], [1, '#e09070']]);
    ctx.fillRect(870, 140, 150, 140);
    ctx.strokeStyle = '#21150d';
    ctx.lineWidth = 8;
    ctx.strokeRect(870, 140, 150, 140);
    ctx.beginPath();
    ctx.moveTo(945, 140);
    ctx.lineTo(945, 280);
    ctx.moveTo(870, 210);
    ctx.lineTo(1020, 210);
    ctx.stroke();
    // Nets draped from the rafter in swags.
    ctx.strokeStyle = 'rgba(225,208,168,0.6)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath();
      ctx.moveTo(290 + i * 12, 62);
      ctx.quadraticCurveTo(330 + i * 10, 200 + Math.sin(i) * 20, 300 + i * 12, 300);
      ctx.stroke();
    }
    for (let j = 0; j < 10; j++) {
      ctx.beginPath();
      ctx.moveTo(290, 80 + j * 22);
      ctx.quadraticCurveTo(440, 120 + j * 22, 580, 80 + j * 22);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) ellipse(ctx, 300 + i * 52, 70, 12, 14, i % 2 ? '#d9583e' : '#efe0bd');
    // Oars and a ship's wheel on the wall.
    ctx.strokeStyle = '#8c6239';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(640, 110);
    ctx.lineTo(700, 360);
    ctx.moveTo(700, 110);
    ctx.lineTo(650, 360);
    ctx.stroke();
    ctx.strokeStyle = '#6d4a2b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(770, 210, 46, 0, Math.PI * 2);
    ctx.stroke();
    for (let a = 0; a < 8; a++) {
      ctx.beginPath();
      ctx.moveTo(770, 210);
      ctx.lineTo(770 + Math.cos(a * Math.PI / 4) * 62, 210 + Math.sin(a * Math.PI / 4) * 62);
      ctx.stroke();
    }
    // Workbench with tools and floats.
    ctx.fillStyle = linear(ctx, 0, 380, 0, 480, [[0, '#7a5637'], [1, '#2f1e12']]);
    ctx.fillRect(380, 392, 250, 18);
    ctx.fillRect(392, 410, 14, 76);
    ctx.fillRect(604, 410, 14, 76);
    for (let i = 0; i < 5; i++) ellipse(ctx, 410 + i * 46, 380, 14, 12, i % 2 ? '#e0c57e' : '#b94a33');
    // The fish-oil barrel with its brass tap.
    ctx.fillStyle = linear(ctx, 970, 0, 1110, 0, [[0, '#3a2414'], [0.45, '#8a5d36'], [1, '#2a190d']]);
    ctx.beginPath();
    ctx.moveTo(975, 390);
    ctx.quadraticCurveTo(955, 460, 975, 530);
    ctx.lineTo(1105, 530);
    ctx.quadraticCurveTo(1125, 460, 1105, 390);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, 1040, 390, 66, 14, '#5c3d22');
    ctx.fillStyle = '#26262a';
    ctx.fillRect(962, 420, 156, 7);
    ctx.fillRect(962, 492, 156, 7);
    ctx.fillStyle = '#d8a94a';
    ctx.fillRect(1030, 470, 24, 10);
    ctx.fillRect(1046, 476, 6, 16);
    ctx.fillStyle = '#f1e6c8';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('LAMP OIL', 1003, 458);
    // Puddle of spilt oil, catching the lantern.
    ellipse(ctx, 1050, 546, 46, 8, 'rgba(210,160,60,0.35)');

    brushPass(ctx, rng, { x: 0, y: 0, w: VIEW_W, h: STAGE_H }, { count: 14000, size: 6, jitter: 12, alpha: 0.45 });
    glow(ctx, 640, 150, 520, '255,180,100', 0.22);
  },

  props(state, time) {
    const props = [];
    if (state.flags.catFed) props.push({ y: 560, draw: (ctx) => drawCat(ctx, 800, 566, 1, time, { asleep: false }) });
    else props.push({ y: 390, draw: (ctx) => drawCat(ctx, 1036, 390, 1.1, time, { asleep: true }) });
    return props;
  },

  drawAtmosphere(ctx, state, time) {
    // The hanging lantern, swaying a little.
    const sway = Math.sin(time * 1.1) * 0.06;
    ctx.save();
    ctx.translate(560, 62);
    ctx.rotate(sway);
    ctx.strokeStyle = '#21150d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 60);
    ctx.stroke();
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(-14, 60, 28, 36);
    ctx.fillStyle = radial(ctx, 0, 78, 14, [[0, '#fff3c0'], [1, '#ffb050']]);
    ctx.fillRect(-10, 64, 20, 28);
    ctx.restore();
    glow(ctx, 560 + Math.sin(time * 1.1) * 4, 140, 220, '255,190,110', 0.35 + Math.sin(time * 9) * 0.02);
    // Dust motes in the lantern light.
    for (let i = 0; i < 16; i++) {
      const p = (time * 0.05 + i * 0.173) % 1;
      ellipse(ctx, 460 + Math.sin(i * 7.1 + time * 0.3) * 160, 120 + p * 300, 1.6, 1.6, `rgba(255,230,180,${0.5 * Math.sin(p * Math.PI)})`);
    }
  },
};
