// The three Twin Lanterns scenes. Each scene is drawn twice per frame — once
// plain, once with `changed` true — from the same procedural code, so the
// panels match everywhere except the listed differences. Difference
// coordinates are in panel space (592 x 512) and double as click targets.

import {
  PANEL_W, PANEL_H, seededRandom, skyGradient, circle, ellipse, roundRect,
  polygon, line, starField, lantern, bulbString, cat, bird, star,
  pottedPlant, flower, butterfly,
} from './drawing.js';

/* ------------------------------------------------------------------ */
/* Scene 1 — The Lantern Market                                        */
/* ------------------------------------------------------------------ */

function marketWindow(ctx, x, y, lit) {
  roundRect(ctx, x, y, 20, 28, 3, lit ? '#ffd98a' : '#171233');
  line(ctx, x + 10, y, x + 10, y + 28, 'rgba(40,26,60,0.7)', 2);
  line(ctx, x, y + 14, x + 20, y + 14, 'rgba(40,26,60,0.7)', 2);
  if (lit) circle(ctx, x + 10, y + 14, 20, 'rgba(255,205,110,0.13)');
}

function awning(ctx, x, y, w, colourA, colourB) {
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const sx = x + (w / stripes) * i;
    polygon(ctx, [
      [sx, y], [sx + w / stripes, y],
      [sx + w / stripes + 6, y + 34], [sx - 6, y + 34],
    ], i % 2 === 0 ? colourA : colourB);
    circle(ctx, sx + w / stripes / 2, y + 36, w / stripes / 2, i % 2 === 0 ? colourA : colourB);
  }
  line(ctx, x - 4, y, x + w + 4, y, 'rgba(20,14,44,0.55)', 3);
}

function shopper(ctx, x, y, s, coat, hat) {
  ellipse(ctx, x, y, 17 * s, 26 * s, coat);
  circle(ctx, x, y - 34 * s, 11 * s, '#e8b48c');
  ellipse(ctx, x, y - 43 * s, 17 * s, 5 * s, hat);
  roundRect(ctx, x - 10 * s, y - 56 * s, 20 * s, 14 * s, 5 * s, hat);
  line(ctx, x + 14 * s, y - 8 * s, x + 26 * s, y + 14 * s, coat, 8 * s);
  roundRect(ctx, x + 20 * s, y + 12 * s, 15 * s, 18 * s, 3, '#c98f4e');
}

function fruitPile(ctx, x, y, colour, highlight) {
  const rows = [[-26, 0], [-9, 0], [9, 0], [26, 0], [-17, -14], [0, -14], [17, -14], [-8, -27], [9, -27], [0, -39]];
  for (const [dx, dy] of rows) {
    circle(ctx, x + dx, y + dy, 10, colour);
    circle(ctx, x + dx - 3, y + dy - 3, 3, highlight);
  }
  polygon(ctx, [[x - 44, y + 4], [x + 44, y + 4], [x + 34, y + 24], [x - 34, y + 24]], '#8a5a33');
  line(ctx, x - 44, y + 4, x + 44, y + 4, '#6e4525', 4);
}

