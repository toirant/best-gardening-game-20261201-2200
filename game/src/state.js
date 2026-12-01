// Mossgrove — the shape of a game in progress and the fresh-season setup.
// State is plain data: the garden grid, the gardener's purse and stores,
// the calendar, and the messages the game shows. Nothing here draws or
// listens; garden.js grows it, economy.js spends it, render.js shows it.

import {
  CAN_CAPACITY,
  CROPS,
  CROP_ORDER,
  GARDEN,
  SEASON,
  STARTING_COINS,
  STARTING_SEEDS,
} from './config.js';

export function emptyPlot() {
  return {
    crop: null, // crop id, or null when the plot is bare soil
    progress: 0, // days of growth banked toward maturity
    moisture: 55, // 0 dry to 100 soaked
    weed: false,
    grub: false,
    grubDays: 0,
  };
}

export function freshGarden() {
  const plots = [];
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      plots.push(emptyPlot());
    }
  }
  return plots;
}

export function newGame(seed) {
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = STARTING_SEEDS[id] || 0;
    harvest[id] = 0;
  }
  return {
    seed,
    day: 1,
    coins: STARTING_COINS,
    earned: 0, // coins earned over the whole season, the score
    harvestedCount: 0,
    plots: freshGarden(),
    seeds,
    harvest,
    tool: 'can', // the gardener starts with the watering can in hand
    selectedSeed: 'sunpetal',
    canWater: CAN_CAPACITY,
    weather: 'sunny',
    forecast: ['sunny', 'cloudy', 'sunny'],
    phase: 'playing', // playing, won or lost
    message: 'Welcome to Mossgrove! Plant a seed, water it, and watch it grow.',
    messageUntil: 0,
    daySummary: null,
    muted: false,
    hoveredPlot: -1,
    mouseX: 0,
    mouseY: 0,
  };
}

// The season's worth on hand: coins in the purse plus the market value of
// everything picked and waiting in the basket.
export function seasonWorth(state) {
  let worth = state.coins;
  for (const id of CROP_ORDER) {
    worth += state.harvest[id] * CROPS[id].sellPrice;
  }
  return worth;
}

// A crop is ripe when its banked growth reaches the days its kind needs.
export function isMature(plot) {
  if (!plot.crop) return false;
  return plot.progress >= CROPS[plot.crop].growDays;
}

// Growth stage 0 to 4: seed, sprout, growing, budding, mature.
export function growthStage(plot) {
  if (!plot.crop) return 0;
  const crop = CROPS[plot.crop];
  const stage = Math.floor((plot.progress / crop.growDays) * 4);
  return Math.min(4, Math.max(0, stage));
}

export function plotAt(state, row, col) {
  if (row < 0 || row >= GARDEN.rows || col < 0 || col >= GARDEN.cols) return null;
  return state.plots[row * GARDEN.cols + col];
}

export function plotIndex(row, col) {
  return row * GARDEN.cols + col;
}
