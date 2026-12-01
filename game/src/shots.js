// Mossgrove — the staged scenes for screenshots: each one sets the garden,
// the purse and the calendar to a moment that shows the game at its best.
// The game itself reads ?shot=<name>&seed=<n> on load and applies the scene
// before the first frame, so every screenshot is a real render of the game.

import { CROPS, GARDEN } from './config.js';
import { mulberry32, shuffle } from './random.js';

// Lay a crop across a set of plots at the given growth progress (0 to 1).
function sowPlots(state, cropId, plots, progress) {
  for (const index of plots) {
    const plot = state.plots[index];
    plot.crop = cropId;
    plot.progress = CROPS[cropId].growDays * progress;
    plot.moisture = 60 + Math.floor(Math.random() * 35);
  }
}

// A garden at the height of the season: every crop kind present, at every
// stage from fresh seed to ripe and ready, the can in hand, the basket
// half full, the calendar on day twelve.
export function sceneCover(state) {
  state.day = 12;
  state.coins = 148;
  state.earned = 210;
  state.harvestedCount = 14;
  state.seeds = { sunpetal: 4, lettuce: 3, pepper: 2, moonmelon: 1, pumpkin: 1 };
  state.harvest = { sunpetal: 3, lettuce: 2, pepper: 1, moonmelon: 0, pumpkin: 0 };
  state.tool = 'can';
  state.canWater = 70;
  state.weather = 'sunny';
  state.forecast = ['sunny', 'cloudy', 'rainy'];
  state.timeOfDay = 'day';
  state.mouseX = 560;
  state.mouseY = 330;

  // Row one: sunpetals from seed to bloom. Row two: lettuce mid-growth.
  // Row three: peppers budding and a moonmelon vine. Row four: pumpkins
  // ripening beside a fresh sowing.
  const rows = [
    ['sunpetal', 'sunpetal', 'sunpetal', 'sunpetal', 'sunpetal', 'sunpetal'],
    ['lettuce', 'lettuce', 'lettuce', 'lettuce', 'lettuce', 'lettuce'],
    ['pepper', 'pepper', 'pepper', 'moonmelon', 'moonmelon', 'moonmelon'],
    ['pumpkin', 'pumpkin', 'pumpkin', 'sunpetal', 'sunpetal', 'sunpetal'],
  ];
  const stages = [0, 0.25, 0.5, 0.75, 1, 1];
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const plot = state.plots[row * GARDEN.cols + col];
      plot.crop = rows[row][col];
      plot.progress = CROPS[rows[row][col]].growDays * stages[col];
      plot.moisture = col % 2 === 0 ? 85 : 45;
    }
  }
  // One weed to pull, one grub to shoo — the garden is alive.
  state.plots[3 * GARDEN.cols + 3].weed = true;
  state.plots[3 * GARDEN.cols + 3].crop = null;
  state.plots[1 * GARDEN.cols + 4].grub = true;
  return state;
}

// The first morning: fresh soil, two seeds in, the trowel picked up.
export function scenePlanting(state) {
  state.day = 1;
  state.coins = 50;
  state.seeds = { sunpetal: 3, lettuce: 2, pepper: 0, moonmelon: 0, pumpkin: 0 };
  state.tool = 'trowel';
  state.selectedSeed = 'sunpetal';
  state.canWater = 100;
  state.weather = 'sunny';
  state.forecast = ['sunny', 'sunny', 'cloudy'];
  state.timeOfDay = 'day';
  state.mouseX = 300;
  state.mouseY = 200;
  sowPlots(state, 'sunpetal', [0, 1], 0.1);
  sowPlots(state, 'lettuce', [6], 0);
  return state;
}

// Market day at the end of a good week: ripe beds, a full basket, and the
// stall paying its bonus.
export function sceneHarvest(state) {
  const rng = mulberry32(77);
  state.day = 14;
  state.coins = 236;
  state.earned = 348;
  state.harvestedCount = 27;
  state.seeds = { sunpetal: 2, lettuce: 1, pepper: 2, moonmelon: 1, pumpkin: 0 };
  state.harvest = { sunpetal: 5, lettuce: 4, pepper: 3, moonmelon: 2, pumpkin: 1 };
  state.tool = 'basket';
  state.canWater = 45;
  state.weather = 'cloudy';
  state.forecast = ['cloudy', 'sunny', 'sunny'];
  state.timeOfDay = 'day';
  state.mouseX = 700;
  state.mouseY = 420;
  const all = shuffle(rng, [...state.plots.keys()]);
  const ripeKinds = ['sunpetal', 'lettuce', 'pepper', 'moonmelon', 'pumpkin'];
  all.slice(0, 12).forEach((index, i) => {
    const id = ripeKinds[i % ripeKinds.length];
    state.plots[index].crop = id;
    state.plots[index].progress = CROPS[id].growDays;
    state.plots[index].moisture = 70;
  });
  all.slice(12, 18).forEach((index, i) => {
    const id = ripeKinds[i % ripeKinds.length];
    state.plots[index].crop = id;
    state.plots[index].progress = CROPS[id].growDays * 0.6;
    state.plots[index].moisture = 55;
  });
  return state;
}

// Dusk on day twenty-six: the goal nearly met, the last pumpkins swelling,
// golden light over the beds.
export function sceneDusk(state) {
  state.day = 26;
  state.coins = 512;
  state.earned = 540;
  state.harvestedCount = 41;
  state.seeds = { sunpetal: 1, lettuce: 0, pepper: 1, moonmelon: 0, pumpkin: 0 };
  state.harvest = { sunpetal: 2, lettuce: 1, pepper: 2, moonmelon: 1, pumpkin: 1 };
  state.tool = 'can';
  state.canWater = 30;
  state.weather = 'sunny';
  state.forecast = ['sunny', 'cloudy', 'sunny'];
  state.timeOfDay = 'dusk';
  state.mouseX = 480;
  state.mouseY = 500;
  const plan = [
    ['pumpkin', 'pumpkin', 'moonmelon', 'moonmelon', 'pepper', 'pepper'],
    ['pumpkin', 'moonmelon', 'pepper', 'pepper', 'sunpetal', 'sunpetal'],
    ['lettuce', 'lettuce', 'pepper', 'moonmelon', 'pumpkin', 'pumpkin'],
    ['sunpetal', 'sunpetal', 'lettuce', 'lettuce', 'pepper', 'pepper'],
  ];
  const progress = [1, 0.9, 0.8, 0.7, 0.6, 0.5];
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const plot = state.plots[row * GARDEN.cols + col];
      plot.crop = plan[row][col];
      plot.progress = CROPS[plan[row][col]].growDays * progress[col];
      plot.moisture = 40 + ((row + col) % 3) * 20;
    }
  }
  return state;
}

export const SCENES = {
  cover: sceneCover,
  planting: scenePlanting,
  harvest: sceneHarvest,
  dusk: sceneDusk,
};

// Apply a scene by name; unknown names leave the fresh game untouched.
export function applyScene(state, name) {
  const scene = SCENES[name];
  if (!scene) return state;
  return scene(state);
}
