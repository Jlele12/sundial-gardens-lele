// main.js — boots Sundial Gardens: builds the world from the URL seed, drives
// it with input.js, paints it through render.js, and hands the screenshot
// scenes to shots.js. Nothing else knows about the DOM.
import { createWorld, endDay } from './world.js';
import { render } from './render.js';
import { makeView, onMove, onClick, onKey, selectSeed } from './input.js';
import { applyShot } from './shots.js';
import { blip } from './audio.js';
import { LAYOUT } from './config.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);

const world = applyShot(createWorld(seed), params);
const view = makeView();
// A screenshot scene puts the gardener's hand mid-garden: the carried tool
// (can, seed pouch, shovel or hand) shows where the work is happening.
if (params.get('shot')) view.cursor = { x: LAYOUT.bedX + 318, y: LAYOUT.bedY + 145 };

canvas.addEventListener('mousemove', (e) => {
  const { x, y } = pos(e);
  onMove(world, view, x, y);
});

canvas.addEventListener('click', (e) => {
  const { x, y } = pos(e);
  selectSeed(world, x, y);
  onClick(world, view, x, y);
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  onKey(world, e.key);
});

function pos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * canvas.width,
    y: ((e.clientY - r.top) / r.height) * canvas.height,
  };
}

function frame() {
  render(ctx, world, view);
  requestAnimationFrame(frame);
}
frame();
