// Mossgrove — where everything sits on the 1280 by 800 canvas. The layout
// is one set of rectangles shared by the renderer and the input handler, so
// a click always lands where the picture says it does.
//
//   Top bar (0-64): title, season calendar, coins and weather.
//   Left rail (0-208): seed store, tool belt, watering-can gauge.
//   Garden (208-1008): four beds, six plots wide, four deep, pond corner.
//   Right rail (1008-1280): harvest basket, market stall, season goal.
//   Bottom bar (760-800): hints and the End Day button.

import { CANVAS_HEIGHT, CANVAS_WIDTH, GARDEN } from './config.js';

export const LAYOUT = {
  topBar: { x: 0, y: 0, w: CANVAS_WIDTH, h: 64 },
  leftRail: { x: 8, y: 72, w: 192, h: 680 },
  garden: { x: 208, y: 72, w: 792, h: 680 },
  rightRail: { x: 1008, y: 72, w: 264, h: 680 },
  bottomBar: { x: 0, y: 760, w: CANVAS_WIDTH, h: 40 },
};

export function plotRect(row, col) {
  const { originX, originY, plotWidth, plotHeight, gapX, gapY } = GARDEN;
  return {
    x: originX + col * (plotWidth + gapX),
    y: originY + row * (plotHeight + gapY),
    w: plotWidth,
    h: plotHeight,
  };
}

// The pond sits in the clear strip below the beds, left of the End Day
// button — never on top of a plot.
export function pondRect() {
  return { x: 216, y: 648, w: 190, h: 88 };
}

export function plotAtPoint(x, y) {
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const r = plotRect(row, col);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        return { row, col, index: row * GARDEN.cols + col };
      }
    }
  }
  return null;
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

// The End Day button, in the clear strip below the beds.
export function endDayButton() {
  return { x: 848, y: 648, w: 144, h: 44 };
}

// The music toggle, top-right corner of the top bar.
export function musicButton() {
  return { x: CANVAS_WIDTH - 44, y: 12, w: 32, h: 32 };
}

// The "Sell all" button in the market stall panel.
export function sellAllButton() {
  return { x: 1020, y: 428, w: 240, h: 36 };
}

// Seed rows in the left rail: one row per crop, used for buying and picking.
export function seedRowRect(index) {
  return { x: 16, y: 128 + index * 52, w: 176, h: 46 };
}

// Tool buttons in the left rail: two across, two down.
export function toolButtonRect(index) {
  const col = index % 2;
  const row = Math.floor(index / 2);
  return { x: 16 + col * 92, y: 452 + row * 56, w: 84, h: 48 };
}

// Harvest rows in the right rail: one row per crop, click to sell one.
export function harvestRowRect(index) {
  return { x: 1016, y: 128 + index * 40, w: 248, h: 34 };
}

// The season calendar strip in the top bar: one cell per day of Spring.
export function calendarRect() {
  return { x: 430, y: 14, w: 560, h: 36 };
}

export function calendarCellRect(dayIndex) {
  const cal = calendarRect();
  const cellW = cal.w / 28;
  return { x: cal.x + dayIndex * cellW, y: cal.y, w: cellW, h: cal.h };
}

export function bottomBarHeight() {
  return CANVAS_HEIGHT - LAYOUT.bottomBar.y;
}