function drawMarket(ctx, changed) {
  skyGradient(ctx, [[0, '#171344'], [0.45, '#2b2064'], [0.75, '#4a2a6e'], [1, '#5d3468']]);
  starField(ctx, 1101, 90, 210);

  // Moon (difference: full on the left, crescent on the right).
  circle(ctx, 502, 66, 44, 'rgba(255,236,190,0.16)');
  circle(ctx, 502, 66, 30, '#ffeec2');
  circle(ctx, 492, 56, 6, 'rgba(214,188,140,0.55)');
  circle(ctx, 514, 78, 4.5, 'rgba(214,188,140,0.55)');
  circle(ctx, 506, 48, 3.5, 'rgba(214,188,140,0.5)');
  if (changed) circle(ctx, 520, 56, 27, '#221a58');

  // Distant rooftops.
  polygon(ctx, [[0, 218], [60, 178], [130, 218], [130, 300], [0, 300]], '#241b52');
  polygon(ctx, [[110, 226], [210, 182], [310, 226], [310, 300], [110, 300]], '#1f1849');
  polygon(ctx, [[300, 220], [400, 176], [500, 220], [500, 300], [300, 300]], '#261d57');
  polygon(ctx, [[470, 224], [545, 188], [592, 214], [592, 300], [470, 300]], '#20184a');
  roundRect(ctx, 168, 168, 16, 34, 2, '#1a1440');
  roundRect(ctx, 428, 162, 16, 34, 2, '#1a1440');
  ellipse(ctx, 176, 158, 12, 7, 'rgba(220,220,240,0.28)');
  ellipse(ctx, 188, 146, 15, 8, 'rgba(220,220,240,0.2)');
  ellipse(ctx, 436, 152, 12, 7, 'rgba(220,220,240,0.25)');

  // Building windows; one lit window goes dark in the changed panel.
  const rand = seededRandom(4242);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 9; col++) {
      const x = 26 + col * 62;
      const y = 232 + row * 44;
      if (col === 1 && row === 0) continue; // the difference window, drawn below
      marketWindow(ctx, x, y, rand() > 0.42);
    }
  }
  marketWindow(ctx, 88, 232, !changed);

  // Strings of bulbs and hanging lanterns.
  bulbString(ctx, -6, 84, 300, 58, 34, 11, ['#ffd166', '#ff8fa3', '#7fe0d4', '#ffb35c']);
  bulbString(ctx, 292, 58, 598, 92, 36, 11, ['#7fe0d4', '#ffd166', '#ff8fa3', '#c3a6ff']);
  bulbString(ctx, -6, 168, 250, 140, 26, 9, ['#ffb35c', '#ffd166', '#ff8fa3']);
  bulbString(ctx, 340, 140, 598, 172, 26, 9, ['#ff8fa3', '#7fe0d4', '#ffd166']);
  line(ctx, 128, 96, 128, 122, 'rgba(16,12,38,0.9)', 2.5);
  lantern(ctx, 128, 158, 34, changed ? '#1fb6a6' : '#e8483f'); // difference: lantern colour
  line(ctx, 262, 82, 262, 104, 'rgba(16,12,38,0.9)', 2);
  lantern(ctx, 262, 128, 22, '#f4a259');
  line(ctx, 372, 108, 372, 128, 'rgba(16,12,38,0.9)', 2);
  lantern(ctx, 372, 150, 20, '#c86dd7');
  line(ctx, 540, 128, 540, 148, 'rgba(16,12,38,0.9)', 2);
  lantern(ctx, 540, 172, 21, '#ffd166');
  if (changed) { // difference: an extra small lantern joins the string
    line(ctx, 438, 92, 438, 112, 'rgba(16,12,38,0.9)', 2);
    lantern(ctx, 438, 132, 18, '#ff8fa3');
  }

  // Market stalls.
  // Left stall — fruit.
  awning(ctx, 14, 318, 176, '#c73e54', '#f6e3c5');
  roundRect(ctx, 24, 352, 156, 96, 4, '#3a2560');
  fruitPile(ctx, 72, 414, changed ? '#7fb069' : '#f28c38', 'rgba(255,255,255,0.5)'); // difference: fruit colour
  fruitPile(ctx, 140, 414, '#b23a6d', 'rgba(255,255,255,0.45)');
  roundRect(ctx, 16, 440, 172, 14, 3, '#6e4525');
  line(ctx, 30, 454, 30, 486, '#54341c', 6);
  line(ctx, 174, 454, 174, 486, '#54341c', 6);

  // Centre stall — jars and lanterns for sale; a cat sits on its awning.
  awning(ctx, 206, 306, 196, '#1f7a8c', '#f6e3c5');
  roundRect(ctx, 216, 340, 176, 104, 4, '#33235c');
  for (let i = 0; i < 5; i++) {
    const jx = 240 + i * 34;
    roundRect(ctx, jx - 11, 392, 22, 34, 7, ['#e8b44a', '#c86dd7', '#4ecdc4', '#ff8fa3', '#a3d97e'][i]);
    roundRect(ctx, jx - 7, 384, 14, 10, 3, '#7a4a21');
    circle(ctx, jx - 4, 402, 3.5, 'rgba(255,255,255,0.55)');
  }
  lantern(ctx, 244, 362, 13, '#ffd166', false);
  lantern(ctx, 304, 362, 13, '#ff8fa3', false);
  lantern(ctx, 364, 362, 13, '#7fe0d4', false);
  roundRect(ctx, 208, 442, 192, 14, 3, '#6e4525');
  line(ctx, 222, 456, 222, 488, '#54341c', 6);
  line(ctx, 386, 456, 386, 488, '#54341c', 6);
  if (!changed) cat(ctx, 352, 292, 1.05); // difference: the cat is gone

  // Right stall — fabrics, with a star sign.
  awning(ctx, 424, 318, 158, '#7b4ba8', '#f6e3c5');
  roundRect(ctx, 434, 352, 138, 96, 4, '#3a2560');
  const fabrics = ['#e8483f', '#f4a259', '#ffd166', '#4ecdc4', '#5b8e7d'];
  fabrics.forEach((colour, i) => {
    const fx = 452 + i * 25;
    polygon(ctx, [[fx, 360], [fx + 18, 360], [fx + 14, 424], [fx + 4, 424]], colour);
    line(ctx, fx + 9, 362, fx + 9, 420, 'rgba(0,0,0,0.18)', 2);
  });
  roundRect(ctx, 420, 440, 166, 14, 3, '#6e4525');
  line(ctx, 434, 454, 434, 486, '#54341c', 6);
  line(ctx, 572, 454, 572, 486, '#54341c', 6);
  // Hanging sign; its painted star vanishes in the changed panel.
  line(ctx, 503, 300, 503, 318, 'rgba(16,12,38,0.9)', 2.5);
  roundRect(ctx, 472, 318, 62, 44, 8, '#4a2c14');
  roundRect(ctx, 477, 323, 52, 34, 6, '#6e4525');
  if (!changed) star(ctx, 503, 340, 14, '#ffd166');

  // Shoppers and street detail.
  shopper(ctx, 196, 452, 0.92, '#31556e', '#c73e54');
  shopper(ctx, 414, 458, 0.85, '#5d3468', '#ffd166');
  roundRect(ctx, 96, 466, 34, 26, 3, '#8a5a33');
  line(ctx, 96, 479, 130, 479, '#6e4525', 3);
  circle(ctx, 104, 464, 8, '#f28c38');
  circle(ctx, 120, 462, 8, '#e8483f');

  // Cobbles and puddle light.
  ctx.fillStyle = '#241a4a';
  ctx.fillRect(0, 486, PANEL_W, PANEL_H - 486);
  const cobble = seededRandom(777);
  for (let i = 0; i < 46; i++) {
    ellipse(ctx, cobble() * PANEL_W, 490 + cobble() * 18, 13 + cobble() * 12, 4.5, 'rgba(150,140,210,0.16)');
  }
  ellipse(ctx, 150, 500, 62, 6, 'rgba(255,170,90,0.22)');
  ellipse(ctx, 430, 502, 74, 6, 'rgba(140,220,215,0.18)');
}

