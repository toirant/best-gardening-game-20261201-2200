// Mossgrove — the entry point of the game: boot the canvas, run the frame
// loop, and turn the days. Ending a day grows the garden overnight, rolls
// the weather, and either opens the next morning or ends the season.

import { CANVAS_HEIGHT, CANVAS_WIDTH, SEASON } from './config.js';
import { createSoundBank } from './audio.js';
import { dryInSun, growOvernight, grubsFeed, morningEvents } from './garden.js';
import { createInput } from './input.js';
import { drawGame } from './render.js';
import { applyScene } from './shots.js';
import { goalReached, isMarketDay } from './economy.js';
import { mulberry32 } from './random.js';
import { newGame } from './state.js';
import { advanceForecast } from './weather.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261201');
const rng = mulberry32(seed);
const sound = createSoundBank();
let state = newGame(seed);
applyScene(state, params.get('shot') || '');

// The day summary shows for a few seconds each morning, then fades.
let summaryUntil = 0;

function announce(message) {
  if (statusLine) statusLine.textContent = message;
}

function endDay() {
  if (state.phase !== 'playing') return;
  dryInSun(state);
  const grown = growOvernight(state, rng);
  const eaten = grubsFeed(state);
  if (state.day >= SEASON.days) {
    state.phase = goalReached(state) ? 'won' : 'lost';
    state.daySummary = null;
    announce(state.phase === 'won' ? 'Mossgrove is saved!' : 'The season ends.');
    if (state.phase === 'won') sound.win();
    else sound.daybreak();
    return;
  }
  state.day += 1;
  advanceForecast(state, rng);
  const events = morningEvents(state, rng);
  state.daySummary = { day: state.day, grew: grown.grew, wilted: grown.wilted, events, eaten };
  summaryUntil = performance.now() + 5200;
  state.message = isMarketDay(state.day) ? 'Market day! The stall pays +25% today.' : '';
  announce(`Day ${state.day} of ${SEASON.days}. ${state.weather} today.`);
  sound.daybreak();
}

function restart() {
  state = newGame(seed);
  applyScene(state, params.get('shot') || '');
  summaryUntil = 0;
  announce('A new season begins in Mossgrove.');
}

const input = createInput(state, sound, endDay);
input.onRestart = restart;

// The input handler holds the state object it was built with, so a restart
// re-points it at the fresh season.
const originalClick = input.click.bind(input);
input.click = (x, y) => {
  input.state = state;
  originalClick(x, y);
};
const originalMove = input.move.bind(input);
input.move = (x, y) => {
  input.state = state;
  originalMove(x, y);
};
const originalKey = input.key.bind(input);
input.key = (key, shift) => {
  input.state = state;
  originalKey(key, shift);
};
input.onEndDay = endDay;

function toCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = CANVAS_WIDTH / rect.width;
  const scaleY = CANVAS_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const point = toCanvasPoint(event);
  input.move(point.x, point.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const point = toCanvasPoint(event);
  input.shiftHeld = event.shiftKey;
  input.click(point.x, point.y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  input.key(event.key, event.shiftKey);
});

function frame(time) {
  if (state.daySummary && time > summaryUntil) state.daySummary = null;
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawGame(ctx, state, time);
  window.requestAnimationFrame(frame);
}

sound.ensure();
sound.startMusic();
announce('Mossgrove: a season in the garden. Plant, water, harvest, sell.');
window.requestAnimationFrame(frame);
