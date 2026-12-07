// The title card over the painted quay, and the ending: the beacon lit, the ferry home, and the
// tally of what Pell did along the way.
import { glow, linear, roundRect } from '../paint/brush.js';
import { VIEW_H, VIEW_W } from '../world/config.js';

export function drawTitleScreen(ctx, time) {
  ctx.fillStyle = linear(ctx, 0, 0, 0, VIEW_H, [[0, 'rgba(14,10,30,0.55)'], [0.6, 'rgba(14,10,30,0.25)'], [1, 'rgba(14,10,30,0.85)']]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = '#f6d9a6';
  ctx.fillText('A tale of fog, fish and one stubborn flame', 640, 150);
  ctx.font = 'bold 64px Georgia, "Times New Roman", serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(30,14,30,0.8)';
  ctx.strokeText('The Lamplighter', 640, 230);
  ctx.strokeText('of Saltmoss Quay', 640, 300);
  ctx.fillStyle = '#ffe2a2';
  ctx.fillText('The Lamplighter', 640, 230);
  ctx.fillText('of Saltmoss Quay', 640, 300);
  glow(ctx, 640, 250, 300, '255,200,120', 0.12);

  const a = 0.6 + Math.sin(time * 3) * 0.4;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = `rgba(255,240,200,${a})`;
  ctx.fillText('Click anywhere to begin', 640, 400);

  roundRect(ctx, 330, 440, 620, 140, 14);
  ctx.fillStyle = 'rgba(20,14,30,0.75)';
  ctx.fill();
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#eadbc0';
  const lines = [
    'Left-click: walk, use, talk   •   Right-click: look',
    'Click an item in the strip, then click where to use it',
    'Tab: the lantern shows every hotspot   •   1-7: pick an item',
    'Space or click: next line   •   M: sound on or off',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 640, 474 + i * 30));
  ctx.textAlign = 'left';
}

export function drawEndingCard(ctx, state, time) {
  const t = time - state.endingTime;
  const fade = Math.min(1, t / 2);
  ctx.fillStyle = `rgba(10,8,24,${0.45 * fade})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (t < 0.8) return;
  ctx.globalAlpha = Math.min(1, (t - 0.8) / 1.5);
  const top = 388;
  roundRect(ctx, 250, top, 780, 214, 18);
  ctx.fillStyle = 'rgba(22,16,34,0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(243,201,107,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillStyle = '#ffe2a2';
  ctx.fillText('The Light Holds  \u2022  THE END', 640, top + 46);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#efe0c4';
  ctx.fillText("The Mildred Ann came home through the fog at fourteen past nine,", 640, top + 80);
  ctx.fillText("steering by Amos Brack's light, lit again by his apprentice.", 640, top + 104);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#e7a1c9';
  ctx.fillText('"Well. Would you look at that. Our light." \u2014 Ottilie Brack', 640, top + 136);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = 'rgba(240,225,190,0.85)';
  const c = state.counts;
  const times = (n) => (n === 1 ? 'once' : `${n} times`);
  const manners = state.flags.herringStolen ? 'Ottilie will be mentioning that herring for years.' : 'Ottilie says you have lovely manners, for a lamplighter.';
  ctx.fillText(`Herrings taken: ${c.herringTaken}  \u2022  Bell rung ${times(c.bell)}  \u2022  ${manners}`, 640, top + 168);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = `rgba(255,240,200,${0.6 + Math.sin(time * 3) * 0.3})`;
  ctx.fillText('Click to play again', 640, top + 196);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}