/* ------------------------------------------------------------------ */
/* Scene 2 — The Dusk Harbour                                          */
/* ------------------------------------------------------------------ */

function boat(ctx, x, y, s, hull, sail, patch) {
  line(ctx, x, y - 118 * s, x, y - 6 * s, '#4a2c14', 4 * s);
  polygon(ctx, [[x + 5 * s, y - 114 * s], [x + 5 * s, y - 16 * s], [x + 62 * s, y - 16 * s]], sail);
  polygon(ctx, [[x - 5 * s, y - 104 * s], [x - 5 * s, y - 16 * s], [x - 48 * s, y - 16 * s]], '#f2e3c9');
  if (patch) {
    roundRect(ctx, x + 22 * s, y - 58 * s, 20 * s, 20 * s, 2, '#c73e54');
    line(ctx, x + 22 * s, y - 48 * s, x + 42 * s, y - 48 * s, 'rgba(255,255,255,0.6)', 1.6 * s);
  }
  polygon(ctx, [[x - 58 * s, y], [x + 70 * s, y], [x + 48 * s, y + 26 * s], [x - 36 * s, y + 26 * s]], hull);
  line(ctx, x - 58 * s, y + 2 * s, x + 70 * s, y + 2 * s, 'rgba(255,255,255,0.35)', 3 * s);
  circle(ctx, x - 18 * s, y + 13 * s, 5 * s, '#ffd98a');
  circle(ctx, x + 8 * s, y + 13 * s, 5 * s, '#ffd98a');
  circle(ctx, x + 34 * s, y + 13 * s, 5 * s, '#171233');
  ellipse(ctx, x + 4 * s, y + 34 * s, 62 * s, 6 * s, 'rgba(255,190,120,0.25)');
}

function barrel(ctx, x, y, band) {
  roundRect(ctx, x - 17, y - 34, 34, 44, 9, '#8a5a33');
  ellipse(ctx, x, y - 34, 17, 6, '#a9713f');
  roundRect(ctx, x - 17, y - 24, 34, 7, 2, band);
  roundRect(ctx, x - 17, y - 4, 34, 7, 2, band);
  line(ctx, x - 8, y - 32, x - 8, y + 8, 'rgba(60,36,16,0.5)', 2);
  line(ctx, x + 8, y - 32, x + 8, y + 8, 'rgba(60,36,16,0.5)', 2);
}

