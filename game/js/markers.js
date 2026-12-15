// Found-difference markers, hint rings, miss ripples and sparkles.
// Markers are drawn on BOTH panels so a find reads at a glance in a
// screenshot: a gold ring, a soft white halo and a small tick badge.

import { star } from './drawing.js';

/** Gold ring + tick badge marking one found difference. `age` animates pop-in. */
export function drawFoundMarker(ctx, x, y, radius, ageSeconds, nowSeconds) {
  const pop = ageSeconds < 0.35 ? 1 + Math.sin((ageSeconds / 0.35) * Math.PI) * 0.22 : 1;
  const breathe = 1 + Math.sin(nowSeconds * 2.4 + x * 0.01) * 0.02;
  const r = radius * pop * breathe;

  ctx.beginPath();
  ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,209,102,0.16)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(30,20,60,0.75)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r - 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Tick badge at the ring's upper right.
  const bx = x + r * 0.72;
  const by = y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#2a9d8f';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 6.5, by - 5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

/** Dashed pulsing ring for a hint: shows the area, never the exact answer. */
export function drawHintRing(ctx, x, y, nowSeconds) {
  const r = 86 + Math.sin(nowSeconds * 5) * 7;
  ctx.save();
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -nowSeconds * 40;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(30,20,60,0.65)';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#7fe0d4';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();
  star(ctx, x, y - r - 12, 10, '#7fe0d4', nowSeconds * 2);
}

/** Red ripple + cross where a wrong click landed. */
export function drawMissRipple(ctx, x, y, ageSeconds) {
  const t = Math.min(ageSeconds / 0.55, 1);
  const alpha = 1 - t;
  ctx.beginPath();
  ctx.arc(x, y, 8 + t * 30, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(232,72,63,${alpha * 0.9})`;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  const s = 9;
  ctx.beginPath();
  ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s);
  ctx.strokeStyle = `rgba(232,72,63,${alpha})`;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Sparkle burst emitted on a find; particles carry their own physics. */
export function makeSparkles(x, y, count = 22) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 55 + Math.random() * 130;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0,
      maxLife: 0.55 + Math.random() * 0.5,
      size: 3 + Math.random() * 6,
      colour: ['#ffd166', '#fff3d6', '#7fe0d4', '#ff8fa3'][i % 4],
    });
  }
  return particles;
}

export function updateAndDrawSparkles(ctx, particles, dtSeconds) {
  for (const p of particles) {
    p.life += dtSeconds;
    p.x += p.vx * dtSeconds;
    p.y += p.vy * dtSeconds;
    p.vy += 190 * dtSeconds;
    p.vx *= 0.96;
    const t = 1 - p.life / p.maxLife;
    if (t <= 0) continue;
    ctx.save();
    ctx.globalAlpha = t;
    star(ctx, p.x, p.y, p.size * t + 1, p.colour, p.life * 6);
    ctx.restore();
  }
  return particles.filter((p) => p.life < p.maxLife);
}

/** Floating score text ("+150") that rises and fades. */
export function drawScoreFloater(ctx, floater) {
  const t = Math.min(floater.age / 1.1, 1);
  ctx.save();
  ctx.globalAlpha = 1 - t * t;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(30,20,60,0.8)';
  const y = floater.y - t * 52;
  ctx.strokeText(floater.text, floater.x, y);
  ctx.fillStyle = floater.colour;
  ctx.fillText(floater.text, floater.x, y);
  ctx.restore();
}
