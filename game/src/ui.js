// ui.js — the HUD panels drawn on the canvas: the season calendar strip,
// the coin purse, the seed pouch and harvest basket, the shop, the toolbar
// and the end-day button. Hit-testing for all of them lives in input.js.
import { PALETTE, SEASON_DAYS, SEASONS, LAYOUT, TOOLS, CAN_CAPACITY } from './config.js';
import { CROPS, sellValue } from './crops.js';
import { season, sellValueFor } from './world.js';

const TOOL_LABELS = { hand: 'Hand', water: 'Can', seed: 'Seed', shovel: 'Shovel' };
const CROP_KEYS = Object.keys(CROPS);

export function drawHud(ctx, world, view) {
  const p = LAYOUT;
  panel(ctx, p.panelX, p.panelY, p.panelW, p.panelH);
  title(ctx, 'Sundial Gardens', p.panelX + 18, p.panelY + 34);
  calendar(ctx, world, p.panelX + 18, p.panelY + 52);
  purse(ctx, world, p.panelX + 18, p.panelY + 134);
  toolbar(ctx, world, p.panelX + 18, p.panelY + 166, view);
  seedPouch(ctx, world, p.panelX + 18, p.panelY + 240, view);
  shop(ctx, world, p.panelX + 18, p.panelY + 390, view);
  endDayButton(ctx, p.panelX + 18, p.panelY + 560, view);
  journal(ctx, world, p.panelX - 40, 690);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - 14, y - 14, w + 28, h + 28, 14);
  ctx.fill();
  ctx.stroke();
}

function title(ctx, text, x, y) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 26px Georgia';
  ctx.fillText(text, x, y);
}

// The season's calendar: one cell per day, today filled, season name above.
function calendar(ctx, world, x, y) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px Georgia';
  ctx.fillText(`Day ${world.day} of ${season(world)}`, x, y + 14);
  const cell = 28;
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const cx = x + (d - 1) * (cell + 4);
    ctx.fillStyle = d === world.day ? PALETTE.accent : d < world.day ? '#cbbfa3' : '#e7dcbc';
    ctx.beginPath();
    ctx.roundRect(cx, y + 22, cell, cell, 5);
    ctx.fill();
    ctx.fillStyle = d === world.day ? '#fff6e0' : PALETTE.ink;
    ctx.font = '11px Georgia';
    ctx.fillText(String(d), cx + cell / 2 - 3, y + 40);
  }
  ctx.font = '12px Georgia';
  ctx.fillStyle = '#6d5c40';
  ctx.fillText(`Seasons: ${SEASONS.join(' \u2192 ')} \u2014 each 12 days`, x, y + 66);
}

function purse(ctx, world, x, y) {
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x + 10, y + 4, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px Georgia';
  ctx.fillText(`${world.coins} coins`, x + 26, y + 9);
  ctx.font = '13px Georgia';
  ctx.fillText(`Can: ${world.can}/${CAN_CAPACITY} water`, x + 150, y + 9);
}

const TOOL_ICONS = { hand: '\u270b', water: '\ud83e\udd7f', seed: '\ud83c\udf31', shovel: '\u26cf' };

function toolbar(ctx, world, x, y, view) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 14px Georgia';
  ctx.fillText('Tools (1-4)', x, y + 12);
  TOOLS.forEach((t, i) => {
    const bx = x + i * 74;
    const active = world.tool === t;
    ctx.fillStyle = active ? PALETTE.accent : '#e7dcbc';
    ctx.beginPath();
    ctx.roundRect(bx, y + 20, 66, 40, 8);
    ctx.fill();
    ctx.fillStyle = active ? '#fff6e0' : PALETTE.ink;
    ctx.font = '16px Georgia';
    ctx.fillText(`${TOOL_ICONS[t]} ${TOOL_LABELS[t]}`, bx + 8, y + 46);
    ctx.font = '10px Georgia';
    ctx.fillStyle = '#6d5c40';
    ctx.fillText(String(i + 1), bx + 4, y + 32);
  });
}

// Seed pouch (what you hold) and the harvest basket's going rate.
function seedPouch(ctx, world, x, y, view) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 14px Georgia';
  ctx.fillText(`Seed pouch \u2014 ${world.selectedSeed ? CROPS[world.selectedSeed].name + ' selected' : 'select a seed'}`, x, y + 12);
  CROP_KEYS.forEach((k, i) => {
    const c = CROPS[k];
    const bx = x + (i % 3) * 132;
    const by = y + 22 + Math.floor(i / 3) * 44;
    const have = world.seeds[k] || 0;
    ctx.fillStyle = world.selectedSeed === k ? '#f3e2b8' : '#e7dcbc';
    ctx.beginPath();
    ctx.roundRect(bx, by, 124, 36, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '13px Georgia';
    ctx.fillText(`${c.name} \u00d7${have}`, bx + 8, by + 16);
    ctx.font = '11px Georgia';
    ctx.fillStyle = '#6d5c40';
    ctx.fillText(`sells ${sellValueFor(world, k)}${c.season === season(world) ? ' \u2600' : ''}`, bx + 8, by + 30);
  });
  ctx.font = '11px Georgia';
  ctx.fillStyle = '#6d5c40';
  ctx.fillText('\u2600 = in season now, pays half again', x, y + 116);
}

function shop(ctx, world, x, y, view) {
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 14px Georgia';
  ctx.fillText('Seed shop', x, y + 12);
  CROP_KEYS.forEach((k, i) => {
    const c = CROPS[k];
    const bx = x + (i % 3) * 132;
    const by = y + 22 + Math.floor(i / 3) * 40;
    const afford = world.coins >= c.seedCost;
    ctx.fillStyle = afford ? '#dcead0' : '#e2d6c2';
    ctx.beginPath();
    ctx.roundRect(bx, by, 124, 32, 8);
    ctx.fill();
    ctx.fillStyle = afford ? PALETTE.ink : '#8a7a60';
    ctx.font = '13px Georgia';
    ctx.fillText(`buy ${c.name}`, bx + 8, by + 14);
    ctx.font = '11px Georgia';
    ctx.fillText(`${c.seedCost}c \u00b7 ${c.stageDays}d/stage`, bx + 8, by + 27);
  });
}

function endDayButton(ctx, x, y, view) {
  ctx.fillStyle = view.hoverEndDay ? '#b25c1d' : PALETTE.accent;
  ctx.beginPath();
  ctx.roundRect(x, y, 200, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 17px Georgia';
  ctx.fillText('End day (Space)', x + 26, y + 29);
}

function journal(ctx, world, x, y) {
  ctx.fillStyle = 'rgba(255,246,224,0.85)';
  ctx.beginPath();
  ctx.roundRect(x - 6, y - 16, 700, 48, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '12px Georgia';
  world.log.slice(0, 2).forEach((line, i) => ctx.fillText(line, x, y + i * 18));
}