function drawHarbour(ctx, changed) {
  skyGradient(ctx, [[0, '#2c2a63'], [0.34, '#7a4470'], [0.55, '#d96f4e'], [0.64, '#f2a65a'], [1, '#274b63']]);
  starField(ctx, 2202, 46, 130);
  // Low sun with a cloud band.
  circle(ctx, 300, 286, 74, 'rgba(255,180,90,0.28)');
  circle(ctx, 300, 286, 46, '#ffd9a0');
  ellipse(ctx, 252, 120, 74, 17, 'rgba(70,44,96,0.75)');
  ellipse(ctx, 300, 108, 52, 15, 'rgba(70,44,96,0.75)');
  ellipse(ctx, 96, 176, 62, 14, 'rgba(90,52,104,0.7)');
  ellipse(ctx, 470, 92, 68, 15, 'rgba(60,40,92,0.75)');
  ellipse(ctx, 520, 150, 48, 12, 'rgba(90,52,104,0.65)');

  // Gulls; one is missing in the changed panel.
  if (!changed) bird(ctx, 120, 92, 1.15, '#2c2148');
  bird(ctx, 176, 66, 0.9, '#2c2148');
  bird(ctx, 404, 74, 1.0, '#2c2148');
  bird(ctx, 448, 118, 0.75, '#2c2148');
  bird(ctx, 66, 140, 0.8, '#2c2148');

  // Headland and a far boat (the far boat only sails in the changed panel).
  polygon(ctx, [[0, 318], [90, 292], [190, 318], [190, 344], [0, 344]], '#3d2b57');
  if (changed) {
    polygon(ctx, [[52, 330], [88, 330], [80, 340], [60, 340]], '#241a44');
    polygon(ctx, [[70, 330], [70, 306], [86, 330]], '#e9dcc2');
  }

  // Sea.
  const sea = ctx.createLinearGradient(0, 330, 0, PANEL_H);
  sea.addColorStop(0, '#c96a52');
  sea.addColorStop(0.25, '#5d5a7d');
  sea.addColorStop(1, '#1d3a52');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, PANEL_W, PANEL_H - 330);
  const waves = seededRandom(909);
  for (let i = 0; i < 70; i++) {
    const wy = 338 + waves() * 158;
    const wx = waves() * PANEL_W;
    const len = 14 + waves() * 34;
    const nearSun = Math.abs(wx - 300) < 90;
    line(ctx, wx, wy, wx + len, wy, nearSun ? 'rgba(255,205,130,0.55)' : 'rgba(190,220,235,0.32)', 2.2);
  }
  ellipse(ctx, 300, 352, 58, 7, 'rgba(255,205,130,0.5)');
  ellipse(ctx, 300, 392, 42, 6, 'rgba(255,205,130,0.35)');
  ellipse(ctx, 300, 436, 30, 5, 'rgba(255,205,130,0.25)');

  // Boats. The centre boat loses its sail patch; the left boat's flag changes colour.
  boat(ctx, 132, 356, 0.82, '#7a3b4f', '#f6ead2', false);
  polygon(ctx, [[132, 356 - 118 * 0.82], [160, 356 - 118 * 0.82 + 8], [132, 356 - 118 * 0.82 + 16]],
    changed ? '#7b4ba8' : '#f28c38');
  boat(ctx, 268, 386, 1.0, '#1f5f6e', '#fbf3df', !changed);
  boat(ctx, 398, 352, 0.62, '#5d3468', '#f2e3c9', false);

  // Buoy: only in the changed panel.
  if (changed) {
    polygon(ctx, [[344, 428], [368, 428], [362, 448], [350, 448]], '#e8483f');
    roundRect(ctx, 344, 436, 24, 6, 2, '#f6ead2');
    circle(ctx, 356, 420, 5, '#ffd166');
    line(ctx, 356, 420, 356, 428, '#4a2c14', 2.5);
    ellipse(ctx, 356, 452, 24, 4.5, 'rgba(255,220,170,0.4)');
  }

  // Lighthouse on its rocks; band colour and lamp window are differences.
  polygon(ctx, [[452, 512], [470, 420], [520, 392], [572, 424], [592, 512]], '#2e2450');
  polygon(ctx, [[486, 430], [512, 402], [548, 428], [540, 470], [498, 470]], '#3a2e63');
  const towerX = 516;
  polygon(ctx, [[towerX - 26, 428], [towerX + 26, 428], [towerX + 18, 196], [towerX - 18, 196]], '#f2e3c9');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(towerX - 26, 428); ctx.lineTo(towerX + 26, 428);
  ctx.lineTo(towerX + 18, 196); ctx.lineTo(towerX - 18, 196);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = changed ? '#1f7a8c' : '#c73e54';
  ctx.fillRect(towerX - 28, 238, 56, 42);
  ctx.fillRect(towerX - 28, 332, 56, 46);
  ctx.fillStyle = 'rgba(70,40,90,0.25)';
  ctx.fillRect(towerX + 8, 196, 20, 232);
  ctx.restore();
  roundRect(ctx, towerX - 9, 296, 18, 26, 8, '#ffd98a');
  roundRect(ctx, towerX - 11, 392, 22, 36, 9, '#4a2c14');
  roundRect(ctx, towerX - 30, 182, 60, 14, 4, '#33235c');
  for (let i = 0; i < 6; i++) line(ctx, towerX - 26 + i * 11, 182, towerX - 26 + i * 11, 168, '#33235c', 3);
  line(ctx, towerX - 30, 168, towerX + 30, 168, '#33235c', 3);
  roundRect(ctx, towerX - 16, 132, 32, 38, 4, changed ? '#241a44' : '#ffe6a8');
  if (!changed) {
    circle(ctx, towerX, 151, 34, 'rgba(255,220,140,0.35)');
    circle(ctx, towerX, 151, 9, '#fff3cf');
    polygon(ctx, [[towerX - 14, 140], [396, 108], [396, 196], [towerX - 14, 162]], 'rgba(255,230,160,0.13)');
  }
  polygon(ctx, [[towerX - 22, 132], [towerX + 22, 132], [towerX, 104]], '#c73e54');
  circle(ctx, towerX, 100, 5, '#ffd166');

  // Dock in the foreground with barrels, crates and a lamp post.
  polygon(ctx, [[0, 512], [0, 462], [330, 446], [392, 512]], '#4a3050');
  for (let i = 0; i < 7; i++) {
    line(ctx, 6 + i * 48, 460 - i * 2, 34 + i * 48, 512, 'rgba(20,12,34,0.45)', 3);
  }
  line(ctx, 0, 462, 330, 446, '#6e4525', 6);
  barrel(ctx, 70, 462, changed ? '#1f7a8c' : '#c73e54'); // difference: barrel band colour
  barrel(ctx, 112, 468, '#5d3468');
  roundRect(ctx, 150, 424, 46, 40, 3, '#8a5a33');
  line(ctx, 150, 444, 196, 444, '#6e4525', 3);
  line(ctx, 150, 424, 196, 464, 'rgba(110,69,37,0.7)', 3);
  roundRect(ctx, 160, 396, 38, 32, 3, '#a9713f');
  line(ctx, 160, 412, 198, 412, '#6e4525', 3);
  line(ctx, 262, 452, 262, 356, '#241a44', 6);
  line(ctx, 262, 356, 288, 356, '#241a44', 5);
  lantern(ctx, 292, 378, 15, '#ffd166');
  cat(ctx, 232, 448, 0.9, '#241a44');
  // Coiled rope and a bucket.
  ellipse(ctx, 316, 478, 24, 8, 'none');
  ctx.beginPath(); ctx.ellipse(316, 478, 24, 8, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(316, 476, 14, 5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#a98850'; ctx.lineWidth = 4; ctx.stroke();
  polygon(ctx, [[30, 486], [58, 486], [53, 508], [35, 508]], '#31556e');
}

/* ------------------------------------------------------------------ */
/* Scene 3 — The Glasshouse Garden                                     */
/* ------------------------------------------------------------------ */

function leafCluster(ctx, x, y, s, seed, colours) {
  const rand = seededRandom(seed);
  for (let i = 0; i < 16; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * 34 * s;
    ellipse(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.62,
      (15 + rand() * 13) * s, (7 + rand() * 6) * s,
      colours[i % colours.length], a);
  }
}

function flowerBed(ctx, x, y, w, seed, palette, skipBigFlower) {
  ellipse(ctx, x + w / 2, y + 16, w / 2, 30, '#2c5f43');
  const rand = seededRandom(seed);
  for (let i = 0; i < 42; i++) {
    const fx = x + rand() * w;
    const fy = y - 6 + rand() * 42;
    ellipse(ctx, fx, fy, 9, 5, i % 2 ? '#35714f' : '#2c6e49', rand() * 3);
  }
  for (let i = 0; i < 17; i++) {
    const fx = x + 12 + rand() * (w - 24);
    const fy = y - 2 + rand() * 34;
    flower(ctx, fx, fy, 6.5 + rand() * 3.5, palette[i % palette.length]);
  }
  if (!skipBigFlower) flower(ctx, x + w / 2, y + 8, 15, '#ff6b9d', '#ffe29a');
}

function drawGarden(ctx, changed) {
  skyGradient(ctx, [[0, '#bfe6dd'], [0.4, '#d9f0dc'], [0.72, '#eef6d8'], [1, '#cfe8c0']]);

  // Glasshouse panes and arches behind everything.
  ctx.strokeStyle = 'rgba(90,140,140,0.4)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(i * (PANEL_W / 6), 0);
    ctx.lineTo(i * (PANEL_W / 6), 330);
    ctx.stroke();
  }
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, i * 84);
    ctx.lineTo(PANEL_W, i * 84);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(PANEL_W / 2, 330, 292, Math.PI, Math.PI * 2);
  ctx.strokeStyle = 'rgba(70,120,120,0.55)';
  ctx.lineWidth = 6;
  ctx.stroke();
  circle(ctx, 96, 66, 40, 'rgba(255,244,190,0.55)');
  circle(ctx, 96, 66, 24, '#fff3c4');

  // Hanging plants and a hanging lantern (its colour is a difference).
  for (const [hx, seed] of [[70, 31], [196, 32], [404, 33], [540, 34]]) {
    line(ctx, hx, 0, hx, 52, 'rgba(70,90,70,0.8)', 2.5);
    leafCluster(ctx, hx, 74, 0.85, seed, ['#3d8b5f', '#2c6e49', '#57a773']);
    polygon(ctx, [[hx - 17, 58], [hx + 17, 58], [hx + 12, 82], [hx - 12, 82]], '#b56545');
  }
  line(ctx, 470, 0, 470, 78, 'rgba(70,90,70,0.8)', 2.5);
  lantern(ctx, 470, 104, 21, changed ? '#7b4ba8' : '#f4a259', false);

  // Background shrubs and small trees.
  leafCluster(ctx, 66, 268, 1.7, 51, ['#2c6e49', '#35714f', '#57a773']);
  leafCluster(ctx, 528, 262, 1.7, 52, ['#2c6e49', '#3d8b5f', '#57a773']);
  leafCluster(ctx, 176, 300, 1.25, 53, ['#35714f', '#2c6e49', '#6fbf8a']);
  leafCluster(ctx, 424, 300, 1.25, 54, ['#35714f', '#3d8b5f', '#6fbf8a']);
  line(ctx, 66, 300, 66, 356, '#6e4525', 9);
  line(ctx, 528, 296, 528, 356, '#6e4525', 9);

  // Vine with blossoms up the right side; one blossom colour is a difference.
  const vine = seededRandom(606);
  for (let i = 0; i < 15; i++) {
    const vx = 548 + Math.sin(i * 1.4) * 22;
    const vy = 150 + i * 15;
    ellipse(ctx, vx, vy, 13, 7, i % 2 ? '#3d8b5f' : '#2c6e49', vine() * 3);
    if (i % 3 === 0) flower(ctx, vx - 14, vy + 4, 7, '#ff8fa3');
  }
  flower(ctx, 520, 250, 12, changed ? '#ffd166' : '#c86dd7', '#fff3d6');

  // Ground, path and stepping tiles (one tile star is a difference).
  ctx.fillStyle = '#8fce7e';
  ctx.fillRect(0, 352, PANEL_W, PANEL_H - 352);
  const grass = seededRandom(707);
  for (let i = 0; i < 130; i++) {
    const gx = grass() * PANEL_W;
    const gy = 360 + grass() * 146;
    line(ctx, gx, gy, gx + 3, gy - 8, i % 2 ? 'rgba(44,110,73,0.5)' : 'rgba(120,190,110,0.6)', 2);
  }
  polygon(ctx, [[252, 512], [340, 512], [318, 368], [274, 368]], '#e8dcc0');
  for (let i = 0; i < 4; i++) {
    const ty = 492 - i * 34;
    const tw = 76 - i * 9;
    ellipse(ctx, 296, ty, tw / 2, 11, '#d9c9a3');
  }
  if (!changed) star(ctx, 296, 478, 10, '#b56545');

  // Fountain in the centre; a bird perches on it in the plain panel only.
  ellipse(ctx, 296, 392, 86, 20, '#7fb6c9');
  ellipse(ctx, 296, 388, 86, 20, '#a8d4e2');
  ellipse(ctx, 296, 386, 66, 14, '#c4e6ef');
  polygon(ctx, [[282, 388], [310, 388], [304, 322], [288, 322]], '#8fa8b5');
  ellipse(ctx, 296, 322, 40, 11, '#a8bfca');
  ellipse(ctx, 296, 319, 40, 11, '#c4e6ef');
  polygon(ctx, [[290, 320], [302, 320], [299, 282], [293, 282]], '#8fa8b5');
  circle(ctx, 296, 276, 10, '#a8bfca');
  ctx.strokeStyle = 'rgba(120,190,220,0.8)';
  ctx.lineWidth = 3;
  for (const dx of [-30, -16, 16, 30]) {
    ctx.beginPath();
    ctx.moveTo(296, 272);
    ctx.quadraticCurveTo(296 + dx, 292, 296 + dx * 1.5, 320);
    ctx.stroke();
  }
  for (const dx of [-52, -34, 34, 52]) {
    ctx.beginPath();
    ctx.moveTo(296, 314);
    ctx.quadraticCurveTo(296 + dx, 344, 296 + dx * 1.35, 386);
    ctx.stroke();
  }
  const drops = seededRandom(808);
  for (let i = 0; i < 22; i++) {
    circle(ctx, 250 + drops() * 92, 292 + drops() * 92, 1.8 + drops() * 1.8, 'rgba(190,230,245,0.85)');
  }
  if (!changed) {
    ellipse(ctx, 330, 306, 13, 9, '#4a90c2', -0.3);
    circle(ctx, 341, 298, 7, '#4a90c2');
    polygon(ctx, [[347, 298], [356, 301], [347, 304]], '#f4a259');
    circle(ctx, 343, 296, 1.8, '#1d1836');
    polygon(ctx, [[318, 310], [304, 318], [320, 316]], '#35709e');
  }

  // Flower beds; the big pink flower in the left bed is a difference.
  flowerBed(ctx, 18, 424, 196, 1001, ['#ff8fa3', '#ffd166', '#c86dd7', '#ffffff'], changed);
  flowerBed(ctx, 382, 424, 196, 1002, ['#ffd166', '#ff6b9d', '#7fe0d4', '#ffffff'], false);

  // Pots, bench and tools.
  pottedPlant(ctx, 84, 372, 1.0, changed ? '#1f7a8c' : '#b56545', '#3d8b5f', 71);
  pottedPlant(ctx, 508, 372, 1.0, '#b56545', '#35714f', 72);
  pottedPlant(ctx, 168, 386, 0.72, '#7b4ba8', '#57a773', 73);
  // Bench with a cushion (cushion colour is a difference).
  roundRect(ctx, 386, 384, 104, 12, 5, changed ? '#e8483f' : '#2a9d8f');
  roundRect(ctx, 386, 360, 104, 10, 5, '#8a5a33');
  roundRect(ctx, 386, 374, 104, 8, 4, '#8a5a33');
  line(ctx, 394, 396, 394, 420, '#4a2c14', 6);
  line(ctx, 482, 396, 482, 420, '#4a2c14', 6);
  line(ctx, 392, 360, 392, 396, '#4a2c14', 5);
  line(ctx, 484, 360, 484, 396, '#4a2c14', 5);

  // Watering can: only in the changed panel.
  if (changed) {
    roundRect(ctx, 446, 446, 40, 30, 6, '#4a90c2');
    polygon(ctx, [[446, 452], [424, 438], [420, 446], [444, 464]], '#35709e');
    circle(ctx, 422, 442, 7, '#8fa8b5');
    ctx.beginPath();
    ctx.arc(466, 446, 15, Math.PI, Math.PI * 2);
    ctx.strokeStyle = '#35709e'; ctx.lineWidth = 5; ctx.stroke();
    line(ctx, 486, 454, 500, 442, '#35709e', 6);
  }
  // Mushrooms: an extra one grows in the changed panel.
  for (const [mx, my, s] of [[128, 486, 1], [146, 494, 0.7]]) {
    roundRect(ctx, mx - 4 * s, my - 12 * s, 8 * s, 13 * s, 3, '#f6ead2');
    ctx.beginPath(); ctx.arc(mx, my - 11 * s, 13 * s, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#e8483f'; ctx.fill();
    circle(ctx, mx - 5 * s, my - 16 * s, 2.4 * s, '#fff3d6');
    circle(ctx, mx + 5 * s, my - 14 * s, 2 * s, '#fff3d6');
  }
  if (changed) {
    roundRect(ctx, 104, 476, 8, 13, 3, '#f6ead2');
    ctx.beginPath(); ctx.arc(108, 477, 13, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#e8483f'; ctx.fill();
    circle(ctx, 103, 472, 2.4, '#fff3d6');
    circle(ctx, 113, 474, 2, '#fff3d6');
  }

  // Butterflies; the big one's colour is a difference.
  butterfly(ctx, 120, 140, 1.15, changed ? '#4a90c2' : '#f28c38');
  butterfly(ctx, 352, 108, 0.8, '#c86dd7');
  butterfly(ctx, 214, 196, 0.65, '#ff8fa3');
  bird(ctx, 430, 168, 0.8, 'rgba(60,80,90,0.8)');
  bird(ctx, 176, 96, 0.7, 'rgba(60,80,90,0.8)');

  // String lights across the glass.
  bulbString(ctx, -4, 196, 296, 168, 22, 10, ['#ffd166', '#ff8fa3', '#7fe0d4']);
  bulbString(ctx, 296, 168, 596, 198, 22, 10, ['#7fe0d4', '#ffd166', '#c3a6ff']);
}

/* ------------------------------------------------------------------ */
/* Level table                                                         */
/* ------------------------------------------------------------------ */

export const LEVELS = [
  {
    id: 'market',
    title: 'The Lantern Market',
    subtitle: 'Seven changes hide among the stalls',
    timeSeconds: 180,
    hints: 3,
    draw: drawMarket,
    differences: [
      { id: 'moon', x: 502, y: 66, r: 40, label: 'The moon is only a crescent' },
      { id: 'lantern-colour', x: 128, y: 158, r: 42, label: 'The big lantern changed colour' },
      { id: 'extra-lantern', x: 438, y: 132, r: 38, label: 'An extra lantern joined the string' },
      { id: 'dark-window', x: 98, y: 246, r: 38, label: 'A lit window went dark' },
      { id: 'cat', x: 352, y: 288, r: 40, label: 'The rooftop cat has wandered off' },
      { id: 'sign-star', x: 503, y: 340, r: 40, label: 'The star sign lost its star' },
      { id: 'fruit', x: 72, y: 404, r: 42, label: 'Oranges became green apples' },
    ],
  },
  {
    id: 'harbour',
    title: 'The Dusk Harbour',
    subtitle: 'Eight changes before the light goes',
    timeSeconds: 210,
    hints: 3,
    draw: drawHarbour,
    differences: [
      { id: 'gull', x: 120, y: 92, r: 38, label: 'A gull has flown away' },
      { id: 'lamp', x: 516, y: 151, r: 40, label: 'The lighthouse lamp is dark' },
      { id: 'flag', x: 146, y: 266, r: 38, label: 'The little flag changed colour' },
      { id: 'sail-patch', x: 300, y: 338, r: 40, label: 'The sail patch is missing' },
      { id: 'lighthouse-band', x: 516, y: 259, r: 40, label: 'A lighthouse band changed colour' },
      { id: 'far-boat', x: 70, y: 322, r: 38, label: 'A far boat appeared' },
      { id: 'buoy', x: 356, y: 434, r: 38, label: 'A buoy bobbed up' },
      { id: 'barrel', x: 70, y: 444, r: 40, label: 'The barrel bands changed colour' },
    ],
  },
  {
    id: 'garden',
    title: 'The Glasshouse Garden',
    subtitle: 'Ten small changes in the green',
    timeSeconds: 240,
    hints: 3,
    draw: drawGarden,
    differences: [
      { id: 'butterfly', x: 120, y: 140, r: 40, label: 'The butterfly changed colour' },
      { id: 'hanging-lantern', x: 470, y: 104, r: 38, label: 'The hanging lantern changed colour' },
      { id: 'vine-flower', x: 520, y: 250, r: 38, label: 'A vine blossom changed colour' },
      { id: 'fountain-bird', x: 334, y: 304, r: 38, label: 'The fountain bird flew off' },
      { id: 'pot', x: 84, y: 366, r: 40, label: 'A plant pot changed colour' },
      { id: 'cushion', x: 438, y: 390, r: 40, label: 'The bench cushion changed colour' },
      { id: 'big-flower', x: 116, y: 432, r: 40, label: 'The big pink flower is gone' },
      { id: 'watering-can', x: 460, y: 458, r: 40, label: 'A watering can appeared' },
      { id: 'mushroom', x: 108, y: 480, r: 36, label: 'An extra mushroom grew' },
      { id: 'tile-star', x: 296, y: 478, r: 36, label: 'The path tile lost its star' },
    ],
  },
];
