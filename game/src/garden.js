// Mossgrove — the garden itself: planting, watering, growing overnight,
// weeds and grubs. A plot is one patch of soil; the garden is the grid of
// them, and a day passing is the one moment anything grows.

import {
  CROPS,
  GRUB_CHANCE_PER_DAY,
  GRUB_EATS_AFTER_DAYS,
  MOISTURE_DRY_LINE,
  WATER_PER_POUR,
  WEED_CHANCE_PER_PLOT,
  WEATHER,
} from './config.js';
import { growthStage, isMature, plotAt } from './state.js';

export function plantSeed(state, plot) {
  const seedId = state.selectedSeed;
  if (plot.crop) return 'Something is already growing here.';
  if (plot.weed) return 'Pull the weed first with the shears.';
  if (state.seeds[seedId] <= 0) return `No ${CROPS[seedId].name} seeds left — buy more at the stall.`;
  plot.crop = seedId;
  plot.progress = 0;
  plot.moisture = Math.max(plot.moisture, 35);
  state.seeds[seedId] -= 1;
  return null;
}

export function waterPlot(state, plot) {
  if (state.canWater < WATER_PER_POUR) {
    return 'The can is empty — click the pond to refill it.';
  }
  state.canWater -= WATER_PER_POUR;
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_POUR);
  return null;
}

export function harvestPlot(state, plot) {
  if (!plot.crop) return 'Nothing to pick here yet.';
  if (!isMature(plot)) {
    return `${CROPS[plot.crop].name} is still growing — ${growthStageName(plot)} now.`;
  }
  state.harvest[plot.crop] += 1;
  state.harvestedCount += 1;
  plot.crop = null;
  plot.progress = 0;
  plot.grub = false;
  plot.grubDays = 0;
  return null;
}

export function clearPlot(state, plot) {
  if (plot.grub) {
    plot.grub = false;
    plot.grubDays = 0;
    return null;
  }
  if (plot.weed) {
    plot.weed = false;
    return null;
  }
  return 'Nothing to clear here.';
}

export function growthStageName(plot) {
  const names = ['a seed in the soil', 'a sprout', 'growing well', 'budding'];
  return names[growthStage(plot)] || 'almost ready';
}

// Overnight, every planted crop drinks and grows if its soil stayed damp.
// Dry soil stalls growth; a weed next door steals a little of it too.
export function growOvernight(state, rng) {
  let grew = 0;
  let wilted = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = CROPS[plot.crop];
    const weedNear = hasWeedNeighbour(state, plot);
    if (plot.moisture > MOISTURE_DRY_LINE) {
      plot.progress += weedNear ? 0.5 : 1;
      grew += 1;
    } else {
      wilted += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - crop.waterNeed);
  }
  return { grew, wilted };
}

function hasWeedNeighbour(state, plot) {
  const index = state.plots.indexOf(plot);
  const row = Math.floor(index / 6);
  const col = index % 6;
  const neighbours = [
    [row - 1, col],
    [row + 1, col],
    [row, col - 1],
    [row, col + 1],
  ];
  return neighbours.some(([r, c]) => {
    const other = plotAt(state, r, c);
    return other && other.weed;
  });
}

// Morning chores: weeds sprout on untended plots, a grub may move in, and
// rain soaks every bed. Returns what happened, for the day summary.
export function morningEvents(state, rng) {
  const events = { weeds: 0, grubs: 0, rain: false };
  for (const plot of state.plots) {
    if (!plot.crop && !plot.weed && rng() < WEED_CHANCE_PER_PLOT) {
      plot.weed = true;
      events.weeds += 1;
    }
  }
  if (rng() < GRUB_CHANCE_PER_DAY) {
    const planted = state.plots.filter((p) => p.crop && !p.grub);
    if (planted.length > 0) {
      const victim = planted[Math.floor(rng() * planted.length)];
      victim.grub = true;
      victim.grubDays = 0;
      events.grubs += 1;
    }
  }
  if (state.weather === 'rainy') {
    for (const plot of state.plots) {
      plot.moisture = Math.min(100, plot.moisture + WEATHER.rainy.rain);
    }
    events.rain = true;
  }
  return events;
}

// A grub left alone for two days eats the crop it sits on.
export function grubsFeed(state) {
  let eaten = 0;
  for (const plot of state.plots) {
    if (!plot.grub) continue;
    plot.grubDays += 1;
    if (plot.grubDays >= GRUB_EATS_AFTER_DAYS && plot.crop) {
      plot.crop = null;
      plot.progress = 0;
      plot.grub = false;
      plot.grubDays = 0;
      eaten += 1;
    }
  }
  return eaten;
}

// Sunshine dries the beds a little during the day.
export function dryInSun(state) {
  const dry = WEATHER[state.weather].dry;
  if (dry <= 0) return;
  for (const plot of state.plots) {
    plot.moisture = Math.max(0, plot.moisture - dry);
  }
}
