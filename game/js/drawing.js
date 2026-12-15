// Shared canvas drawing helpers for Twin Lanterns scenes.
// Every scene is drawn procedurally from these primitives, so the left and
// right panels are pixel-identical except where a difference deliberately
// changes one element. A seeded generator keeps the "random" detail stable
// between the two panels and between frames.

export const PANEL_W = 592;
export const PANEL_H = 512;

/** Deterministic pseudo-random generator (mulberry32) for stable detail. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function polygon(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A field of small stars, identical in both panels for a given seed. */
export function starField(ctx, seed, count, maxY, colour = 'rgba(255,244,214,0.85)') {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.7;
    circle(ctx, x, y, r, colour);
    if (rand() > 0.86) {
      line(ctx, x - r * 3, y, x + r * 3, y, 'rgba(255,244,214,0.35)', 1);
      line(ctx, x, y - r * 3, x, y + r * 3, 'rgba(255,244,214,0.35)', 1);
    }
  }
}

/** A glowing paper lantern with ribs, cap and tassel. */
export function lantern(ctx, x, y, r, body, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.6);
    g.addColorStop(0, 'rgba(255,190,90,0.35)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  }
  ellipse(ctx, x, y, r, r * 0.86, body);
  ctx.strokeStyle = 'rgba(90,30,20,0.35)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, r * Math.sqrt(1 - f * f) * 0.98), r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, x - r * 0.32, y - r * 0.34, r * 0.3, r * 0.18, 'rgba(255,255,255,0.35)', -0.5);
  roundRect(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, r * 0.2, 2, '#7a4a21');
  roundRect(ctx, x - r * 0.3, y + r * 0.8, r * 0.6, r * 0.16, 2, '#7a4a21');
  line(ctx, x, y + r * 0.96, x, y + r * 1.5, '#d9a441', 2);
  circle(ctx, x, y + r * 1.56, r * 0.11, '#d9a441');
}

/** A sagging string of small round bulbs between two points. */
export function bulbString(ctx, x1, y1, x2, y2, sag, count, colours, skipIndex = -1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.strokeStyle = 'rgba(20,16,40,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    line(ctx, x, y, x, y + 7, 'rgba(20,16,40,0.8)', 1.6);
    const colour = colours[i % colours.length];
    const g = ctx.createRadialGradient(x, y + 13, 1, x, y + 13, 17);
    g.addColorStop(0, 'rgba(255,205,110,0.5)');
    g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 17, y - 4, 34, 34);
    circle(ctx, x, y + 13, 6, colour);
    circle(ctx, x - 2, y + 11, 2, 'rgba(255,255,255,0.75)');
  }
}

/** A simple seated cat silhouette with tail, for rooftops and crates. */
export function cat(ctx, x, y, s, colour = '#1d1836') {
  ellipse(ctx, x, y, 15 * s, 11 * s, colour);
  circle(ctx, x + 11 * s, y - 11 * s, 8.5 * s, colour);
  polygon(ctx, [[x + 5 * s, y - 17 * s], [x + 8 * s, y - 25 * s], [x + 12 * s, y - 18 * s]], colour);
  polygon(ctx, [[x + 13 * s, y - 18 * s], [x + 18 * s, y - 25 * s], [x + 19 * s, y - 16 * s]], colour);
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y + 4 * s);
  ctx.quadraticCurveTo(x - 30 * s, y + 2 * s, x - 27 * s, y - 15 * s);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
  circle(ctx, x + 14 * s, y - 12 * s, 1.5 * s, '#ffd166');
}

/** A bird in flight: two arcs for wings. */
export function bird(ctx, x, y, s, colour = '#241d45') {
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.12, Math.PI * 1.92);
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.08, Math.PI * 1.88);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A five-point star, used for signs, bunting and sparkles. */
export function star(ctx, x, y, r, fill, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rotation + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A leafy plant in a pot: stems with ellipse leaves. */
export function pottedPlant(ctx, x, y, s, potColour, leafColour, seed = 7) {
  const rand = seededRandom(seed);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.7;
    const len = (34 + rand() * 30) * s;
    const ex = x + Math.cos(a) * len;
    const ey = y - 14 * s + Math.sin(a) * len;
    line(ctx, x, y - 12 * s, ex, ey, '#2c6e49', 2.4 * s);
    ellipse(ctx, ex, ey, 13 * s, 6 * s, leafColour, a + 0.5);
    ellipse(ctx, ex, ey, 8 * s, 3.6 * s, 'rgba(255,255,255,0.18)', a + 0.5);
  }
  polygon(ctx, [[x - 19 * s, y - 16 * s], [x + 19 * s, y - 16 * s], [x + 14 * s, y + 16 * s], [x - 14 * s, y + 16 * s]], potColour);
  roundRect(ctx, x - 21 * s, y - 22 * s, 42 * s, 9 * s, 3 * s, potColour);
  roundRect(ctx, x - 21 * s, y - 22 * s, 42 * s, 4 * s, 2 * s, 'rgba(255,255,255,0.22)');
}

/** A flower: petals around a centre. */
export function flower(ctx, x, y, r, petal, centre = '#ffd166') {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.55, r * 0.36, petal, a);
  }
  circle(ctx, x, y, r * 0.42, centre);
}

/** A butterfly with two-tone wings. */
export function butterfly(ctx, x, y, s, wing, spot = '#fff3d6') {
  ellipse(ctx, x - 11 * s, y - 6 * s, 12 * s, 8 * s, wing, -0.6);
  ellipse(ctx, x + 11 * s, y - 6 * s, 12 * s, 8 * s, wing, 0.6);
  ellipse(ctx, x - 9 * s, y + 7 * s, 9 * s, 6.5 * s, wing, 0.5);
  ellipse(ctx, x + 9 * s, y + 7 * s, 9 * s, 6.5 * s, wing, -0.5);
  circle(ctx, x - 13 * s, y - 8 * s, 3 * s, spot);
  circle(ctx, x + 13 * s, y - 8 * s, 3 * s, spot);
  ellipse(ctx, x, y, 3.2 * s, 12 * s, '#2b2140');
  line(ctx, x, y - 11 * s, x - 7 * s, y - 19 * s, '#2b2140', 1.6 * s);
  line(ctx, x, y - 11 * s, x + 7 * s, y - 19 * s, '#2b2140', 1.6 * s);
}
