// Painterly helpers: gradients, soft glows, wobbly hand-drawn shapes, and the brush-stroke pass that
// turns flat vector layers into something that reads as paint on canvas.
import { between } from './random.js';

/** A linear gradient from (x0,y0) to (x1,y1) with [offset, colour] stops. */
export function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

/** A radial gradient centred at (x,y), radius r, with [offset, colour] stops. */
export function radial(ctx, x, y, r, stops, r0 = 0) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

/** A soft additive glow: light pooling around a lamp, a window, the sun. */
export function glow(ctx, x, y, r, rgb, alpha = 1) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = radial(ctx, x, y, r, [
    [0, `rgba(${rgb},${alpha})`],
    [0.35, `rgba(${rgb},${alpha * 0.35})`],
    [1, `rgba(${rgb},0)`],
  ]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** A closed shape through points whose edges wobble a little, as a brush would draw them. */
export function wobblyPath(ctx, rng, points, wobble = 3) {
  ctx.beginPath();
  const n = points.length;
  for (let i = 0; i <= n; i++) {
    const [x, y] = points[i % n];
    const jx = x + between(rng, -wobble, wobble);
    const jy = y + between(rng, -wobble, wobble);
    if (i === 0) ctx.moveTo(jx, jy);
    else {
      const [px, py] = points[(i - 1) % n];
      ctx.quadraticCurveTo(px + between(rng, -wobble, wobble), py + between(rng, -wobble, wobble), (px + jx) / 2, (py + jy) / 2);
      ctx.lineTo(jx, jy);
    }
  }
  ctx.closePath();
}

/** Fill a wobbly polygon. */
export function fillShape(ctx, rng, points, fill, wobble = 3) {
  wobblyPath(ctx, rng, points, wobble);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A filled ellipse. */
export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A rounded rectangle path. */
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * The brush pass: samples the picture already drawn and lays thousands of short, rotated dabs of
 * its own colours over it, each nudged lighter or darker, following a gentle flow field. Flat
 * gradients become visible paint strokes while the composition underneath stays readable.
 */
export function brushPass(ctx, rng, region, { count = 9000, size = 7, flow = 0.4, jitter = 14, alpha = 0.55 } = {}) {
  const { x: rx, y: ry, w, h } = region;
  const image = ctx.getImageData(rx, ry, w, h).data;
  for (let i = 0; i < count; i++) {
    const px = Math.floor(rng() * w);
    const py = Math.floor(rng() * h);
    const k = (py * w + px) * 4;
    const shade = between(rng, -jitter, jitter);
    const r = clamp(image[k] + shade), g = clamp(image[k + 1] + shade), b = clamp(image[k + 2] + shade * 1.1);
    const angle = Math.sin(px * 0.011 + py * 0.007) * flow + Math.cos(py * 0.013) * flow * 0.6;
    const len = size * between(rng, 0.7, 1.8);
    ctx.save();
    ctx.translate(rx + px, ry + py);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha * between(rng, 0.5, 1);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, len, len * between(rng, 0.25, 0.45), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

/** Canvas-weave grain over everything, very faint, so the paint has a surface to sit on. */
export function canvasGrain(ctx, rng, w, h, strength = 10) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const weaveY = (y % 4 < 2 ? 1 : -1);
    for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4;
      const weave = ((x % 4 < 2 ? 1 : -1) * weaveY) * 2;
      const n = (rng() - 0.5) * strength + weave;
      d[k] = clamp(d[k] + n);
      d[k + 1] = clamp(d[k + 1] + n);
      d[k + 2] = clamp(d[k + 2] + n);
    }
  }
  ctx.putImageData(img, 0, 0);
}

/** Darken the edges, pulling the eye to the middle of the scene. */
export function vignette(ctx, w, h, strength = 0.55) {
  ctx.fillStyle = radial(ctx, w / 2, h * 0.45, Math.max(w, h) * 0.75, [
    [0.45, 'rgba(10,6,20,0)'],
    [1, `rgba(10,6,20,${strength})`],
  ]);
  ctx.fillRect(0, 0, w, h);
}

/** Plank lines for a wooden floor or wall, drawn as uneven painted boards. */
export function planks(ctx, rng, x, y, w, h, { count = 8, vertical = false, base = '#6b4a33', line = 'rgba(30,18,10,0.55)' } = {}) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < count; i++) {
    const t = i / count;
    ctx.fillStyle = `rgba(${Math.floor(between(rng, 60, 120))},${Math.floor(between(rng, 40, 80))},${Math.floor(between(rng, 25, 50))},0.35)`;
    if (vertical) ctx.fillRect(x + t * w, y, w / count, h);
    else ctx.fillRect(x, y + t * h, w, h / count);
    ctx.strokeStyle = line;
    ctx.lineWidth = between(rng, 1.5, 3);
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(x + t * w, y);
      ctx.lineTo(x + t * w + between(rng, -3, 3), y + h);
    } else {
      ctx.moveTo(x, y + t * h);
      ctx.lineTo(x + w, y + t * h + between(rng, -2, 2));
    }
    ctx.stroke();
  }
}

/** Clamp a channel to 0..255. */
export function clamp(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

/** Make an offscreen canvas of the given size. */
export function offscreen(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
