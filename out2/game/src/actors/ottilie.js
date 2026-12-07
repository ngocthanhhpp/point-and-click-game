// Ottilie Brack, the net-mender: hunched on an upturned barrel under an enormous straw bonnet, a
// plum shawl round her shoulders and a fishing net spilling over her knees. Her clay pipe smokes.
import { ellipse, linear, radial } from '../paint/brush.js';

/** Draw Ottilie seated, the barrel's base at (x, y). `talking` nods her head as she speaks. */
export function drawOttilie(ctx, x, y, scale, { time = 0, talking = false, mood = 'calm' } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, 0, 0, 70, 12, 'rgba(15,8,20,0.4)');

  // The upturned barrel she sits on.
  ctx.fillStyle = linear(ctx, -36, 0, 36, 0, [[0, '#3d2716'], [0.5, '#7b5332'], [1, '#2e1d10']]);
  ctx.fillRect(-36, -70, 72, 70);
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(-38, -60, 76, 6);
  ctx.fillRect(-38, -18, 76, 6);

  const nod = talking ? Math.sin(time * 9) * 3 : Math.sin(time * 1.3) * 1.2;

  // Net spilling across her lap to the planks.
  ctx.save();
  ctx.strokeStyle = 'rgba(214,196,150,0.8)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(-50 + i * 6, -96);
    ctx.quadraticCurveTo(-70 + i * 14, -40, -90 + i * 20, 0);
    ctx.stroke();
  }
  for (let j = 0; j < 6; j++) {
    ctx.beginPath();
    ctx.moveTo(-52 - j * 6, -88 + j * 16);
    ctx.quadraticCurveTo(0, -80 + j * 16, 74 + j * 4, -86 + j * 17);
    ctx.stroke();
  }
  ctx.restore();

  // Skirt and body, round and hunched.
  ctx.beginPath();
  ctx.moveTo(-44, -72);
  ctx.quadraticCurveTo(-52, -140, -6, -160);
  ctx.quadraticCurveTo(40, -150, 44, -72);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, -44, 0, 44, 0, [[0, '#2f3f52'], [1, '#5b7389']]);
  ctx.fill();

  // Plum shawl.
  ctx.beginPath();
  ctx.moveTo(-40, -112);
  ctx.quadraticCurveTo(-30, -168, 6, -168);
  ctx.quadraticCurveTo(46, -160, 44, -110);
  ctx.quadraticCurveTo(6, -96, -40, -112);
  ctx.fillStyle = linear(ctx, 0, -168, 0, -100, [[0, '#8e3f6f'], [1, '#5a2246']]);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,214,150,0.45)';
  for (let i = 0; i < 7; i++) ellipse(ctx, -34 + i * 12, -108 + Math.sin(i) * 3, 2, 3, '#f0c98e');

  // Hands working the netting needle.
  const knit = Math.sin(time * 4) * 3;
  ellipse(ctx, 18 + knit, -96, 8, 6, '#e8b28e');
  ellipse(ctx, -10 - knit, -98, 8, 6, '#e8b28e');
  ctx.strokeStyle = '#d8c79c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10 - knit, -98);
  ctx.lineTo(24 + knit, -108);
  ctx.stroke();

  // Head, nose and a sharp, amused eye.
  ctx.save();
  ctx.translate(0, nod);
  ellipse(ctx, 10, -178, 19, 18, linear(ctx, -8, -195, 28, -160, [[0, '#c9876a'], [1, '#f0bf9b']]));
  ellipse(ctx, 27, -176, 6, 4.5, '#d99272');
  ellipse(ctx, 18, -182, 2.6, 2.2, '#20141a');
  ctx.strokeStyle = '#6b3b2b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(13, -188);
  ctx.lineTo(23, -190);
  ctx.stroke();
  // Mouth: open when talking.
  if (talking && Math.sin(time * 14) > 0) ellipse(ctx, 20, -166, 4, 2.6, '#5a2020');
  else {
    ctx.beginPath();
    ctx.moveTo(15, -167);
    ctx.quadraticCurveTo(20, mood === 'cross' ? -169 : -164, 25, -167);
    ctx.stroke();
  }
  // White curls.
  for (let i = 0; i < 4; i++) ellipse(ctx, -8 + i * 3, -170 + i * 5, 6, 5, '#e9e4dc');

  // Clay pipe.
  ctx.strokeStyle = '#efe6d8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(22, -165);
  ctx.lineTo(42, -160);
  ctx.stroke();
  ctx.fillStyle = '#efe6d8';
  ctx.fillRect(40, -170, 7, 10);
  ellipse(ctx, 43.5, -170, 3, 1.6, '#ff8a3a');

  // The bonnet: a huge round straw disc, her silhouette's whole identity.
  ellipse(ctx, 8, -196, 70, 20, linear(ctx, -60, -200, 70, -190, [[0, '#a8823f'], [0.5, '#e7c77a'], [1, '#b98f45']]), -0.12);
  ellipse(ctx, 8, -206, 30, 18, '#d9b866', -0.12);
  ctx.strokeStyle = 'rgba(120,80,30,0.6)';
  ctx.lineWidth = 1;
  for (let r = 24; r < 70; r += 9) {
    ctx.beginPath();
    ctx.ellipse(8, -196, r, r * 0.28, -0.12, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#4f7a63';
  ctx.beginPath();
  ctx.ellipse(8, -199, 31, 6, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/** Pipe smoke curling up from Ottilie's pipe, drawn over the scene each frame. */
export function drawPipeSmoke(ctx, x, y, scale, time) {
  for (let i = 0; i < 6; i++) {
    const t = (time * 0.35 + i / 6) % 1;
    const px = x + (44 + Math.sin(t * 6 + i) * 10 + t * 30) * scale;
    const py = y + (-174 - t * 120) * scale;
    ctx.fillStyle = radial(ctx, px, py, 18 * scale * (0.5 + t), [[0, `rgba(235,230,240,${0.3 * (1 - t)})`], [1, 'rgba(235,230,240,0)']]);
    ctx.fillRect(px - 30 * scale, py - 30 * scale, 60 * scale, 60 * scale);
  }
}

/** Ottilie's face for the dialogue box portrait. */
export function drawOttiliePortrait(ctx, x, y, size, time, talking) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = radial(ctx, x, y, size, [[0, '#f6c48a'], [1, '#7c3f5f']]);
  ctx.fillRect(x - size, y - size, size * 2, size * 2);
  drawOttilie(ctx, x - 12 * (size / 60), y + 230 * (size / 60), 1.05 * (size / 60), { time, talking });
  ctx.restore();
}
