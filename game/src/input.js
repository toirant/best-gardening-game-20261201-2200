// Mossgrove — mouse and keyboard: picking tools and seeds, clicking plots,
// the pond, the stall and the End Day button. The handler only translates a
// click into an action; garden.js and economy.js do the work.

import { CROP_ORDER, TOOL_ORDER } from './config.js';
import { buySeed, sellAll, sellOne } from './economy.js';
import { clearPlot, harvestPlot, plantSeed, waterPlot } from './garden.js';
import {
  endDayButton,
  harvestRowRect,
  musicButton,
  plotAtPoint,
  pointInRect,
  pondRect,
  seedRowRect,
  sellAllButton,
  toolButtonRect,
} from './layout.js';
import { CAN_CAPACITY } from './config.js';

export function createInput(state, sound, onEndDay) {
  const input = {
    state,
    sound,
    onEndDay,

    // A click on a plot does whatever the tool in hand does.
    useToolOnPlot(plot) {
      const { state, sound } = this;
      let error = null;
      if (state.tool === 'trowel') {
        error = plantSeed(state, plot);
        if (!error) sound.plant();
      } else if (state.tool === 'can') {
        error = waterPlot(state, plot);
        if (!error) sound.water();
      } else if (state.tool === 'basket') {
        error = harvestPlot(state, plot);
        if (!error) sound.harvest();
      } else if (state.tool === 'shears') {
        error = clearPlot(state, plot);
        if (!error) sound.weed();
      }
      if (error) {
        state.message = error;
        sound.error();
      } else {
        state.message = '';
      }
    },

    click(x, y) {
      const { state, sound } = this;
      if (state.phase !== 'playing') {
        // On the season-end screen any click starts a fresh season.
        if (typeof this.onRestart === 'function') this.onRestart();
        return;
      }
      sound.ensure();

      if (pointInRect(x, y, musicButton())) {
        state.muted = !sound.toggleMusic();
        state.message = state.muted ? 'Music off.' : 'Music on.';
        return;
      }
      if (pointInRect(x, y, endDayButton())) {
        this.onEndDay();
        return;
      }
      if (pointInRect(x, y, pondRect())) {
        if (state.canWater >= CAN_CAPACITY) {
          state.message = 'The can is already full.';
        } else {
          state.canWater = CAN_CAPACITY;
          state.message = 'Can refilled at the pond.';
          sound.water();
        }
        return;
      }
      if (pointInRect(x, y, sellAllButton())) {
        const sold = sellAll(state);
        if (sold.count === 0) {
          state.message = 'The basket is empty — harvest something first.';
          sound.error();
        } else {
          state.message = `Sold ${sold.count} crops for ${sold.total} coins.`;
          sound.coin();
        }
        return;
      }
      for (let i = 0; i < CROP_ORDER.length; i += 1) {
        if (pointInRect(x, y, seedRowRect(i))) {
          const id = CROP_ORDER[i];
          // Clicking a seed row picks it; shift-clicking buys one more.
          if (this.shiftHeld) {
            const error = buySeed(state, id);
            if (error) {
              state.message = error;
              sound.error();
            } else {
              sound.coin();
            }
          } else {
            state.selectedSeed = id;
            state.tool = 'trowel';
            state.message = `${CROP_ORDER[i]} — click a plot to plant.`;
          }
          return;
        }
      }
      for (let i = 0; i < TOOL_ORDER.length; i += 1) {
        if (pointInRect(x, y, toolButtonRect(i))) {
          state.tool = TOOL_ORDER[i];
          state.message = '';
          sound.plant();
          return;
        }
      }
      for (let i = 0; i < CROP_ORDER.length; i += 1) {
        if (pointInRect(x, y, harvestRowRect(i))) {
          const error = sellOne(state, CROP_ORDER[i]);
          if (error) {
            state.message = error;
            sound.error();
          } else {
            sound.coin();
          }
          return;
        }
      }
      const hit = plotAtPoint(x, y);
      if (hit) {
        this.useToolOnPlot(state.plots[hit.index]);
      }
    },

    move(x, y) {
      const { state } = this;
      state.mouseX = x;
      state.mouseY = y;
      const hit = plotAtPoint(x, y);
      state.hoveredPlot = hit ? hit.index : -1;
    },

    key(key, shiftHeld) {
      const { state, sound } = this;
      this.shiftHeld = shiftHeld;
      if (key === ' ') {
        if (state.phase === 'playing') this.onEndDay();
        return;
      }
      if (key === 'm' || key === 'M') {
        state.muted = !sound.toggleMusic();
        return;
      }
      if (key >= '1' && key <= '4') {
        state.tool = TOOL_ORDER[Number(key) - 1];
        state.message = '';
        return;
      }
      if (key >= '5' && key <= '9') {
        const index = Number(key) - 5;
        if (index < CROP_ORDER.length) {
          state.selectedSeed = CROP_ORDER[index];
          state.tool = 'trowel';
        }
      }
    },
  };
  return input;
}
