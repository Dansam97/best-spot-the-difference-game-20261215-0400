// Twin Lanterns — game entry point: state, input, timer, scoring and the
// render loop. Scenes live in scenes.js, drawing primitives in drawing.js,
// markers in markers.js, HUD/overlays in hud.js and sound in audio.js.

import { LEVELS } from './scenes.js';
import { PANEL_W, PANEL_H } from './drawing.js';
import {
  VIEW_W, VIEW_H, PANEL_Y, PANEL_LEFT_X, PANEL_RIGHT_X, BUTTONS,
  MENU_CARDS, START_BUTTON, NEXT_BUTTON,
  drawBackdrop, drawTopBar, drawBottomBar, drawPanelFrame,
  drawMenu, drawPause, drawHelp, drawEndCard,
} from './hud.js';
import {
  drawFoundMarker, drawHintRing, drawMissRipple,
  makeSparkles, updateAndDrawSparkles, drawScoreFloater,
} from './markers.js';
import { LanternAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const audio = new LanternAudio();

const state = {
  mode: 'menu', // menu | playing | paused | help | cleared | timeup | festival
  helpReturn: 'menu',
  levelIndex: 0,
  level: LEVELS[0],
  found: new Set(),
  foundAt: new Map(),
  timeLeft: LEVELS[0].timeSeconds,
  score: 0,
  sceneStartScore: 0,
  combo: 0,
  lastFindAt: -Infinity,
  hintsLeft: LEVELS[0].hints,
  hint: null, // {x, y, until}
  message: 'Click a difference in either picture.',
  muted: false,
  counterPulse: 0,
  lastTimeBonus: 0,
  best: loadBest(),
  frozen: false,
};

let sparkles = [];
let ripples = []; // {panelX, x, y, age}
let floaters = []; // {x, y, text, colour, age} in view coords
let mouse = { x: -1, y: -1 };
let elapsed = 0;

function loadBest() {
  try {
    return JSON.parse(window.localStorage.getItem('twin-lanterns-best') || '[0,0,0]');
  } catch {
    return [0, 0, 0];
  }
}

function saveBest() {
  try {
    window.localStorage.setItem('twin-lanterns-best', JSON.stringify(state.best));
  } catch { /* private mode: best scores simply do not persist */ }
}

function announce(message) {
  state.message = message;
  statusLine.textContent = message;
}

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.found = new Set();
  state.foundAt = new Map();
  state.timeLeft = state.level.timeSeconds;
  state.hintsLeft = state.level.hints;
  state.hint = null;
  state.combo = 0;
  state.lastFindAt = -Infinity;
  if (!keepScore) state.score = 0;
  state.sceneStartScore = state.score;
  sparkles = [];
  ripples = [];
  floaters = [];
  state.mode = 'playing';
  announce(`${state.level.title}: find ${state.level.differences.length} differences.`);
  audio.unlock();
  audio.startAmbient();
}

function remainingCount() {
  return state.level.differences.length - state.found.size;
}

function onFound(diff, panelX) {
  state.found.add(diff.id);
  state.foundAt.set(diff.id, elapsed);
  state.counterPulse = 1;
  state.combo = elapsed - state.lastFindAt <= 6 ? state.combo + 1 : 1;
  state.lastFindAt = elapsed;
  const points = 100 + 25 * (state.combo - 1);
  state.score += points;
  audio.found(state.combo);
  sparkles.push(...makeSparkles(diff.x, diff.y));
  floaters.push({
    x: panelX + diff.x, y: PANEL_Y + diff.y - diff.r - 8,
    text: state.combo > 1 ? `+${points}  combo ×${state.combo}` : `+${points}`,
    colour: '#ffd166', age: 0,
  });
  if (state.hint && state.hint.id === diff.id) state.hint = null;
  const left = remainingCount();
  if (left === 0) {
    state.lastTimeBonus = Math.ceil(state.timeLeft) * 5;
    state.score += state.lastTimeBonus;
    const sceneScore = state.score - state.sceneStartScore;
    if (sceneScore > (state.best[state.levelIndex] || 0)) {
      state.best[state.levelIndex] = sceneScore;
      saveBest();
    }
    state.mode = state.levelIndex === LEVELS.length - 1 ? 'festival' : 'cleared';
    audio.cleared();
    audio.stopAmbient();
    announce(`Scene cleared! ${diff.label}. Time bonus +${state.lastTimeBonus}.`);
  } else {
    announce(`${diff.label}. ${left} left.`);
  }
}

function onMiss(panelX, localX, localY) {
  state.combo = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  ripples.push({ panelX, x: localX, y: localY, age: 0 });
  floaters.push({
    x: panelX + localX, y: PANEL_Y + localY - 18,
    text: '−5s', colour: '#ff8a7a', age: 0,
  });
  audio.miss();
  announce('Not a difference — 5 seconds lost.');
  if (state.timeLeft <= 0) endByTime();
}

function endByTime() {
  state.mode = 'timeup';
  audio.timeUp();
  audio.stopAmbient();
  announce(`Time up. ${remainingCount()} differences stayed hidden.`);
}

