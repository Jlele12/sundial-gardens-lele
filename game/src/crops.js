// crops.js — the seed catalog. Each crop pays off on a different schedule:
// peas are quick pocket money, pumpkins are a season-long bet, and every crop
// has a home season where its sell value blooms. Stage names drive both the
// renderer and the growth clock in world.js.
export const CROPS = {
  pea: {
    name: 'Moonpea',
    seedCost: 3,
    value: 6,
    stageDays: 1,
    season: 'Spring',
    colors: ['#79b851', '#bfe08a', '#d8ecc0'],
  },
  carrot: {
    name: 'Emberroot',
    seedCost: 5,
    value: 12,
    stageDays: 2,
    season: 'Autumn',
    colors: ['#5f9e44', '#8fbf5e', '#e07830'],
  },
  tomato: {
    name: 'Duskfruit',
    seedCost: 8,
    value: 20,
    stageDays: 2,
    season: 'Summer',
    colors: ['#569345', '#7cb457', '#d4452e'],
  },
  sunflower: {
    name: 'Solarcrown',
    seedCost: 11,
    value: 30,
    stageDays: 3,
    season: 'Summer',
    colors: ['#4f8a3f', '#87b452', '#f0c23c'],
  },
  pumpkin: {
    name: 'Gloamkin',
    seedCost: 14,
    value: 46,
    stageDays: 4,
    season: 'Autumn',
    colors: ['#4b7f3c', '#6f9e4a', '#e07a1f'],
  },
};

export const MAX_STAGE = 3; // 0 seedling, 1 young, 2 budding, 3 ripe
export const STAGE_NAMES = ['sprout', 'young', 'budding', 'ripe'];

// Sell price after the home-season bonus is applied.
export function sellValue(cropKey, season) {
  const c = CROPS[cropKey];
  return c.season === season ? Math.round(c.value * 1.5) : c.value;
}

// Days a stage takes when the bed is watered; an out-of-season crop grows one
// day slower, so planting what the calendar rewards is a real choice.
export function stageDays(cropKey, season) {
  const c = CROPS[cropKey];
  return c.season === season ? c.stageDays : c.stageDays + 1;
}
