// HUD and overlay screens for Twin Lanterns: the big remaining counter,
// timer bar, score, progress dots, buttons, and the menu / pause / help /
// level-cleared overlays. Layout constants live here so input handling in
// main.js clicks exactly what is drawn.

import { PANEL_W, PANEL_H, circle, roundRect, lantern, star } from './drawing.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_Y = 108;
export const PANEL_LEFT_X = 32;
export const PANEL_RIGHT_X = VIEW_W - 32 - PANEL_W; // 656

export const BUTTONS = [
  { id: 'hint', label: 'Hint', key: 'H', x: 806, y: 648, w: 104, h: 46 },
  { id: 'pause', label: 'Pause', key: 'P', x: 922, y: 648, w: 104, h: 46 },
  { id: 'mute', label: 'Sound', key: 'M', x: 1038, y: 648, w: 104, h: 46 },
  { id: 'help', label: 'Help', key: '?', x: 1154, y: 648, w: 94, h: 46 },
];

export const MENU_CARDS = [0, 1, 2].map((i) => ({ level: i, x: 190 + i * 310, y: 356, w: 280, h: 128 }));
export const START_BUTTON = { x: 420, y: 540, w: 440, h: 62 };
export const NEXT_BUTTON = { x: 490, y: 486, w: 300, h: 60 };

function text(ctx, value, x, y, font, fill, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Night-sky backdrop behind the panels, with drifting lantern glows. */
export function drawBackdrop(ctx, nowSeconds) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#141038');
  g.addColorStop(0.6, '#1d1750');
  g.addColorStop(1, '#120e33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % VIEW_W;
    const y = (i * 97) % 120;
    const twinkle = 0.35 + 0.4 * Math.abs(Math.sin(nowSeconds * 1.3 + i));
    circle(ctx, x, y, 1.4, `rgba(255,240,205,${twinkle})`);
  }
  lantern(ctx, 52, 52, 20, '#e8483f');
  lantern(ctx, VIEW_W - 52, 52, 20, '#f4a259');
}

/** Top bar: scene name, the huge remaining counter, timer and score. */
export function drawTopBar(ctx, state, nowSeconds) {
  const level = state.level;
  const remaining = level.differences.length - state.found.size;

  text(ctx, 'TWIN LANTERNS', 96, 34, 'bold 27px Georgia, serif', '#ffd166');
  text(ctx, `${state.levelIndex + 1}. ${level.title}`, 96, 66, '19px Georgia, serif', '#cfc7f2');

  // The counter: the single most important number in the frame.
  const pulse = state.counterPulse > 0 ? 1 + Math.sin(state.counterPulse * Math.PI) * 0.09 : 1;
  ctx.save();
  ctx.translate(VIEW_W / 2, 50);
  ctx.scale(pulse, pulse);
  roundRect(ctx, -168, -40, 336, 80, 40, 'rgba(20,14,52,0.92)');
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-168, -40, 336, 80, 40);
  ctx.stroke();
  text(ctx, `${remaining} LEFT`, 0, -8, 'bold 47px Georgia, serif', '#ffffff', 'center');
  text(ctx, `FOUND ${state.found.size} OF ${level.differences.length}`, 0, 26,
    'bold 16px Georgia, serif', '#7fe0d4', 'center');
  ctx.restore();

  // Timer + score on the right.
  const lowTime = state.timeLeft <= 30 && state.mode === 'playing';
  const timerColour = lowTime && Math.sin(nowSeconds * 8) > 0 ? '#ff6b5e' : '#ffffff';
  text(ctx, formatTime(state.timeLeft), VIEW_W - 250, 36, 'bold 36px Georgia, serif', timerColour, 'right');
  text(ctx, 'TIME', VIEW_W - 250, 68, 'bold 13px Georgia, serif', '#9d94d8', 'right');
  text(ctx, String(state.score), VIEW_W - 96, 36, 'bold 36px Georgia, serif', '#ffd166', 'right');
  text(ctx, 'SCORE', VIEW_W - 96, 68, 'bold 13px Georgia, serif', '#9d94d8', 'right');

  // Timer bar: time pressure you can feel without reading numbers.
  const fraction = Math.max(0, state.timeLeft / level.timeSeconds);
  roundRect(ctx, 32, 92, VIEW_W - 64, 8, 4, 'rgba(255,255,255,0.14)');
  const barColour = fraction > 0.35 ? '#2a9d8f' : fraction > 0.16 ? '#f4a259' : '#e8483f';
  if (fraction > 0) roundRect(ctx, 32, 92, (VIEW_W - 64) * fraction, 8, 4, barColour);
}

