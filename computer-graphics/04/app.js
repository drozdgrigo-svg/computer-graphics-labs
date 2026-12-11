const LOGIC_W = 40, LOGIC_H = 30, SCALE = 12;
const INSIDE = 0, LEFT = 1, RIGHT = 2, BOTTOM = 4, TOP = 8;
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

function putPixel(x, y, color = '#111') {
  if (x < 0 || y < 0 || x >= LOGIC_W || y >= LOGIC_H) return;
  ctx.fillStyle = color;
  ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
}

function clearCanvas() {
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#e8e8e8';
  for (let x = 0; x <= LOGIC_W; x++) { ctx.beginPath(); ctx.moveTo(x * SCALE, 0); ctx.lineTo(x * SCALE, LOGIC_H * SCALE); ctx.stroke(); }
  for (let y = 0; y <= LOGIC_H; y++) { ctx.beginPath(); ctx.moveTo(0, y * SCALE); ctx.lineTo(LOGIC_W * SCALE, y * SCALE); ctx.stroke(); }
}

function getCode(x, y, rect) {
  let code = INSIDE;
  if (x < rect.xmin) code |= LEFT;
  else if (x > rect.xmax) code |= RIGHT;
  if (y < rect.ymin) code |= TOP;
  else if (y > rect.ymax) code |= BOTTOM;
  return code;
}

function clipLine(x1, y1, x2, y2, rect) {
  let code1 = getCode(x1, y1, rect);
  let code2 = getCode(x2, y2, rect);
  let accept = false;
  while (true) {
    if (!(code1 | code2)) { accept = true; break; }
    if (code1 & code2) break;
    const codeOut = code1 ? code1 : code2;
    let x, y;
    if (codeOut & TOP) {
      x = x1 + (x2 - x1) * (rect.ymin - y1) / (y2 - y1);
      y = rect.ymin;
    } else if (codeOut & BOTTOM) {
      x = x1 + (x2 - x1) * (rect.ymax - y1) / (y2 - y1);
      y = rect.ymax;
    } else if (codeOut & RIGHT) {
      y = y1 + (y2 - y1) * (rect.xmax - x1) / (x2 - x1);
      x = rect.xmax;
    } else {
      y = y1 + (y2 - y1) * (rect.xmin - x1) / (x2 - x1);
      x = rect.xmin;
    }
    if (codeOut === code1) { x1 = x; y1 = y; code1 = getCode(x1, y1, rect); }
    else { x2 = x; y2 = y; code2 = getCode(x2, y2, rect); }
  }
  return accept ? { x1, y1, x2, y2 } : null;
}

function lineBresenham(x1, y1, x2, y2, color) {
  x1 = Math.round(x1); y1 = Math.round(y1); x2 = Math.round(x2); y2 = Math.round(y2);
  let dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
  let sx = x1 < x2 ? 1 : -1, sy = y1 < y2 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    putPixel(x1, y1, color);
    if (x1 === x2 && y1 === y2) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x1 += sx; }
    if (e2 < dx) { err += dx; y1 += sy; }
  }
}

function draw() {
  const rect = {
    xmin: +document.getElementById('xmin').value,
    ymin: +document.getElementById('ymin').value,
    xmax: +document.getElementById('xmax').value,
    ymax: +document.getElementById('ymax').value
  };
  const x1 = +document.getElementById('x1').value;
  const y1 = +document.getElementById('y1').value;
  const x2 = +document.getElementById('x2').value;
  const y2 = +document.getElementById('y2').value;
  clearCanvas();
  // draw window
  for (let x = rect.xmin; x <= rect.xmax; x++) {
    putPixel(x, rect.ymin, '#2563eb');
    putPixel(x, rect.ymax, '#2563eb');
  }
  for (let y = rect.ymin; y <= rect.ymax; y++) {
    putPixel(rect.xmin, y, '#2563eb');
    putPixel(rect.xmax, y, '#2563eb');
  }
  // original line (light)
  lineBresenham(x1, y1, x2, y2, '#ccc');
  const clipped = clipLine(x1, y1, x2, y2, rect);
  if (clipped) {
    lineBresenham(clipped.x1, clipped.y1, clipped.x2, clipped.y2, '#111');
    document.getElementById('info').textContent = 'Отсечён: (' + clipped.x1.toFixed(1) + ',' + clipped.y1.toFixed(1) + ') → (' + clipped.x2.toFixed(1) + ',' + clipped.y2.toFixed(1) + ')';
  } else {
    document.getElementById('info').textContent = 'REJECT';
  }
}

document.getElementById('drawBtn').addEventListener('click', draw);
document.getElementById('randomBtn').addEventListener('click', () => {
  document.getElementById('x1').value = Math.floor(Math.random() * 40);
  document.getElementById('y1').value = Math.floor(Math.random() * 30);
  document.getElementById('x2').value = Math.floor(Math.random() * 40);
  document.getElementById('y2').value = Math.floor(Math.random() * 30);
  draw();
});
draw();
