// The dialogue box at the top of the screen: a portrait of whoever speaks, their name, the line
// typing out, and when Pell has a choice, the numbered questions to pick from.
import { linear, radial, roundRect } from '../paint/brush.js';
import { drawPell } from '../actors/pell.js';
import { drawOttiliePortrait } from '../actors/ottilie.js';
import { drawCat, drawGull } from '../actors/critters.js';

export const BOX = { x: 110, y: 50, w: 880, h: 128 };

const TEXT_X = BOX.x + 150;
const LINE_H = 27;
const CHOICE_H = 31;
/** Width of the speech column; the memory panel takes the right of the box when it shows. */
const MEMORY_W = 250;

const SPEAKERS = {
  pell: { name: 'Pell Wickery', colour: '#f3c96b' },
  ottilie: { name: 'Ottilie Brack', colour: '#e7a1c9' },
  gull: { name: 'Captain Grabbit', colour: '#d9e3f0' },
  cat: { name: 'Biscuit', colour: '#f2a64b' },
  log: { name: "Amos Brack's logbook", colour: '#e9d7a8' },
  narrator: { name: '', colour: '#ffffff' },
};

let measurer = null;
function measureCtx() {
  if (!measurer) measurer = document.createElement('canvas').getContext('2d');
  return measurer;
}

function textWidth(dialogue) {
  return BOX.w - 180 - (dialogue.memories?.length ? MEMORY_W : 0);
}

/** The line broken to fit the speech column. */
function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function promptLines(dialogue) {
  const m = measureCtx();
  m.font = '21px Georgia, "Times New Roman", serif';
  return wrapLines(m, dialogue.text, textWidth(dialogue));
}

/** The rows the choice list takes, for hit-testing clicks. */
export function choiceRows(dialogue) {
  if (!dialogue?.choices) return [];
  const top = BOX.y + 44 + promptLines(dialogue).length * LINE_H + 8;
  return dialogue.choices.map((c, i) => ({ index: i, x: TEXT_X, y: top + i * CHOICE_H, w: textWidth(dialogue), h: CHOICE_H - 3 }));
}

/** How tall the box is with this dialogue in it. */
function boxHeight(dialogue) {
  if (!dialogue.choices) return BOX.h;
  const rows = choiceRows(dialogue);
  const last = rows[rows.length - 1];
  const memH = dialogue.memories?.length ? 100 + dialogue.memories.length * 22 : 0;
  return Math.max(last.y + last.h + 14 - BOX.y, memH, BOX.h);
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
    : linear(ctx, 0, BOX.y, 0, BOX.y + h, [[0, 'rgba(34,26,46,0.94)'], [1, 'rgba(20,16,30,0.94)']]);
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

  ctx.textBaseline = 'alphabetic';
  if (who.name) {
    ctx.font = 'bold 19px Georgia, "Times New Roman", serif';
    ctx.fillStyle = isLog ? '#6a4a1e' : who.colour;
    ctx.fillText(who.name, TEXT_X, BOX.y + 32);
  }
  // A memory badge: this line is what it is because of something Pell did.
  if (dialogue.memory) {
    ctx.font = 'bold 13px Georgia, serif';
    const label = `REMEMBERS • ${dialogue.memory}`;
    const w = ctx.measureText(label).width + 22;
    const bx = BOX.x + BOX.w - w - 16;
    roundRect(ctx, bx, BOX.y + 14, w, 24, 12);
    ctx.fillStyle = 'rgba(231,161,201,0.22)';
    ctx.fill();
    ctx.strokeStyle = '#e7a1c9';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#f7d2e6';
    ctx.fillText(label, bx + 11, BOX.y + 31);
  }

  ctx.font = (isLog ? 'italic ' : '') + '21px Georgia, "Times New Roman", serif';
  ctx.fillStyle = isLog ? '#3a2a14' : '#fbf3e4';
  const shown = dialogue.text.slice(0, Math.floor(dialogue.shown));
  const lines = wrapLines(ctx, shown, textWidth(dialogue));
  lines.forEach((line, i) => ctx.fillText(line, TEXT_X, BOX.y + 62 + i * LINE_H));

  if (dialogue.choices) {
    for (const row of choiceRows(dialogue)) {
      const hovered = dialogue.hovered === row.index;
      roundRect(ctx, row.x - 8, row.y, row.w, row.h, 6);
      ctx.fillStyle = hovered ? 'rgba(243,201,107,0.24)' : 'rgba(255,255,255,0.05)';
      ctx.fill();
      ctx.font = '19px Georgia, serif';
      ctx.fillStyle = hovered ? '#ffe3a0' : '#efe3cc';
      const choice = dialogue.choices[row.index];
      ctx.fillText(`${row.index + 1}.  ${choice.text}`, row.x, row.y + 20);
      if (choice.fromMemory) {
        ctx.fillStyle = '#e7a1c9';
        ctx.font = 'bold 15px Georgia, serif';
        ctx.fillText('★', row.x + row.w - 26, row.y + 20);
      }
    }
    if (dialogue.memories?.length) drawMemoryPanel(ctx, dialogue.memories, BOX.x + BOX.w - MEMORY_W - 6, BOX.y + 46, h - 58);
  } else if (dialogue.shown >= dialogue.text.length) {
    const bob = Math.sin(time * 5) * 3;
    ctx.fillStyle = isLog ? '#6a4a1e' : '#f3c96b';
    ctx.beginPath();
    ctx.moveTo(BOX.x + BOX.w - 30, BOX.y + h - 22 + bob);
    ctx.lineTo(BOX.x + BOX.w - 18, BOX.y + h - 22 + bob);
    ctx.lineTo(BOX.x + BOX.w - 24, BOX.y + h - 14 + bob);
    ctx.fill();
  }
}

/** The list of what Ottilie remembers, beside her questions. */
function drawMemoryPanel(ctx, memories, x, y, h) {
  roundRect(ctx, x, y, MEMORY_W - 10, h, 10);
  ctx.fillStyle = 'rgba(231,161,201,0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(231,161,201,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f0b8d8';
  ctx.fillText('Ottilie remembers…', x + 12, y + 24);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#f5e6ef';
  memories.forEach((m, i) => ctx.fillText(`• ${m}`, x + 12, y + 48 + i * 22));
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
