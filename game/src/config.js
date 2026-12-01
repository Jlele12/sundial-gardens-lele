// config.js — every tunable of Sundial Gardens in one place: the bed grid,
// the clock (a season is SEASON_DAYS days long), tool ids and the palette the
// renderer paints with. Nothing else in the game hard-codes a number.
export const GRID_COLS = 4;
export const GRID_ROWS = 3;

export const SEASON_DAYS = 12;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const START_COINS = 12;

// Tool ids; the toolbar renders them in this order and keys 1..4 pick them.
export const TOOLS = ['hand', 'water', 'seed', 'shovel'];
export const CAN_CAPACITY = 4;

// Palette — an earthy, late-afternoon garden: warm soil, muted leaf greens,
// a sky that warms toward the horizon. One source of truth for render.js.
export const PALETTE = {
  skyTop: '#9fc7e8',
  skyLow: '#e8d9b0',
  grass: '#7aa85c',
  grassDark: '#64914b',
  soilDry: '#a9825a',
  soilWet: '#7c5a38',
  bedFrame: '#8a6844',
  panel: '#f6eed7',
  panelEdge: '#5b4a32',
  ink: '#3a2f1e',
  accent: '#c96f2f',
  water: '#4f9ec4',
  gold: '#e3b53c',
};

// Canvas layout: beds on the left, HUD panel on the right.
export const LAYOUT = {
  bedX: 60,
  bedY: 130,
  bedW: 150,
  bedH: 130,
  bedGap: 18,
  panelX: 800,
  panelY: 40,
  panelW: 420,
  panelH: 640,
};
