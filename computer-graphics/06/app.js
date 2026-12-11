const LOGIC_W = 40, LOGIC_H = 30, SCALE = 12;
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const rect = { xmin: 10, ymin: 8, xmax: 30, ymax: 22 };
let polygon = [{x:2,y:2},{x:38,y:4},{x:36,y:28},{x:4,y:26}];

function putPixel(x, y, color) {
  if (x < 0 || y < 0 || x >= LOGIC_W || y >= LOGIC_H) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x) * SCALE, Math.round(y) * SCALE, SCALE, SCALE);
}

function clearCanvas() {
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawPoly(pts, color) {
  if (pts.length < 2) return;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i+1)%pts.length];
    // simple line
    const dx = b.x - a.x, dy = b.y - a.y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      putPixel(a.x + t * dx, a.y + t * dy, color);
    }
  }
}

function isInside(p, edge) {
  if (edge === 'LEFT') return p.x >= rect.xmin;
  if (edge === 'RIGHT') return p.x <= rect.xmax;
  if (edge === 'TOP') return p.y >= rect.ymin;
  return p.y <= rect.ymax;
}

function intersect(s, p, edge) {
  let t, x, y;
  if (edge === 'LEFT' || edge === 'RIGHT') {
    const xB = edge === 'LEFT' ? rect.xmin : rect.xmax;
    t = (xB - s.x) / (p.x - s.x);
    x = xB;
    y = s.y + t * (p.y - s.y);
  } else {
    const yB = edge === 'TOP' ? rect.ymin : rect.ymax;
    t = (yB - s.y) / (p.y - s.y);
    x = s.x + t * (p.x - s.x);
    y = yB;
  }
  return {x, y};
}

function clipAgainst(poly, edge) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const s = poly[i], p = poly[(i+1)%poly.length];
    const sIn = isInside(s, edge), pIn = isInside(p, edge);
    if (sIn && pIn) out.push(p);
    else if (sIn && !pIn) out.push(intersect(s, p, edge));
    else if (!sIn && pIn) { out.push(intersect(s, p, edge)); out.push(p); }
  }
  return out;
}

function clipPolygon(poly) {
  let result = poly;
  for (const edge of ['LEFT','RIGHT','TOP','BOTTOM']) {
    result = clipAgainst(result, edge);
    if (!result.length) break;
  }
  return result;
}

function draw() {
  clearCanvas();
  // window
  for (let x = rect.xmin; x <= rect.xmax; x++) { putPixel(x, rect.ymin, '#2563eb'); putPixel(x, rect.ymax, '#2563eb'); }
  for (let y = rect.ymin; y <= rect.ymax; y++) { putPixel(rect.xmin, y, '#2563eb'); putPixel(rect.xmax, y, '#2563eb'); }
  drawPoly(polygon, '#ccc');
}

document.getElementById('clipBtn').addEventListener('click', () => {
  const clipped = clipPolygon(polygon);
  clearCanvas();
  for (let x = rect.xmin; x <= rect.xmax; x++) { putPixel(x, rect.ymin, '#2563eb'); putPixel(x, rect.ymax, '#2563eb'); }
  for (let y = rect.ymin; y <= rect.ymax; y++) { putPixel(rect.xmin, y, '#2563eb'); putPixel(rect.xmax, y, '#2563eb'); }
  drawPoly(clipped, '#111');
  document.getElementById('info').textContent = 'Вершин после отсечения: ' + clipped.length;
});
document.getElementById('resetBtn').addEventListener('click', () => { draw(); document.getElementById('info').textContent = ''; });
draw();
