// world.js — the rules of the garden. Beds, water, growth and the day clock
// live here and nowhere else; render.js and input.js only read and command it.
import { GRID_COLS, GRID_ROWS, SEASON_DAYS, SEASONS, START_COINS, CAN_CAPACITY } from './config.js';
import { MAX_STAGE, stageDays, CROPS, sellValue } from './crops.js';

export function createWorld(seed) {
  const beds = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
    beds.push({ crop: null, stage: -1, stageProgress: 0, watered: false, tilled: true });
  }
  return {
    seed,
    day: 1,
    seasonIndex: 0,
    coins: START_COINS,
    can: CAN_CAPACITY,
    tool: 'water',
    selectedSeed: 'pea',
    seeds: { pea: 3, carrot: 1, tomato: 0, sunflower: 0, pumpkin: 0 },
    beds,
    log: ['You inherit a small garden and a full watering can.'],
  };
}

export function season(world) {
  return SEASONS[world.seasonIndex];
}

export function bedAt(world, col, row) {
  if (col < 0 || row < 0 || col >= GRID_COLS || row >= GRID_ROWS) return null;
  return world.beds[row * GRID_COLS + col];
}

export function canPlant(world, bed, cropKey) {
  return bed && bed.tilled && !bed.crop && (world.seeds[cropKey] || 0) > 0;
}

export function plant(world, bed, cropKey) {
  if (!canPlant(world, bed, cropKey)) return false;
  world.seeds[cropKey]--;
  bed.crop = cropKey;
  bed.stage = 0;
  bed.stageProgress = 0;
  world.log.unshift(`Planted ${CROPS[cropKey].name}.`);
  return true;
}

export function water(world, bed) {
  if (!bed || !bed.crop || bed.watered || world.can <= 0) return false;
  bed.watered = true;
  world.can--;
  world.log.unshift('Watered the bed.');
  return true;
}

export function refill(world) {
  world.can = CAN_CAPACITY;
  world.log.unshift('Refilled the watering can at the well.');
}

export function harvest(world, bed) {
  if (!bed || bed.stage !== MAX_STAGE) return false;
  const value = sellValueFor(world, bed.crop);
  world.coins += value;
  world.log.unshift(`Harvested ${CROPS[bed.crop].name} for ${value} coins.`);
  bed.crop = null;
  bed.stage = -1;
  bed.stageProgress = 0;
  bed.watered = false;
  return true;
}

// Price the crop at today's season so the panel can show it before harvest.
export function sellValueFor(world, cropKey) {
  return sellValue(cropKey, season(world));
}

export function clearBed(world, bed) {
  if (!bed || !bed.crop) return false;
  world.log.unshift(`Cleared the ${CROPS[bed.crop].name}.`);
  bed.crop = null;
  bed.stage = -1;
  bed.stageProgress = 0;
  bed.watered = false;
  return true;
}

export function buySeed(world, cropKey) {
  const c = CROPS[cropKey];
  if (world.coins < c.seedCost) return false;
  world.coins -= c.seedCost;
  world.seeds[cropKey] = (world.seeds[cropKey] || 0) + 1;
  world.log.unshift(`Bought a ${c.name} seed.`);
  return true;
}

// End the day: watered beds grow, soil dries, the calendar turns.
export function endDay(world) {
  for (const bed of world.beds) {
    if (!bed.crop) continue;
    if (bed.watered) {
      bed.stageProgress++;
      if (bed.stage < MAX_STAGE && bed.stageProgress >= stageDays(bed.crop, season(world))) {
        bed.stage++;
        bed.stageProgress = 0;
      }
    }
    bed.watered = false;
  }
  world.can = CAN_CAPACITY;
  world.day++;
  if (world.day > SEASON_DAYS) {
    world.day = 1;
    world.seasonIndex = (world.seasonIndex + 1) % SEASONS.length;
    world.log.unshift(`${season(world)} begins. The garden turns a new page.`);
  }
  return world;
}
