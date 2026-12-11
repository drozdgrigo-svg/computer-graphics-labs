const LOGIC_W = 40, LOGIC_H = 30, SCALE = 12;
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let grid = [];

function initGrid() {
  grid = Array.from({ length: LOGIC_H }, () => Array(LOGIC_W).fill(0));
}

function putPixel(x, y, val) {
  if (x < 0 || y < 0 || x >= LOGIC_W || y >= LOGIC_H) return;
  grid[y][x] = val;
}

function drawGrid() {
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < LOGIC_H; y++) {
    for (let x = 0; x < LOGIC_W; x++) {
      if (grid[y][x] === 1) { ctx.fillStyle = '#111'; ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE); }
      else if (grid[y][x] === 2) { ctx.fillStyle = '#60a5fa'; ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE); }
    }
  }
  ctx.strokeStyle = '#e8e8e8';
  for (let x = 0; x <= LOGIC_W; x++) { ctx.beginPath(); ctx.moveTo(x * SCALE, 0); ctx.lineTo(x * SCALE, LOGIC_H * SCALE); ctx.stroke(); }
  for (let y = 0; y <= LOGIC_H; y++) { ctx.beginPath(); ctx.moveTo(0, y * SCALE); ctx.lineTo(LOGIC_W * SCALE, y * SCALE); ctx.stroke(); }
}

function lineBresenham(x1, y1, x2, y2) {
  let dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
  let sx = x1 < x2 ? 1 : -1, sy = y1 < y2 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    putPixel(x1, y1, 1);
    if (x1 === x2 && y1 === y2) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x1 += sx; }
    if (e2 < dx) { err += dx; y1 += sy; }
  }
}

function drawPolygon(points) {
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i + 1) % points.length];
    lineBresenham(a.x, a.y, b.x, b.y);
  }
}

const presets = {
  rect: [{x:8,y:6},{x:28,y:6},{x:28,y:20},{x:8,y:20}],
  tri: [{x:20,y:4},{x:32,y:22},{x:8,y:22}],
  pent: [{x:20,y:3},{x:30,y:10},{x:26,y:22},{x:14,y:22},{x:10,y:10}],
  concave: [{x:10,y:5},{x:30,y:5},{x:30,y:20},{x:20,y:12},{x:10,y:20}]
};

function floodFill(sx, sy) {
  if (grid[sy][sx] !== 0) return;
  const stack = [{x:sx, y:sy}];
  while (stack.length) {
    const {x, y} = stack.pop();
    if (x < 0 || y < 0 || x >= LOGIC_W || y >= LOGIC_H) continue;
    if (grid[y][x] !== 0) continue;
    grid[y][x] = 2;
    stack.push({x:x+1,y}, {x:x-1,y}, {x,y:y+1}, {x,y:y-1});
  }
}

function scanlineFill(points) {
  for (let y = 0; y < LOGIC_H; y++) {
    const xs = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i+1)%points.length];
      if (a.y === b.y) continue;
      const yMin = Math.min(a.y, b.y), yMax = Math.max(a.y, b.y);
      if (y < yMin || y >= yMax) continue;
      const x = a.x + (y - a.y) * (b.x - a.x) / (b.y - a.y);
      xs.push(x);
    }
    xs.sort((a,b) => a - b);
    for (let i = 0; i < xs.length; i += 2) {
      if (i+1 >= xs.length) break;
      const xStart = Math.ceil(xs[i]), xEnd = Math.floor(xs[i+1]);
      for (let x = xStart; x <= xEnd; x++) putPixel(x, y, 2);
    }
  }
}

function loadPreset() {
  initGrid();
  const key = document.getElementById('preset').value;
  drawPolygon(presets[key]);
  drawGrid();
}

document.getElementById('preset').addEventListener('change', loadPreset);
document.getElementById('floodBtn').addEventListener('click', () => {
  document.getElementById('info').textContent = 'Кликните внутри контура';
});
document.getElementById('scanBtn').addEventListener('click', () => {
  const key = document.getElementById('preset').value;
  initGrid();
  drawPolygon(presets[key]);
  scanlineFill(presets[key]);
  drawGrid();
});
document.getElementById('clearBtn').addEventListener('click', loadPreset);
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - rect.left) / SCALE);
  const y = Math.floor((e.clientY - rect.top) / SCALE);
  floodFill(x, y);
  drawGrid();
});
loadPreset();
