// The inventory strip along the bottom: a strip of oiled leather with brass-rimmed slots, the
// carried items painted in them, the selected one glowing, and the scene's name at the left.
import { glow, linear, roundRect } from '../paint/brush.js';
import { ITEMS } from '../world/items.js';
import { STRIP_H, STRIP_Y, VIEW_W } from '../world/config.js';
import { ottilieMemories, placesVisited, puzzleProgress } from '../story/memory.js';

const SLOT = { x0: 300, w: 96, h: 80, gap: 12, count: 7 };

/** The slot rectangles, for drawing and for clicks. */
export function slotRects() {
  const rects = [];
  for (let i = 0; i < SLOT.count; i++) rects.push({ index: i, x: SLOT.x0 + i * (SLOT.w + SLOT.gap), y: STRIP_Y + (STRIP_H - SLOT.h) / 2, w: SLOT.w, h: SLOT.h });
  return rects;
}

/** The hint button on the right of the strip. */
export const HINT_BUTTON = { x: VIEW_W - 150, y: STRIP_Y + 24, w: 128, h: 58 };

export function drawInventoryStrip(ctx, state, sceneTitle, time) {
  ctx.fillStyle = linear(ctx, 0, STRIP_Y, 0, STRIP_Y + STRIP_H, [[0, '#3b2618'], [0.12, '#2a1a10'], [1, '#160d08']]);
  ctx.fillRect(0, STRIP_Y, VIEW_W, STRIP_H);
  ctx.fillStyle = '#c99a4a';
  ctx.fillRect(0, STRIP_Y, VIEW_W, 3);
  // Stitching.
  ctx.strokeStyle = 'rgba(220,180,110,0.35)';
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, STRIP_Y + 10);
  ctx.lineTo(VIEW_W, STRIP_Y + 10);
  ctx.stroke();
  ctx.setLineDash([]);

  // Scene name, then how far the night has come and how much Ottilie remembers.
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillStyle = '#f3dfae';
  ctx.fillText(sceneTitle, 22, STRIP_Y + 36);
  const solved = puzzleProgress(state).filter((p) => p.done).length;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(240,225,190,0.85)';
  ctx.fillText(`Puzzles ${solved}/9  \u2022  Places ${placesVisited(state)}/3`, 22, STRIP_Y + 62);
  ctx.fillStyle = '#e7a1c9';
  ctx.fillText(`Ottilie remembers ${ottilieMemories(state).length} things`, 22, STRIP_Y + 86);

  for (const slot of slotRects()) {
    const id = state.inventory[slot.index];
    const selected = id && state.selectedItem === id;
    const hovered = id && state.hoverSlot === slot.index;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10);
    ctx.fillStyle = selected ? 'rgba(243,201,107,0.28)' : 'rgba(0,0,0,0.35)';
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : hovered ? '#e0b766' : '#7a5a2e';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    if (selected) glow(ctx, slot.x + slot.w / 2, slot.y + slot.h / 2, 60, '255,210,120', 0.35);
    if (id) {
      ctx.save();
      const lift = selected ? Math.sin(time * 4) * 2 : 0;
      ITEMS[id].icon(ctx, slot.x + slot.w / 2 - 4, slot.y + slot.h / 2 - 6 + lift, 1.05);
      ctx.restore();
      ctx.font = '12px Georgia, serif';
      ctx.fillStyle = selected ? '#ffe7b0' : 'rgba(240,225,190,0.8)';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, slot.x + slot.w / 2, slot.y + slot.h - 6);
      ctx.textAlign = 'left';
    }
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = 'rgba(200,170,110,0.6)';
    ctx.fillText(String(slot.index + 1), slot.x + 7, slot.y + 15);
  }

  // Hint lantern button: shows every hotspot.
  const b = HINT_BUTTON;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fillStyle = state.showHints ? 'rgba(243,201,107,0.3)' : 'rgba(0,0,0,0.35)';
  ctx.fill();
  ctx.strokeStyle = '#c99a4a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f3dfae';
  ctx.textAlign = 'center';
  ctx.fillText('Lantern', b.x + b.w / 2, b.y + 24);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = 'rgba(240,225,190,0.7)';
  ctx.fillText('[Tab] show hotspots', b.x + b.w / 2, b.y + 44);
  ctx.textAlign = 'left';
}
