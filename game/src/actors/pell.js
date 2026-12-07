// Pell Wickery, apprentice lamplighter: tall pointed cap, long striped scarf, mustard coat and the
// brass-hooked lighting pole over one shoulder. Drawn from shapes so the silhouette reads at any size.
import { ellipse, linear, radial } from '../paint/brush.js';

/**
 * Draw Pell with feet at (x, y). `scale` follows the scene's depth, `facing` is 1 (right) or -1,
 * `walk` the stride phase in radians (0 stands still), `rim` the colour of the scene's key light.
 */
export function drawPell(ctx, x, y, scale, facing, walk, { rim = '255,190,120', pose = 'idle', time = 0 } = {}) {
  const stride = Math.sin(walk);
  const bob = walk ? Math.abs(Math.cos(walk)) * 4 : Math.sin(time * 2) * 1.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);

  // Shadow on the ground.
  ellipse(ctx, 0, 0, 46, 10, 'rgba(15,8,20,0.38)');

  ctx.translate(0, -bob);

  // Scarf tail streaming behind, lifted by the sea wind and by walking.
  const flutter = Math.sin(time * 5) * 6 + (walk ? 10 : 0);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-6, -158);
  ctx.bezierCurveTo(-40, -150 + flutter * 0.3, -60, -128 - flutter, -84, -118 - flutter * 0.6);
  ctx.lineTo(-80, -104 - flutter * 0.5);
  ctx.bezierCurveTo(-56, -112 - flutter * 0.8, -34, -132, -4, -142);
  ctx.closePath();
  ctx.fillStyle = scarfStripes(ctx);
  ctx.fill();
  ctx.restore();

  // Back leg, then front leg, swinging opposite each other.
  drawLeg(ctx, 8, -stride * 14, '#2c2433');
  drawLeg(ctx, -6, stride * 14, '#3a3043');

  // Coat: a long mustard frock flaring at the hem.
  ctx.beginPath();
  ctx.moveTo(-24, -150);
  ctx.quadraticCurveTo(-34, -90, -34 - stride * 3, -50);
  ctx.lineTo(30 + stride * 3, -50);
  ctx.quadraticCurveTo(28, -100, 22, -150);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, -34, 0, 30, 0, [[0, '#8a5d1d'], [0.55, '#d39a35'], [1, '#e9bd5f']]);
  ctx.fill();
  // Coat buttons and belt.
  ctx.fillStyle = '#4a2f12';
  ctx.fillRect(-28, -96, 56, 7);
  for (let i = 0; i < 3; i++) ellipse(ctx, 12, -136 + i * 16, 2.6, 2.6, '#f7e3a1');

  // Rim light along the leading edge of the coat.
  ctx.strokeStyle = `rgba(${rim},0.75)`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(23, -148);
  ctx.quadraticCurveTo(29, -100, 31 + stride * 3, -52);
  ctx.stroke();

  // The lighting pole over the shoulder, its brass hook high behind the head.
  ctx.save();
  ctx.strokeStyle = '#5b3a1f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(26, -70);
  ctx.lineTo(-48, -248);
  ctx.stroke();
  ctx.strokeStyle = '#e8c36a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-54, -256, 9, 0.3, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();

  // Arm reaching forward when Pell uses something, resting on the pole otherwise.
  ctx.strokeStyle = '#b27a27';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -140);
  if (pose === 'reach') ctx.lineTo(48, -118);
  else ctx.lineTo(24, -96 + stride * 4);
  ctx.stroke();
  ellipse(ctx, pose === 'reach' ? 50 : 25, pose === 'reach' ? -117 : -94 + stride * 4, 6, 6, '#f0c09a');

  // Head.
  ellipse(ctx, 2, -170, 17, 19, linear(ctx, -15, -185, 18, -155, [[0, '#d9946f'], [1, '#f6c9a2']]));
  ellipse(ctx, 12, -168, 3.2, 3.6, '#1f1520');
  ellipse(ctx, 13, -169.5, 1, 1, '#ffffff');
  ellipse(ctx, 8, -160, 4.5, 2.8, 'rgba(225,95,85,0.55)');
  ctx.strokeStyle = '#7a3e2a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(15, -158, 3.5, 0.2, 1.6);
  ctx.stroke();
  // Tousled hair under the cap.
  ctx.fillStyle = '#4a2a1a';
  ctx.beginPath();
  ctx.moveTo(-17, -176);
  ctx.quadraticCurveTo(-22, -158, -12, -150);
  ctx.quadraticCurveTo(-14, -164, -6, -172);
  ctx.closePath();
  ctx.fill();

  // Tall pointed lamplighter's cap with a brass flame badge.
  ctx.beginPath();
  ctx.moveTo(-20, -180);
  ctx.quadraticCurveTo(-6, -214, -18, -246 - flutter * 0.2);
  ctx.quadraticCurveTo(14, -218, 22, -182);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, -20, -246, 22, -180, [[0, '#123b46'], [1, '#2f7480']]);
  ctx.fill();
  ctx.fillStyle = '#163f49';
  ctx.fillRect(-22, -186, 46, 9);
  ctx.fillStyle = radial(ctx, 6, -196, 7, [[0, '#fff2b0'], [1, '#d18f2a']]);
  ctx.beginPath();
  ctx.moveTo(6, -205);
  ctx.quadraticCurveTo(12, -196, 6, -189);
  ctx.quadraticCurveTo(0, -196, 6, -205);
  ctx.fill();

  // Scarf knot at the throat.
  ctx.beginPath();
  ctx.ellipse(0, -151, 20, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = scarfStripes(ctx);
  ctx.fill();

  ctx.restore();
}

function drawLeg(ctx, hipX, swing, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hipX, -56);
  ctx.lineTo(hipX + swing, -10);
  ctx.stroke();
  ellipse(ctx, hipX + swing + 6, -6, 13, 7, '#24170f');
}

function scarfStripes(ctx) {
  const g = ctx.createLinearGradient(-80, 0, 20, 0);
  const stops = ['#c23a2b', '#f3e2c0'];
  for (let i = 0; i <= 10; i++) {
    g.addColorStop(i / 10, stops[i % 2]);
    if (i < 10) g.addColorStop(i / 10 + 0.099, stops[i % 2]);
  }
  return g;
}