/** Bottom bar: progress dots, message line and the four buttons. */
export function drawBottomBar(ctx, state) {
  const level = state.level;
  const total = level.differences.length;
  const dotGap = 34;
  const startX = 64;
  for (let i = 0; i < total; i++) {
    const x = startX + i * dotGap;
    const done = i < state.found.size;
    circle(ctx, x, 664, 12, done ? '#2a9d8f' : 'rgba(255,255,255,0.13)');
    ctx.beginPath();
    ctx.arc(x, 664, 12, 0, Math.PI * 2);
    ctx.strokeStyle = done ? '#7fe0d4' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (done) star(ctx, x, 664, 7, '#ffffff');
    else text(ctx, '?', x, 665, 'bold 14px Georgia, serif', 'rgba(255,255,255,0.65)', 'center');
  }
  text(ctx, state.message, 64, 700, 'italic 18px Georgia, serif', '#e6defc');

  for (const button of BUTTONS) {
    const disabled = button.id === 'hint' && (state.hintsLeft <= 0 || state.mode !== 'playing');
    roundRect(ctx, button.x, button.y, button.w, button.h, 12,
      disabled ? 'rgba(70,62,110,0.6)' : 'rgba(38,30,86,0.95)');
    ctx.strokeStyle = disabled ? 'rgba(255,255,255,0.2)' : 'rgba(255,209,102,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(button.x, button.y, button.w, button.h, 12);
    ctx.stroke();
    const label = button.id === 'hint' ? `Hint ×${state.hintsLeft}`
      : button.id === 'mute' ? (state.muted ? 'Muted' : 'Sound')
      : button.id === 'pause' ? (state.mode === 'paused' ? 'Resume' : 'Pause')
      : button.label;
    text(ctx, label, button.x + button.w / 2, button.y + 17, 'bold 17px Georgia, serif',
      disabled ? 'rgba(255,255,255,0.45)' : '#ffffff', 'center');
    text(ctx, button.key, button.x + button.w / 2, button.y + 36, '12px Georgia, serif',
      'rgba(207,199,242,0.8)', 'center');
  }
}

/** Wooden frame + label around one picture panel. */
export function drawPanelFrame(ctx, x, label, highlight) {
  roundRect(ctx, x - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 16, '#4a2c14');
  roundRect(ctx, x - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 16, 'rgba(255,190,110,0.08)');
  if (highlight) {
    ctx.strokeStyle = 'rgba(255,209,102,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 7, PANEL_Y - 7, PANEL_W + 14, PANEL_H + 14, 16);
    ctx.stroke();
  }
  // Label tab.
  const w = ctx.measureText(label).width;
  roundRect(ctx, x + 14, PANEL_Y + 12, Math.max(118, w + 44), 32, 16, 'rgba(16,12,44,0.82)');
  text(ctx, label, x + 32, PANEL_Y + 29, 'bold 16px Georgia, serif', '#ffd166');
}

