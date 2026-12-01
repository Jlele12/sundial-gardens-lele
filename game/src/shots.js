// shots.js — the deterministic screenshot states. A `?shot=`&seed=` query in
// the URL drives the world to a scripted mid-game position so every cover
// image is a real render of the game's own code and never a mock-up.
import { createWorld, plant, water, refill, endDay } from './world.js';
import { CAN_CAPACITY } from './config.js';

// Grow a bed straight to a chosen stage by cycling watered days (enough of
// them for every stage the target needs, season slowdown included).
function growTo(world, col, row, stage) {
  const bed = world.beds[row * 4 + col];
  if (!bed) return;
  let guard = 0;
  while (bed.crop && bed.stage < stage && guard++ < 100) {
    bed.watered = true;
    endDay(world);
  }
}

// A well-stocked pouch for the scene, so the gardener is mid-work, not broke.
function stockPouch(world, coins) {
  world.seeds = { pea: 4, carrot: 3, tomato: 3, sunflower: 2, pumpkin: 2 };
  world.coins = coins;
}

const SHOTS = {
  // A fresh garden: morning of day 1, full can, two beds already planted.
  start(world) {
    stockPouch(world, 12);
    plant(world, world.beds[1], 'pea');
    plant(world, world.beds[4], 'carrot');
    world.beds[1].watered = true;
    world.can = CAN_CAPACITY - 1;
  },
  // Mid-season: several crops at different stages, two beds watered today.
  mid(world) {
    stockPouch(world, 19);
    plant(world, world.beds[0], 'pea');
    plant(world, world.beds[1], 'tomato');
    plant(world, world.beds[2], 'pea');
    plant(world, world.beds[4], 'carrot');
    plant(world, world.beds[5], 'sunflower');
    plant(world, world.beds[8], 'pumpkin');
    growTo(world, 0, 0, 2);
    growTo(world, 1, 1, 1);
    growTo(world, 0, 2, 3);
    world.beds[1].watered = true;
    world.beds[5].watered = true;
    world.can = CAN_CAPACITY - 2;
  },
  // Late season: a ripe harvest ready, the shop well used, the can half out.
  late(world) {
    stockPouch(world, 27);
    plant(world, world.beds[1], 'tomato');
    plant(world, world.beds[2], 'carrot');
    plant(world, world.beds[5], 'sunflower');
    plant(world, world.beds[6], 'tomato');
    plant(world, world.beds[9], 'pumpkin');
    growTo(world, 1, 0, 3);
    growTo(world, 2, 1, 3);
    growTo(world, 2, 2, 2);
    world.can = 2;
    world.beds[9].watered = true;
  },
  // Harvest day: everything ripe at once, purse full, a perfect final screen.
  end(world) {
    stockPouch(world, 41);
    plant(world, world.beds[1], 'tomato');
    plant(world, world.beds[2], 'carrot');
    plant(world, world.beds[5], 'sunflower');
    plant(world, world.beds[6], 'carrot');
    growTo(world, 1, 0, 3);
    growTo(world, 2, 1, 3);
    growTo(world, 1, 3, 3);
    world.can = 4;
    world.tool = 'hand';
  },
};

export function applyShot(world, params) {
  const shot = params.get('shot');
  if (!shot || !SHOTS[shot]) return world;
  SHOTS[shot](world);
  world.log.unshift(`Screenshot scene: ${shot}.`);
  return world;
}
