// Mossgrove — everything the eye sees, drawn on one canvas: the beds and
// their crops at five stages of growth, the seed and harvest inventories,
// the season calendar, the tool belt with the watering can in hand, and the
// market stall. The layout rectangles come from layout.js.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CROPS,
  CROP_ORDER,
  PALETTE,
  SEASON,
  TOOLS,
  TOOL_ORDER,
  WATER_PER_POUR,
} from './config.js';
import { isMarketDay, sellPriceFor } from './economy.js';
import { growthStage, isMature, seasonWorth } from './state.js';
import {
  LAYOUT,
  calendarCellRect,
  calendarRect,
  endDayButton,
  harvestRowRect,
  musicButton,
  plotRect,
  pondRect,
  seedRowRect,
  sellAllButton,
  toolButtonRect,
} from './layout.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  if (title) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(title, x + 12, y + 22);
  }
}

function text(ctx, str, x, y, size, color, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// Soil colour runs from pale dry tan to dark damp brown with the moisture.
function soilColor(moisture) {
  const t = moisture / 100;
  const r = Math.round(185 - 79 * t);
  const g = Math.round(141 - 70 * t);
  const b = Math.round(95 - 48 * t);
  return `rgb(${r},${g},${b})`;
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop, drawn at (cx, cy) at the given stage, 0 seed to 4 mature.
// Each kind keeps its own silhouette and fruit colour at every stage, so a
// bed reads at a glance.
function drawCrop(ctx, cropId, stage, cx, cy, scale) {
  const crop = CROPS[cropId];
  const s = scale;
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    ctx.fillStyle = '#e8dcc0';
    for (const [dx, dy] of [[-8, 4], [0, -2], [8, 5]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    drawLeaf(ctx, -5 * s, 0, 12 * s, -0.6, crop.leaf);
    drawLeaf(ctx, 5 * s, 0, 12 * s, 0.6, crop.leaf);
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 2 * s);
    ctx.lineTo(0, -8 * s);
    ctx.stroke();
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 6 * s);
    ctx.lineTo(0, -16 * s);
    ctx.stroke();
    for (const angle of [-0.9, -0.3, 0.3, 0.9]) {
      drawLeaf(ctx, 0, -8 * s, 16 * s, angle, crop.leaf);
    }
  } else if (stage === 3) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 8 * s);
    ctx.lineTo(0, -22 * s);
    ctx.stroke();
    for (const angle of [-1.0, -0.4, 0.4, 1.0]) {
      drawLeaf(ctx, 0, -10 * s, 18 * s, angle, crop.leaf);
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, -26 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawMatureCrop(ctx, cropId, crop, s);
  }
  ctx.restore();
}

function drawMatureCrop(ctx, cropId, crop, s) {
  if (cropId === 'sunpetal') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(0, 10 * s);
    ctx.lineTo(0, -14 * s);
    ctx.stroke();
    drawLeaf(ctx, 0, -4 * s, 18 * s, -0.8, crop.leaf);
    drawLeaf(ctx, 0, -4 * s, 18 * s, 0.8, crop.leaf);
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 11 * s, -20 * s + Math.sin(a) * 11 * s, 6 * s, 3.5 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b97a1a';
    ctx.beginPath();
    ctx.arc(0, -20 * s, 6.5 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'lettuce') {
    for (const [r, color] of [[20, '#8fce5a'], [15, '#a8d94e'], [10, '#c4e87e']]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, -4 * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'pepper') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 10 * s);
    ctx.lineTo(0, -18 * s);
    ctx.stroke();
    for (const angle of [-1.1, -0.5, 0.5, 1.1]) {
      drawLeaf(ctx, 0, -8 * s, 20 * s, angle, crop.leaf);
    }
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-9, -14], [8, -18], [0, -8]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 4.5 * s, 7 * s, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'moonmelon') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 10 * s);
    ctx.quadraticCurveTo(-14 * s, -6 * s, -6 * s, -18 * s);
    ctx.stroke();
    drawLeaf(ctx, -8 * s, -12 * s, 18 * s, -0.7, crop.leaf);
    drawLeaf(ctx, 6 * s, -6 * s, 16 * s, 0.7, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(4 * s, -16 * s, 13 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5fae7e';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.arc(4 * s, -16 * s, 8 * s, 0.4, 2.4);
    ctx.stroke();
  } else {
    // Golden pumpkin: a big ribbed fruit on a sprawling vine.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, 10 * s);
    ctx.quadraticCurveTo(-16 * s, 2 * s, -12 * s, -12 * s);
    ctx.stroke();
    drawLeaf(ctx, -10 * s, -8 * s, 20 * s, -0.9, crop.leaf);
    drawLeaf(ctx, 10 * s, -4 * s, 18 * s, 0.9, crop.leaf);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(0, -8 * s, 17 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a12';
    ctx.lineWidth = 2 * s;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, -8 * s, 5 * s, 13 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5d7a35';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(0, -20 * s);
    ctx.quadraticCurveTo(2 * s, -26 * s, 6 * s, -24 * s);
    ctx.stroke();
  }
}

function drawWeed(ctx, cx, cy, s) {
  ctx.strokeStyle = '#2e5d23';
  ctx.lineWidth = 2.5 * s;
  for (const angle of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + 8 * s);
    ctx.quadraticCurveTo(cx + Math.sin(angle) * 10 * s, cy - 6 * s, cx + Math.sin(angle) * 16 * s, cy - 18 * s);
    ctx.stroke();
  }
}

