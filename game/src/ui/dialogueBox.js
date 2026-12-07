// The dialogue box at the top of the screen: a portrait of whoever speaks, their name, the line
// typing out, and when Pell has a choice, the numbered questions to pick from.
import { linear, radial, roundRect } from '../paint/brush.js';
import { drawPell } from '../actors/pell.js';
import { drawOttiliePortrait } from '../actors/ottilie.js';
import { drawCat, drawGull } from '../actors/critters.js';

export const BOX = { x: 120, y: 14, w: 860, h: 128 };

const SPEAKERS = {
  pell: { name: 'Pell Wickery', colour: '#f3c96b' },
  ottilie: { name: 'Ottilie Brack', colour: '#e7a1c9' },
  gull: { name: 'Captain Grabbit', colour: '#d9e3f0' },
  cat: { name: 'Biscuit', colour: '#f2a64b' },
  log: { name: "Amos Brack's logbook", colour: '#e9d7a8' },
  narrator: { name: '', colour: '#ffffff' },
};

/** The rows the choice list takes, for hit-testing clicks. */
export function choiceRows(dialogue) {
  if (!dialogue?.choices) return [];
  return dialogue.choices.map((c, i) => ({ index: i, x: BOX.x + 150, y: BOX.y + 54 + i * 30, w: BOX.w - 170, h: 28 }));
}

/** How tall the box is with this dialogue in it. */
function boxHeight(dialogue) {
  return dialogue.choices ? 66 + dialogue.choices.length * 30 : BOX.h;
}

export function drawDialogueBox(ctx, dialogue, time) {
  if (!dialogue) return;
  const who = SPEAKERS[dialogue.who] ?? SPEAKERS.narrator;
  const h = boxHeight(dialogue);
  const isLog = dialogue.who === 'log';

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 18;
  roundRect(ctx, BOX.x, BOX.y, BOX.w, h, 14);
  ctx.fillStyle = isLog
    ? linear(ctx, 0, BOX.y, 0, BOX.y + h, [[0, 'rgba(240,226,190,0.97)'], [1, 'rgba(214,192,146,0.97)']])
    : linear(ctx, 0, BOX.y, 0, BOX.y + h, [[0, 'rgba(34,26,46,0.93)'], [1, 'rgba(20,16,30,0.93)']]);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = isLog ? '#8a6a3a' : 'rgba(232,190,110,0.8)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Portrait medallion.
  const px = BOX.x + 70, py = BOX.y + 64;
  drawPortrait(ctx, dialogue.who, px, py, 50, time, dialogue.shown < dialogue.text.length);
  ctx.strokeStyle = who.colour;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px, py, 50, 0, Math.PI * 2);
  ctx.stroke();

  const tx = BOX.x + 150;
  ctx.textBaseline = 'alphabetic';
  if (who.name) {
    ctx.font = 'bold 19px Georgia, "Times New Roman", serif';
    ctx.fillStyle = isLog ? '#6a4a1e' : who.colour;
    ctx.fillText(who.name, tx, BOX.y + 32);
  }
  const shown = dialogue.text.slice(0, Math.floor(dialogue.shown));
  ctx.font = (isLog ? 'italic ' : '') + '21px Georgia, "Times New Roman", serif';
  ctx.fillStyle = isLog ? '#3a2a14' : '#fbf3e4';
  if (dialogue.choices) {
    ctx.fillStyle = 'rgba(251,243,228,0.7)';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText(dialogue.text, tx + 160, BOX.y + 32);
    for (const row of choiceRows(dialogue)) {
      const hovered = dialogue.hovered === row.index;
      if (hovered) {
        roundRect(ctx, row.x - 8, row.y - 2, row.w, row.h, 6);
        ctx.fillStyle = 'rgba(243,201,107,0.22)';
        ctx.fill();
      }
      ctx.font = '20px Georgia, serif';
      ctx.fillStyle = hovered ? '#ffe3a0' : '#e8dcc6';
      ctx.fillText(`${row.index + 1}.  ${dialogue.choices[row.index].text}`, row.x, row.y + 20);
    }
  } else {
    wrapText(ctx, shown, tx, BOX.y + 62, BOX.w - 180, 27);
    if (dialogue.shown >= dialogue.text.length) {
      const bob = Math.sin(time * 5) * 3;
      ctx.fillStyle = isLog ? '#6a4a1e' : '#f3c96b';
      ctx.beginPath();
      ctx.moveTo(BOX.x + BOX.w - 30, BOX.y + h - 22 + bob);
      ctx.lineTo(BOX.x + BOX.w - 18, BOX.y + h - 22 + bob);
      ctx.lineTo(BOX.x + BOX.w - 24, BOX.y + h - 14 + bob);
      ctx.fill();
    }
  }
}

function drawPortrait(ctx, who, x, y, r, time, talking) {
  if (who === 'ottilie') return drawOttiliePortrait(ctx, x, y, r, time, talking);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  const bg = { pell: ['#9fd3d8', '#244b5a'], gull: ['#cfe0f0', '#4a5b78'], cat: ['#ffd69a', '#7a4a22'], log: ['#f6e7c0', '#a2834c'] }[who] ?? ['#888', '#333'];
  ctx.fillStyle = radial(ctx, x, y, r, [[0, bg[0]], [1, bg[1]]]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  if (who === 'pell') drawPell(ctx, x - 6, y + 176, 0.95, 1, 0, { time, rim: '255,230,170' });
  else if (who === 'gull') drawGull(ctx, x - 22, y + 40, 1.3, time, { hasKey: false });
  else if (who === 'cat') drawCat(ctx, x - 14, y + 26, 1.1, time, { asleep: false });
  else if (who === 'log') {
    ctx.fillStyle = '#efe2c2';
    ctx.fillRect(x - 30, y - 22, 60, 44);
    ctx.strokeStyle = '#7a5a2a';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 24, y - 12 + i * 8);
      ctx.lineTo(x + 24, y - 12 + i * 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Draw text wrapped to a width. */
export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + row * lineHeight);
      line = word;
      row++;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y + row * lineHeight);
}
