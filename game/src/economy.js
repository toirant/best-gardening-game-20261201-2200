// Mossgrove — the market stall: buying seeds, selling the harvest, and
// the season goal. Market day, every seventh day, pays a quarter more for
// everything in the basket.

import { CROPS, CROP_ORDER, SEASON } from './config.js';
import { seasonWorth } from './state.js';

export function isMarketDay(day) {
  return day % SEASON.marketDayEvery === 0;
}

export function sellPriceFor(cropId, day) {
  const base = CROPS[cropId].sellPrice;
  return isMarketDay(day) ? Math.round(base * SEASON.marketBonus) : base;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) {
    return `Not enough coins for ${crop.name} seeds — they cost ${crop.seedPrice}.`;
  }
  state.coins -= crop.seedPrice;
  state.seeds[cropId] += 1;
  return null;
}

export function sellOne(state, cropId) {
  if (state.harvest[cropId] <= 0) return `No ${CROPS[cropId].name} in the basket to sell.`;
  const price = sellPriceFor(cropId, state.day);
  state.harvest[cropId] -= 1;
  state.coins += price;
  state.earned += price;
  return null;
}

// Sell the whole basket at once; returns the coins it brought in.
export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    while (state.harvest[id] > 0) {
      total += sellPriceFor(id, state.day);
      state.harvest[id] -= 1;
      count += 1;
    }
  }
  state.coins += total;
  state.earned += total;
  return { total, count };
}

// How far the gardener is toward saving Mossgrove, as a fraction.
export function goalProgress(state) {
  return Math.min(1, seasonWorth(state) / SEASON.goalCoins);
}

export function goalReached(state) {
  return seasonWorth(state) >= SEASON.goalCoins;
}