function drawGrub(ctx, cx, cy, s) {
  ctx.fillStyle = '#8a6d3b';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(cx - 10 * s + i * 9 * s, cy + Math.sin(i) * 2 * s, 6 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2f22';
  ctx.beginPath();
  ctx.arc(cx + 12 * s, cy - 2 * s, 1.8 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // Body
  ctx.fillStyle = '#4fa8d8';
  roundRect(ctx, -14, -10, 28, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#3a8ab8';
  roundRect(ctx, -14, -10, 28, 7, 5);
  ctx.fill();
  // Spout
  ctx.strokeStyle = '#4fa8d8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(26, -12);
  ctx.stroke();
  ctx.fillStyle = '#3a8ab8';
  ctx.beginPath();
  ctx.arc(27, -13, 4, 0, Math.PI * 2);
  ctx.fill();
  // Handle
  ctx.strokeStyle = '#2f6b8f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 0, 8, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlot(ctx, state, plot, row, col, time) {
  const r = plotRect(row, col);
  const index = row * 6 + col;
  const hovered = state.hoveredPlot === index;
  // Wooden bed frame
  ctx.fillStyle = PALETTE.bedWood;
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 8);
  ctx.fill();
  // Soil, coloured by moisture
  ctx.fillStyle = soilColor(plot.moisture);
  roundRect(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.fill();
  if (hovered) {
    ctx.strokeStyle = '#fff8e0';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 1, r.y - 1, r.w + 2, r.h + 2, 7);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 8;
  if (plot.weed) drawWeed(ctx, cx, cy, 1);
  if (plot.crop) {
    const bob = plot.grub ? Math.sin(time / 180) * 2 : 0;
    drawCrop(ctx, plot.crop, growthStage(plot), cx, cy + bob, 1);
    if (plot.grub) drawGrub(ctx, cx + 18, cy + 14, 0.9);
    if (isMature(plot)) {
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY', cx, r.y + 16);
    }
  }
  if (plot.moisture < 20 && plot.crop) {
    text(ctx, '💧 dry', cx, r.y + r.h - 8, 12, '#ffe9a8', 'center', true);
  }
}

function drawPond(ctx, state) {
  const r = pondRect();
  ctx.fillStyle = '#7fb8d9';
  ctx.beginPath();
  ctx.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, r.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4fa8d8';
  ctx.lineWidth = 2;
  for (const [dx, dy, rw] of [[-22, 20, 16], [16, 24, 20], [0, 30, 12]]) {
    ctx.beginPath();
    ctx.ellipse(r.x + r.w / 2 + dx, r.y + r.h / 2 + dy, rw, rw / 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  text(ctx, 'Pond', r.x + r.w / 2, r.y + r.h / 2 - 4, 13, '#174a66', 'center', true);
  text(ctx, 'click: refill can', r.x + r.w / 2, r.y + r.h / 2 + 12, 10, '#174a66', 'center');
}

function drawCalendar(ctx, state) {
  const cal = calendarRect();
  text(ctx, 'Spring', cal.x - 62, cal.y + 24, 14, PALETTE.ink, 'left', true);
  for (let d = 0; d < SEASON.days; d += 1) {
    const cell = calendarCellRect(d);
    const isToday = d + 1 === state.day;
    const isPast = d + 1 < state.day;
    const isMarket = isMarketDay(d + 1);
    ctx.fillStyle = isToday ? '#e8a91c' : isPast ? '#cbbd97' : '#f7efdd';
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    roundRect(ctx, cell.x + 1, cell.y + 2, cell.w - 2, cell.h - 4, 4);
    ctx.fill();
    ctx.stroke();
    if (isMarket) {
      ctx.fillStyle = '#c94f3d';
      ctx.beginPath();
      ctx.arc(cell.x + cell.w - 5, cell.y + 7, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, String(d + 1), cell.x + cell.w / 2, cell.y + 24, 11, isToday ? '#fff' : PALETTE.ink, 'center', isToday);
  }
}

function drawTopBar(ctx, state) {
  const bar = LAYOUT.topBar;
  ctx.fillStyle = '#5d8a43';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = '#4a7034';
  ctx.fillRect(bar.x, bar.y + bar.h - 4, bar.w, 4);
  text(ctx, '🌻 Mossgrove', 16, 40, 24, '#fff8e0', 'left', true);
  drawCalendar(ctx, state);
  // Coins, weather and music on the right.
  const weatherIcon = state.weather === 'rainy' ? '🌧️' : state.weather === 'cloudy' ? '☁️' : '☀️';
  text(ctx, `🪙 ${state.coins}`, 1050, 40, 20, '#ffe9a8', 'left', true);
  text(ctx, `${weatherIcon} ${state.weather}`, 1150, 40, 16, '#fff8e0', 'left', true);
  const music = musicButton();
  ctx.fillStyle = state.muted ? '#7a6a52' : '#f7efdd';
  roundRect(ctx, music.x, music.y, music.w, music.h, 6);
  ctx.fill();
  text(ctx, state.muted ? '🔇' : '♪', music.x + 16, music.y + 23, 16, PALETTE.ink, 'center');
}

function drawLeftRail(ctx, state) {
  const rail = LAYOUT.leftRail;
  panel(ctx, rail.x, rail.y, rail.w, 320, '🌱 Seed Store');
  text(ctx, 'click: pick · shift-click: buy', rail.x + 12, rail.y + 40, 10, PALETTE.inkSoft);
  CROP_ORDER.forEach((id, i) => {
    const r = seedRowRect(i);
    const crop = CROPS[id];
    const selected = state.selectedSeed === id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fffaf0';
    ctx.strokeStyle = selected ? '#e8a91c' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2.5 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    ctx.stroke();
    drawCrop(ctx, id, 4, r.x + 22, r.y + 30, 0.55);
    text(ctx, crop.name, r.x + 44, r.y + 18, 12, PALETTE.ink, 'left', true);
    text(ctx, `${crop.seedPrice}🪙 · ${crop.growDays}d`, r.x + 44, r.y + 34, 11, PALETTE.inkSoft);
    text(ctx, `×${state.seeds[id]}`, r.x + r.w - 10, r.y + 26, 14, PALETTE.ink, 'right', true);
  });

  panel(ctx, rail.x, rail.y + 336, rail.w, 180, '🧰 Tool Belt');
  // The belt buttons are narrow, so the can goes by its short name here;
  // the full name still shows in the hints below.
  const beltNames = { trowel: 'Trowel', can: 'Can', basket: 'Basket', shears: 'Shears' };
  TOOL_ORDER.forEach((id, i) => {
    const r = toolButtonRect(i);
    const tool = TOOLS[id];
    const active = state.tool === id;
    ctx.fillStyle = active ? '#cfe8b8' : '#fffaf0';
    ctx.strokeStyle = active ? '#5da244' : PALETTE.panelEdge;
    ctx.lineWidth = active ? 2.5 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    ctx.stroke();
    if (id === 'can') drawWateringCan(ctx, r.x + 20, r.y + 24, 0.62, -0.3);
    else text(ctx, id === 'trowel' ? '🪏' : id === 'basket' ? '🧺' : '✂', r.x + 20, r.y + 30, 18, PALETTE.ink, 'center');
    text(ctx, beltNames[id], r.x + 40, r.y + 22, 11, PALETTE.ink, 'left', true);
    text(ctx, `[${tool.key}]`, r.x + 40, r.y + 37, 10, PALETTE.inkSoft);
  });

  // Watering-can gauge: how much is left in the can in hand.
  const gaugeY = rail.y + 540;
  text(ctx, '💧 Water in can', rail.x + 12, gaugeY, 12, PALETTE.ink, 'left', true);
  text(ctx, `${state.canWater} / 100`, rail.x + rail.w - 12, gaugeY, 11, PALETTE.ink, 'right');
  ctx.fillStyle = '#e3d9bd';
  roundRect(ctx, rail.x + 12, gaugeY + 8, rail.w - 24, 14, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.water;
  const fillW = ((rail.w - 24) * state.canWater) / 100;
  if (fillW > 0) {
    roundRect(ctx, rail.x + 12, gaugeY + 8, Math.max(fillW, 14), 14, 7);
    ctx.fill();
  }
  text(ctx, 'Refill at the pond — free', rail.x + 12, gaugeY + 40, 11, PALETTE.inkSoft);
}

function drawRightRail(ctx, state) {
  const rail = LAYOUT.rightRail;
  panel(ctx, rail.x, rail.y, rail.w, 410, '🧺 Harvest Basket');
  let totalHarvest = 0;
  CROP_ORDER.forEach((id, i) => {
    const r = harvestRowRect(i);
    const crop = CROPS[id];
    const count = state.harvest[id];
    totalHarvest += count;
    ctx.fillStyle = count > 0 ? '#fffaf0' : '#efe6cf';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    drawCrop(ctx, id, 4, r.x + 18, r.y + 24, 0.45);
    text(ctx, crop.name, r.x + 38, r.y + 22, 12, PALETTE.ink, 'left', true);
    text(ctx, `×${count}  ·  ${sellPriceFor(id, state.day)}🪙 each`, r.x + r.w - 8, r.y + 22, 11, PALETTE.inkSoft, 'right');
  });
  const sell = sellAllButton();
  ctx.fillStyle = totalHarvest > 0 ? '#5da244' : '#a99e83';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 8);
  ctx.fill();
  text(ctx, totalHarvest > 0 ? `Sell all (${totalHarvest})` : 'Basket is empty', sell.x + sell.w / 2, sell.y + 24, 15, '#fff', 'center', true);
  if (isMarketDay(state.day)) {
    text(ctx, '🎪 Market day! Prices +25% today.', rail.x + 12, sell.y + 52, 12, '#c94f3d', 'left', true);
  } else {
    const nextMarket = SEASON.marketDayEvery - (state.day % SEASON.marketDayEvery);
    text(ctx, `Next market day in ${nextMarket} day${nextMarket === 1 ? '' : 's'} (+25%).`, rail.x + 12, sell.y + 52, 11, PALETTE.inkSoft);
  }

  const goalY = rail.y + 426;
  panel(ctx, rail.x, goalY, rail.w, 150, '🎯 Season Goal');
  const worth = seasonWorth(state);
  text(ctx, `Save Mossgrove: ${worth} / ${SEASON.goalCoins} coins`, rail.x + 12, goalY + 36, 13, PALETTE.ink, 'left', true);
  ctx.fillStyle = '#e3d9bd';
  roundRect(ctx, rail.x + 12, goalY + 48, rail.w - 24, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#e8a91c';
  const progress = Math.min(1, worth / SEASON.goalCoins);
  if (progress > 0) {
    roundRect(ctx, rail.x + 12, goalY + 48, Math.max((rail.w - 24) * progress, 16), 16, 8);
    ctx.fill();
  }
  text(ctx, `Day ${state.day} of ${SEASON.days} · ${state.harvestedCount} crops picked`, rail.x + 12, goalY + 88, 12, PALETTE.inkSoft);
  text(ctx, `Earned this season: ${state.earned}🪙`, rail.x + 12, goalY + 108, 12, PALETTE.inkSoft);
  text(ctx, 'Forecast:', rail.x + 12, goalY + 132, 12, PALETTE.ink, 'left', true);
  state.forecast.forEach((w, i) => {
    const icon = w === 'rainy' ? '🌧️' : w === 'cloudy' ? '☁️' : '☀️';
    const dayNumber = state.day + i + 1;
    const label = dayNumber > SEASON.days ? '🌻 End' : `${icon} Day ${dayNumber}`;
    text(ctx, label, rail.x + 84 + i * 58, goalY + 132, 11, PALETTE.inkSoft);
  });
}

function drawBottomBar(ctx, state) {
  const bar = LAYOUT.bottomBar;
  ctx.fillStyle = '#3a2f22';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  const hint =
    state.tool === 'can'
      ? 'Watering can in hand — click a bed to water, the pond to refill.'
      : state.tool === 'trowel'
        ? `Trowel in hand — planting ${CROPS[state.selectedSeed].name}. Click a plot.`
        : state.tool === 'basket'
          ? 'Basket in hand — click a READY crop to pick it.'
          : 'Shears in hand — click a weed or a grub to clear it.';
  text(ctx, hint, 16, bar.y + 26, 14, '#f7efdd');
  const end = endDayButton();
  ctx.fillStyle = '#e8a91c';
  roundRect(ctx, end.x, end.y, end.w, end.h, 8);
  ctx.fill();
  text(ctx, '🌙 End Day [Space]', end.x + end.w / 2, end.y + 28, 14, '#3a2f22', 'center', true);
  if (state.message) {
    text(ctx, state.message, 836, bar.y + 26, 13, '#ffe9a8', 'right');
  }
}

function drawDaySummary(ctx, state) {
  if (!state.daySummary) return;
  const s = state.daySummary;
  const lines = [];
  if (s.grew > 0) lines.push(`${s.grew} crops grew overnight.`);
  if (s.wilted > 0) lines.push(`${s.wilted} crops stalled — dry soil!`);
  if (s.events.rain) lines.push('Rain soaked every bed. Free watering!');
  if (s.events.weeds > 0) lines.push(`${s.events.weeds} weed${s.events.weeds > 1 ? 's' : ''} sprouted.`);
  if (s.events.grubs > 0) lines.push('A grub moved into a bed — shoo it!');
  if (s.eaten > 0) lines.push(`A grub ate ${s.eaten} crop${s.eaten > 1 ? 's' : ''}!`);
  if (lines.length === 0) lines.push('A quiet night in the garden.');
  const w = 420;
  const h = 64 + lines.length * 22;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = 120;
  ctx.fillStyle = 'rgba(58,47,34,0.85)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  text(ctx, `☀ Day ${s.day} begins`, x + w / 2, y + 32, 18, '#fff8e0', 'center', true);
  lines.forEach((line, i) => {
    text(ctx, line, x + w / 2, y + 62 + i * 22, 14, '#f7efdd', 'center');
  });
}

function drawEndScreen(ctx, state) {
  const won = state.phase === 'won';
  ctx.fillStyle = won ? 'rgba(93,138,67,0.92)' : 'rgba(58,47,34,0.92)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  text(ctx, won ? '🌻 Mossgrove is saved!' : '🍂 The season ends', 640, 260, 44, '#fff8e0', 'center', true);
  text(
    ctx,
    won
      ? `You raised ${seasonWorth(state)} coins — the garden blooms another year.`
      : `You raised ${seasonWorth(state)} of ${SEASON.goalCoins} coins. The garden will wait for next spring.`,
    640,
    320,
    20,
    '#f7efdd',
    'center',
  );
  text(ctx, `${state.harvestedCount} crops picked · ${state.earned} coins earned`, 640, 360, 18, '#ffe9a8', 'center');
  text(ctx, 'Click anywhere to plant a new season.', 640, 420, 16, '#fff8e0', 'center');
}

// The watering can follows the mouse while it is the tool in hand, tilted
// as if mid-pour, with droplets when it hovers a bed.
function drawCursorTool(ctx, state, time) {
  if (state.tool !== 'can' || state.phase !== 'playing') return;
  const x = state.mouseX;
  const y = state.mouseY;
  if (x === 0 && y === 0) return;
  const hoveringPlot = state.hoveredPlot >= 0;
  drawWateringCan(ctx, x + 8, y - 6, 0.85, hoveringPlot ? -0.55 : -0.3);
  if (hoveringPlot && state.canWater > 0) {
    ctx.fillStyle = '#4fa8d8';
    for (let i = 0; i < 3; i += 1) {
      const dropY = y + 14 + ((time / 6 + i * 14) % 42);
      ctx.beginPath();
      ctx.arc(x + 34 + i * 4, dropY, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawGame(ctx, state, time) {
  // Sky and grass, tinted by the hour: golden at dusk, fresh by day.
  const dusk = state.timeOfDay === 'dusk';
  ctx.fillStyle = dusk ? '#e8b06a' : PALETTE.grass;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = dusk ? '#c98f4e' : PALETTE.grassDark;
  for (let i = 0; i < 40; i += 1) {
    const gx = (i * 137) % CANVAS_WIDTH;
    const gy = 70 + ((i * 89) % 680);
    ctx.beginPath();
    ctx.arc(gx, gy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Garden paths between the beds: one between the upper and lower beds,
  //  one along the foot of the last bed.
  ctx.fillStyle = PALETTE.path;
  ctx.fillRect(208, 344, 792, 12);
  ctx.fillRect(208, 604, 792, 12);

  drawTopBar(ctx, state);
  drawLeftRail(ctx, state);
  drawRightRail(ctx, state);
  // Beds
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      drawPlot(ctx, state, state.plots[row * 6 + col], row, col, time);
    }
  }
  drawPond(ctx, state);
  drawBottomBar(ctx, state);
  drawDaySummary(ctx, state);
  if (state.phase !== 'playing') drawEndScreen(ctx, state);
  drawCursorTool(ctx, state, time);
  if (dusk) {
    ctx.fillStyle = 'rgba(232,150,60,0.12)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }
}
