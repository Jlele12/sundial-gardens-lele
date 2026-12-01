// render.js — everything drawn: sky, lawn, the bed grid with plants at each
// growth stage, the well, and it delegates the HUD panels to ui.js.
import { PALETTE, GRID_COLS, GRID_ROWS, LAYOUT, TOOLS, CAN_CAPACITY } from './config.js';
import { CROPS, MAX_STAGE, STAGE_NAMES } from './crops.js';
import { drawHud } from './ui.js';

function bedRect(col, row) {
  return {
    x: LAYOUT.bedX + col * (LAYOUT.bedW + LAYOUT.bedGap),
    y: LAYOUT.bedY + row * (LAYOUT.bedH + LAYOUT.bedGap),
    w: LAYOUT.bedW,
    h: LAYOUT.bedH,
  };
}

export function bedRects() {
  const rects = [];
  for (let r = 0; r < GRID_ROWS; r++)
    for (let c = 0; c < GRID_COLS; c++) rects.push({ col: c, row: r, ...bedRect(c, r) });
  return rects;
}

export function wellRect() {
  return { x: LAYOUT.bedX, y: 40, w: 70, h: 70 };
}

export function render(ctx, world, view) {
  drawSky(ctx, world);
  drawLawn(ctx);
  drawWell(ctx, view.hoverWell);
  for (const rect of bedRects()) drawBed(ctx, world, rect, view);
  drawHud(ctx, world, view);
  drawCarriedTool(ctx, world, view);
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(255,244,214,0.9)';
  ctx.beginPath();
  ctx.arc(1180, 70, 34, 0, Math.PI * 2);
  ctx.fill();
}

function drawLawn(ctx) {
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 480, 1280, 240);
  ctx.fillStyle = PALETTE.grassDark;
  for (let x = 0; x < 1280; x += 26) {
    ctx.fillRect(x, 500 + ((x * 7) % 90), 14, 5);
  }
}

function drawWell(ctx, hovered) {
  const w = wellRect();
  ctx.fillStyle = hovered ? '#8f9aa6' : '#77828c';
  ctx.fillRect(w.x, w.y + 24, w.w, w.h - 24);
  ctx.fillStyle = '#5d6770';
  ctx.fillRect(w.x - 6, w.y + 20, w.w + 12, 10);
  ctx.fillStyle = PALETTE.water;
  ctx.beginPath();
  ctx.ellipse(w.x + w.w / 2, w.y + 42, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a3d2c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w.x + 12, w.y + 24);
  ctx.lineTo(w.x + 12, w.y);
  ctx.lineTo(w.x + w.w - 12, w.y);
  ctx.lineTo(w.x + w.w - 12, w.y + 24);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '12px Georgia';
  ctx.fillText('well', w.x + 22, w.y + 66);
}

function drawBed(ctx, world, rect, view) {
  const bed = world.beds[rect.row * GRID_COLS + rect.col];
  ctx.fillStyle = PALETTE.bedFrame;
  ctx.fillRect(rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12);
  ctx.fillStyle = bed.watered ? PALETTE.soilWet : PALETTE.soilDry;
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  // furrow rows give the soil texture
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let y = rect.y + 18; y < rect.y + rect.h; y += 22) ctx.fillRect(rect.x + 8, y, rect.w - 16, 4);
  if (bed.crop) drawPlant(ctx, rect, bed);
  if (view.hoverBed === bed) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.strokeRect(rect.x + 1, rect.y + 1, rect.w - 2, rect.h - 2);
  }
}

// One plant painter per stage; a plant is recognisable at every stage.
function drawPlant(ctx, rect, bed) {
  const c = CROPS[bed.crop];
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2 + 14;
  ctx.strokeStyle = '#3f6b2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 22);
  ctx.lineTo(cx, cy - 8);
  ctx.stroke();
  const [leaf, mid, ripe] = c.colors;
  if (bed.stage === 0) {
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 7, cy - 6, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 7, cy - 6, 9, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (bed.stage === 1) {
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy - 14, 13, 7, -0.6, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, cy - 14, 13, 7, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (bed.stage === 2) {
    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.ellipse(cx - 15, cy - 24, 15, 8, -0.6, 0, Math.PI * 2);
    ctx.ellipse(cx + 15, cy - 24, 15, 8, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ripe;
    ctx.beginPath();
    ctx.arc(cx, cy - 30, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    drawRipe(ctx, bed.crop, cx, cy - 34);
  }
  if (bed.stage === MAX_STAGE) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 12px Georgia';
    ctx.fillText('ripe!', cx - 20, rect.y + 20);
  }
}

function drawRipe(ctx, crop, cx, cy) {
  ctx.lineWidth = 4;
  if (crop === 'pea') {
    ctx.fillStyle = '#bfe08a';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f6b2f';
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(cx, cy + i * 10, 4, 0, Math.PI * 2); ctx.fill(); }
  } else if (crop === 'carrot') {
    ctx.fillStyle = '#e07830';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 12);
    ctx.lineTo(cx + 10, cy - 12);
    ctx.lineTo(cx, cy + 26);
    ctx.closePath();
    ctx.fill();
  } else if (crop === 'tomato') {
    ctx.fillStyle = '#d4452e';
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f6b2f';
    ctx.fillRect(cx - 3, cy - 20, 6, 10);
  } else if (crop === 'sunflower') {
    ctx.fillStyle = '#f0c23c';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16, 9, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a1f';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#e07a1f';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 6, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a8a3c';
    ctx.fillRect(cx - 3, cy - 16, 6, 10);
  }
}

// The tool the gardener holds follows the cursor: the watering can literally
// sits in the hand when water is the selected tool.
function drawCarriedTool(ctx, world, view) {
  const { x, y } = view.cursor;
  ctx.save();
  ctx.translate(x, y);
  if (world.tool === 'water') {
    ctx.fillStyle = PALETTE.water;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2f6d8c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.quadraticCurveTo(26, -10, 30, 4);
    ctx.stroke();
  } else if (world.tool === 'seed') {
    ctx.fillStyle = '#c9a36a';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a4632';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (world.tool === 'shovel') {
    ctx.strokeStyle = '#6b5334';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.lineTo(8, -12);
    ctx.stroke();
    ctx.fillStyle = '#9aa4ad';
    ctx.beginPath();
    ctx.arc(10, -16, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#c96f2f';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a3f14';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 14, -0.6, 0.6);
    ctx.stroke();
  }
  ctx.restore();
}