function dim(ctx, alpha = 0.72) {
  ctx.fillStyle = `rgba(10,8,32,${alpha})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function panelCard(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 22, 'rgba(26,20,66,0.97)');
  ctx.strokeStyle = 'rgba(255,209,102,0.8)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.stroke();
}

export function drawBigButton(ctx, rect, label) {
  const g = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
  g.addColorStop(0, '#ffb35c');
  g.addColorStop(1, '#e8734a');
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 16);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 'bold 26px Georgia, serif', '#33190a', 'center');
}

/** Title screen with the three scene cards. */
export function drawMenu(ctx, state, levels, nowSeconds) {
  dim(ctx, 0.62);
  lantern(ctx, 196, 132 + Math.sin(nowSeconds * 1.6) * 6, 30, '#e8483f');
  lantern(ctx, 1084, 132 + Math.cos(nowSeconds * 1.4) * 6, 30, '#1fb6a6');
  lantern(ctx, 292, 84 + Math.cos(nowSeconds * 1.9) * 5, 19, '#ffd166');
  lantern(ctx, 988, 84 + Math.sin(nowSeconds * 1.8) * 5, 19, '#c86dd7');
  text(ctx, 'TWIN LANTERNS', VIEW_W / 2, 138, 'bold 72px Georgia, serif', '#ffd166', 'center');
  text(ctx, 'A spot-the-difference hunt in three hand-drawn scenes', VIEW_W / 2, 192,
    'italic 24px Georgia, serif', '#e6defc', 'center');
  text(ctx, 'Two pictures look the same. They are not. Click every difference — in either picture —',
    VIEW_W / 2, 244, '20px Georgia, serif', '#cfc7f2', 'center');
  text(ctx, 'before the lanterns burn down. Wrong clicks cost 5 seconds. Hints show an area, never the answer.',
    VIEW_W / 2, 274, '20px Georgia, serif', '#cfc7f2', 'center');

  levels.forEach((level, i) => {
    const card = MENU_CARDS[i];
    const selected = state.levelIndex === i;
    roundRect(ctx, card.x, card.y, card.w, card.h, 18,
      selected ? 'rgba(64,48,128,0.97)' : 'rgba(30,24,74,0.92)');
    ctx.strokeStyle = selected ? '#ffd166' : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = selected ? 3.5 : 2;
    ctx.beginPath();
    ctx.roundRect(card.x, card.y, card.w, card.h, 18);
    ctx.stroke();
    text(ctx, `SCENE ${i + 1}`, card.x + card.w / 2, card.y + 26, 'bold 14px Georgia, serif', '#7fe0d4', 'center');
    text(ctx, level.title, card.x + card.w / 2, card.y + 56, 'bold 24px Georgia, serif', '#ffffff', 'center');
    text(ctx, `${level.differences.length} differences · ${formatTime(level.timeSeconds)}`,
      card.x + card.w / 2, card.y + 90, '18px Georgia, serif', '#cfc7f2', 'center');
    if (state.best[i]) {
      text(ctx, `best ${state.best[i]}`, card.x + card.w / 2, card.y + 114,
        'italic 15px Georgia, serif', '#ffd166', 'center');
    }
  });

  drawBigButton(ctx, START_BUTTON, `Start — ${levels[state.levelIndex].title}`);
  text(ctx, 'Keys: 1–3 choose scene · Enter start · H hint · P pause · M mute · R restart',
    VIEW_W / 2, 648, '16px Georgia, serif', 'rgba(207,199,242,0.85)', 'center');
}

export function drawPause(ctx) {
  dim(ctx, 0.66);
  panelCard(ctx, 440, 240, 400, 220);
  text(ctx, 'Paused', VIEW_W / 2, 310, 'bold 48px Georgia, serif', '#ffd166', 'center');
  text(ctx, 'The lanterns wait for you.', VIEW_W / 2, 362, 'italic 20px Georgia, serif', '#e6defc', 'center');
  text(ctx, 'Press P or click Resume', VIEW_W / 2, 408, '18px Georgia, serif', '#cfc7f2', 'center');
}

export function drawHelp(ctx) {
  dim(ctx, 0.7);
  panelCard(ctx, 340, 150, 600, 420);
  text(ctx, 'How to play', VIEW_W / 2, 202, 'bold 40px Georgia, serif', '#ffd166', 'center');
  const lines = [
    'Study the two pictures side by side.',
    'Click a difference in EITHER picture to mark it in both.',
    'The big counter shows how many are left to find.',
    'Wrong click: −5 seconds and your combo resets.',
    'Quick finds in a row build a combo worth more points.',
    'Hint (H): a dashed ring shows the area of one difference.',
    'Clear all three scenes for the full lantern festival.',
    '',
    'H hint · P pause · M mute · R restart · Enter confirm',
  ];
  lines.forEach((lineText, i) => {
    text(ctx, lineText, VIEW_W / 2, 252 + i * 34, '19px Georgia, serif', '#e6defc', 'center');
  });
  text(ctx, 'Click anywhere or press ? to close', VIEW_W / 2, 536, 'italic 16px Georgia, serif', '#9d94d8', 'center');
}

/** Level-cleared / time-up / festival-complete card. */
export function drawEndCard(ctx, state) {
  dim(ctx, 0.55);
  panelCard(ctx, 370, 170, 540, 410);
  const cleared = state.mode === 'cleared' || state.mode === 'festival';
  const title = state.mode === 'festival' ? 'Lantern Festival!'
    : cleared ? 'Scene Cleared!' : 'The Lanterns Dimmed';
  text(ctx, title, VIEW_W / 2, 232, 'bold 46px Georgia, serif', cleared ? '#ffd166' : '#ff8fa3', 'center');
  if (cleared) {
    for (let i = 0; i < 7; i++) {
      star(ctx, 470 + i * 57, 282, 13, ['#ffd166', '#ff8fa3', '#7fe0d4'][i % 3], i * 0.4);
    }
  }
  const remaining = state.level.differences.length - state.found.size;
  const lines = cleared
    ? [
        `All ${state.level.differences.length} differences found`,
        `Time bonus +${state.lastTimeBonus}`,
        `Score ${state.score}`,
      ]
    : [
        `${remaining} difference${remaining === 1 ? '' : 's'} stayed hidden`,
        `Found ${state.found.size} of ${state.level.differences.length}`,
        `Score ${state.score}`,
      ];
  lines.forEach((lineText, i) => {
    text(ctx, lineText, VIEW_W / 2, 332 + i * 38, i === 2 ? 'bold 28px Georgia, serif' : '21px Georgia, serif',
      i === 2 ? '#ffd166' : '#e6defc', 'center');
  });
  const label = state.mode === 'festival' ? 'Play Again'
    : state.mode === 'cleared' ? 'Next Scene' : 'Try Again';
  drawBigButton(ctx, NEXT_BUTTON, label);
}
