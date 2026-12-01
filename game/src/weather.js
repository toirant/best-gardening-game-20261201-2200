// Mossgrove — the sky: rolling each morning's weather and keeping the
// three-day forecast the calendar shows.

import { WEATHER_ORDER } from './config.js';
import { weightedPick } from './random.js';

const WEATHER_WEIGHTS = [
  ['sunny', 6],
  ['cloudy', 3],
  ['rainy', 2],
];

export function rollWeather(rng) {
  return weightedPick(rng, WEATHER_WEIGHTS);
}

// Roll tomorrow's weather and slide the forecast along: today becomes
// yesterday's forecast, and a fresh day appears at the end.
export function advanceForecast(state, rng) {
  state.weather = state.forecast[0];
  state.forecast = [state.forecast[1], state.forecast[2], rollWeather(rng)];
}

export function weatherLabel(weather) {
  return WEATHER_ORDER.includes(weather) ? weather : 'sunny';
}