function useHint() {
  if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = state.level.differences.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return;
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  // Offset the ring centre so the hint shows an area, not the exact answer.
  const angle = Math.random() * Math.PI * 2;
  const offset = 26 + Math.random() * 22;
  state.hint = {
    id: target.id,
    x: Math.min(PANEL_W - 40, Math.max(40, target.x + Math.cos(angle) * offset)),
    y: Math.min(PANEL_H - 40, Math.max(40, target.y + Math.sin(angle) * offset)),
    until: elapsed + 2.6,
  };
  state.hintsLeft--;
  state.score = Math.max(0, state.score - 50);
  audio.hint();
  announce('A hint glows on both pictures. −50 points.');
}

function panelAt(viewX, viewY) {
  if (viewY < PANEL_Y || viewY > PANEL_Y + PANEL_H) return null;
  if (viewX >= PANEL_LEFT_X && viewX <= PANEL_LEFT_X + PANEL_W) return PANEL_LEFT_X;
  if (viewX >= PANEL_RIGHT_X && viewX <= PANEL_RIGHT_X + PANEL_W) return PANEL_RIGHT_X;
  return null;
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function handleClick(viewX, viewY) {
  audio.unlock();

  if (state.mode === 'help') {
    state.mode = state.helpReturn;
    return;
  }

  // Bottom buttons work in most modes.
  for (const button of BUTTONS) {
    if (!inside(button, viewX, viewY)) continue;
    audio.click();
    if (button.id === 'hint') useHint();
    else if (button.id === 'pause') togglePause();
    else if (button.id === 'mute') state.muted = audio.toggleMute();
    else if (button.id === 'help') openHelp();
    return;
  }

  if (state.mode === 'menu') {
    for (const card of MENU_CARDS) {
      if (inside(card, viewX, viewY)) {
        state.levelIndex = card.level;
        state.level = LEVELS[card.level];
        state.timeLeft = state.level.timeSeconds;
        state.found = new Set();
        audio.click();
        return;
      }
    }
    if (inside(START_BUTTON, viewX, viewY)) startLevel(state.levelIndex, false);
    return;
  }

  if (state.mode === 'cleared' || state.mode === 'timeup' || state.mode === 'festival') {
    if (inside(NEXT_BUTTON, viewX, viewY)) {
      if (state.mode === 'cleared') startLevel(state.levelIndex + 1, true);
      else if (state.mode === 'festival') startLevel(0, false);
      else startLevel(state.levelIndex, false);
    }
    return;
  }

  if (state.mode !== 'playing') return;

  const panelX = panelAt(viewX, viewY);
  if (panelX === null) return;
  const localX = viewX - panelX;
  const localY = viewY - PANEL_Y;

  // Nearest unfound difference within its click radius wins.
  let best = null;
  let bestDistance = Infinity;
  for (const diff of state.level.differences) {
    if (state.found.has(diff.id)) continue;
    const distance = Math.hypot(localX - diff.x, localY - diff.y);
    if (distance <= diff.r && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  if (best) {
    onFound(best, panelX);
    return;
  }
  const already = state.level.differences.some(
    (d) => state.found.has(d.id) && Math.hypot(localX - d.x, localY - d.y) <= d.r);
  if (already) {
    announce('That one is already marked. Keep hunting.');
    return;
  }
  onMiss(panelX, localX, localY);
}

function togglePause() {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    audio.stopAmbient();
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
    audio.startAmbient();
  }
}

function openHelp() {
  if (state.mode === 'help') return;
  state.helpReturn = state.mode;
  state.mode = 'help';
}

function viewCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const { x, y } = viewCoords(event);
  handleClick(x, y);
});
canvas.addEventListener('pointermove', (event) => {
  mouse = viewCoords(event);
});
canvas.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { audio.unlock(); useHint(); }
  else if (key === 'p' || key === 'escape') togglePause();
  else if (key === 'm') { audio.unlock(); state.muted = audio.toggleMute(); }
  else if (key === '?') openHelp();
  else if (key === 'r' && state.mode !== 'menu') startLevel(state.levelIndex, false);
  else if (key >= '1' && key <= '3' && state.mode === 'menu') {
    state.levelIndex = Number(key) - 1;
    state.level = LEVELS[state.levelIndex];
    state.timeLeft = state.level.timeSeconds;
    state.found = new Set();
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    audio.unlock();
    if (state.mode === 'menu') startLevel(state.levelIndex, false);
    else if (state.mode === 'cleared') startLevel(state.levelIndex + 1, true);
    else if (state.mode === 'festival') startLevel(0, false);
    else if (state.mode === 'timeup') startLevel(state.levelIndex, false);
    else if (state.mode === 'paused') togglePause();
    else if (state.mode === 'help') state.mode = state.helpReturn;
  }
});

/* ---------------- rendering ---------------- */

