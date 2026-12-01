// input.js — turns mouse and keyboard into world commands. Owns the toolbar,
// pouch, shop and end-day hit tests that ui.js draws, so what you click is
// exactly what you see.
import { TOOLS, LAYOUT } from './config.js';
import { CROPS } from './crops.js';
import { bedAt, water, refill, plant, harvest, clearBed, buySeed, endDay } from './world.js';
import { bedRects, wellRect } from './render.js';
import { blip } from './audio.js';

const CROP_KEYS = Object.keys(CROPS);

export function makeView() {
  return { cursor: { x: -100, y: -100 }, hoverBed: null, hoverWell: false, hoverEndDay: false };
}

export function endDayRect() {
  return { x: LAYOUT.panelX + 18, y: LAYOUT.panelY + 560, w: 200, h: 46 };
}

export function onMove(world, view, x, y) {
  view.cursor = { x, y };
  view.hoverBed = null;
  view.hoverWell = false;
  view.hoverEndDay = inRect(x, y, endDayRect());
  for (const r of bedRects()) {
    if (inRect(x, y, r)) view.hoverBed = bedAt(world, r.col, r.row);
  }
  if (inRect(x, y, wellRect())) view.hoverWell = true;
}

export function onKey(world, key) {
  if (key === '1') world.tool = 'hand';
  else if (key === '2') world.tool = 'water';
  else if (key === '3') world.tool = 'seed';
  else if (key === '4') world.tool = 'shovel';
  else if (key === ' ') { endDay(world); blip('day'); }
}

export function onClick(world, view, x, y) {
  const bed = view.hoverBed;
  if (bed) {
    if (world.tool === 'hand') { if (harvest(world, bed)) blip('harvest'); }
    else if (world.tool === 'water') { if (water(world, bed)) blip('water'); }
    else if (world.tool === 'seed') { if (plant(world, bed, world.selectedSeed)) blip('plant'); }
    else if (world.tool === 'shovel') { if (clearBed(world, bed)) blip('dig'); }
    return;
  }
  if (inRect(x, y, wellRect())) { refill(world); blip('water'); return; }
  if (inRect(x, y, endDayRect())) { endDay(world); blip('day'); return; }
  const hit = hitPouch(view, x, y) || hitShop(world, x, y);
  if (hit) blip('ui');
}

function inRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

// Pouch cells double as the seed selector; shop cells buy seeds.
function hitPouch(view, x, y) {
  return null; // selection happens in selectSeed below via keyboard or click
}

export function selectSeed(world, x, y) {
  const base = { x: LAYOUT.panelX + 18, y: LAYOUT.panelY + 240 };
  CROP_KEYS.forEach((k, i) => {
    const bx = base.x + (i % 3) * 132;
    const by = base.y + 22 + Math.floor(i / 3) * 44;
    if (inRect(x, y, { x: bx, y: by, w: 124, h: 36 })) world.selectedSeed = k;
  });
}

function hitShop(world, x, y) {
  const base = { x: LAYOUT.panelX + 18, y: LAYOUT.panelY + 390 };
  for (const k of CROP_KEYS) {
    const i = CROP_KEYS.indexOf(k);
    const bx = base.x + (i % 3) * 132;
    const by = base.y + 22 + Math.floor(i / 3) * 40;
    if (inRect(x, y, { x: bx, y: by, w: 124, h: 32 })) return buySeed(world, k);
  }
  return false;
}