function drawPanel(panelX, changed, label) {
  const hovered = panelAt(mouse.x, mouse.y) === panelX && state.mode === 'playing';
  drawPanelFrame(ctx, panelX, label, hovered);
  ctx.save();
  ctx.translate(panelX, PANEL_Y);
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL_W, PANEL_H, 10);
  ctx.clip();
  state.level.draw(ctx, changed);
  if (state.hint && elapsed < state.hint.until) {
    drawHintRing(ctx, state.hint.x, state.hint.y, elapsed);
  }
  for (const diff of state.level.differences) {
    if (!state.found.has(diff.id)) continue;
    drawFoundMarker(ctx, diff.x, diff.y, Math.min(diff.r, 36),
      elapsed - (state.foundAt.get(diff.id) ?? 0), elapsed);
  }
  for (const ripple of ripples) {
    if (ripple.panelX === panelX) drawMissRipple(ctx, ripple.x, ripple.y, ripple.age);
  }
  // Magnifier ring under the cursor so players can aim a click precisely;
  // mirrored faintly on the twin panel to help compare the same spot.
  if (state.mode === 'playing' && panelAt(mouse.x, mouse.y) !== null) {
    const hoverPanel = panelAt(mouse.x, mouse.y);
    const localX = mouse.x - hoverPanel;
    const localY = mouse.y - PANEL_Y;
    ctx.beginPath();
    ctx.arc(localX, localY, 17, 0, Math.PI * 2);
    ctx.strokeStyle = panelX === hoverPanel
      ? 'rgba(255,255,255,0.9)' : 'rgba(255,209,102,0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(localX, localY, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
  }
  sparkles = updateAndDrawSparkles(ctx, sparkles, 0); // drawn in both panels; aged in update()
  ctx.restore();
}

function render() {
  drawBackdrop(ctx, elapsed);
  // The menu shows the scene pair as a dim backdrop without the play HUD,
  // so the title and scene cards own the frame.
  if (state.mode !== 'menu') drawTopBar(ctx, state, elapsed);
  drawPanel(PANEL_LEFT_X, false, 'PICTURE A');
  drawPanel(PANEL_RIGHT_X, true, 'PICTURE B');
  if (state.mode !== 'menu') drawBottomBar(ctx, state);
  for (const floater of floaters) drawScoreFloater(ctx, floater);

  // Time-pressure vignette in the final half minute.
  if (state.mode === 'playing' && state.timeLeft <= 30) {
    const alpha = 0.1 + 0.08 * Math.sin(elapsed * 6);
    ctx.strokeStyle = `rgba(232,72,63,${alpha + 0.12})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, VIEW_W - 10, VIEW_H - 10);
  }

  if (state.mode === 'menu') drawMenu(ctx, state, LEVELS, elapsed);
  else if (state.mode === 'paused') drawPause(ctx);
  else if (state.mode === 'help') drawHelp(ctx);
  else if (state.mode === 'cleared' || state.mode === 'timeup' || state.mode === 'festival') {
    drawEndCard(ctx, state);
  }
}

function update(dt) {
  if (state.frozen) return;
  elapsed += dt;
  if (state.counterPulse > 0) state.counterPulse = Math.max(0, state.counterPulse - dt * 2.2);
  for (const ripple of ripples) ripple.age += dt;
  ripples = ripples.filter((r) => r.age < 0.55);
  for (const floater of floaters) floater.age += dt;
  floaters = floaters.filter((f) => f.age < 1.1);
  // Age sparkles once per frame (they are drawn on both panels).
  for (const p of sparkles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
    p.vx *= 0.96;
  }
  sparkles = sparkles.filter((p) => p.life < p.maxLife);
  if (state.hint && elapsed >= state.hint.until) state.hint = null;

  if (state.mode === 'playing') {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endByTime();
    }
  }
}

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

/* Screenshot presets (?shot=cover|harbour|garden|menu): real game states
   staged for the entry screenshots, frozen so the timer holds still. */
function applyShotPreset() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  const presets = {
    cover: { level: 0, found: ['moon', 'lantern-colour', 'cat'], time: 134, score: 450, hints: 2 },
    harbour: { level: 1, found: ['gull', 'lamp', 'sail-patch', 'barrel'], time: 158, score: 1250, hints: 3 },
    garden: { level: 2, found: ['butterfly', 'fountain-bird', 'pot', 'big-flower', 'tile-star'], time: 171, score: 2100, hints: 1 },
    menu: { level: 0, found: [], time: LEVELS[0].timeSeconds, score: 0, hints: 3, menu: true },
  };
  const preset = presets[shot];
  if (!preset) return;
  state.levelIndex = preset.level;
  state.level = LEVELS[preset.level];
  state.found = new Set(preset.found);
  state.foundAt = new Map(preset.found.map((id) => [id, -10]));
  state.timeLeft = preset.time;
  state.score = preset.score;
  state.hintsLeft = preset.hints;
  state.mode = preset.menu ? 'menu' : 'playing';
  state.frozen = true;
  elapsed = 12.4;
  announce(preset.menu
    ? 'Twin Lanterns — choose a scene.'
    : `${state.level.title}: ${remainingCount()} differences left to find.`);
}

applyShotPreset();
canvas.focus();
requestAnimationFrame(frame);
