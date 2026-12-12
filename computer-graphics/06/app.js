const CELL = 12;
const COLS = 40;
const ROWS = 30;
const W = COLS * CELL;
const H = ROWS * CELL;

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
canvas.width = W;
canvas.height = H;

const statusMsg = document.getElementById("statusMsg");
const stagesBody = document.getElementById("stagesBody");
const stageSelect = document.getElementById("stageSelect");

let polygon = [];
let stages = [];
let currentStage = -1;

const windowRect = { xmin: 10, ymin: 8, xmax: 30, ymax: 22 };

const presets = {
  all4: [{ x: 2, y: 2 }, { x: 38, y: 4 }, { x: 36, y: 28 }, { x: 4, y: 26 }],
  inside: [{ x: 14, y: 12 }, { x: 26, y: 12 }, { x: 26, y: 18 }, { x: 14, y: 18 }],
  outside: [{ x: 1, y: 1 }, { x: 5, y: 1 }, { x: 5, y: 5 }, { x: 1, y: 5 }],
  one: [{ x: 2, y: 12 }, { x: 25, y: 14 }, { x: 25, y: 18 }, { x: 5, y: 16 }],
  two: [{ x: 2, y: 12 }, { x: 38, y: 14 }, { x: 36, y: 20 }, { x: 4, y: 18 }],
  vertex: [{ x: 10, y: 8 }, { x: 25, y: 12 }, { x: 20, y: 20 }, { x: 12, y: 16 }],
  edge: [{ x: 10, y: 10 }, { x: 30, y: 10 }, { x: 28, y: 20 }, { x: 12, y: 18 }],
  concave: [{ x: 5, y: 5 }, { x: 35, y: 8 }, { x: 30, y: 25 }, { x: 20, y: 15 }, { x: 8, y: 22 }]
};

function isInside(p, edge) {
  if (edge === "LEFT") return p.x >= windowRect.xmin;
  if (edge === "RIGHT") return p.x <= windowRect.xmax;
  if (edge === "TOP") return p.y >= windowRect.ymin;
  return p.y <= windowRect.ymax;
}

function intersect(s, p, edge) {
  let t, x, y;
  if (edge === "LEFT" || edge === "RIGHT") {
    const xB = edge === "LEFT" ? windowRect.xmin : windowRect.xmax;
    t = (xB - s.x) / (p.x - s.x || 1e-9);
    x = xB;
    y = s.y + t * (p.y - s.y);
  } else {
    const yB = edge === "TOP" ? windowRect.ymin : windowRect.ymax;
    t = (yB - s.y) / (p.y - s.y || 1e-9);
    x = s.x + t * (p.x - s.x);
    y = yB;
  }
  return { x, y };
}

function clipAgainst(poly, edge) {
  const out = [];
  if (!poly.length) return out;
  for (let i = 0; i < poly.length; i++) {
    const s = poly[i];
    const p = poly[(i + 1) % poly.length];
    const sIn = isInside(s, edge);
    const pIn = isInside(p, edge);
    if (sIn && pIn) {
      out.push(p);
    } else if (sIn && !pIn) {
      out.push(intersect(s, p, edge));
    } else if (!sIn && pIn) {
      out.push(intersect(s, p, edge));
      out.push(p);
    }
  }
  return out;
}

function clipPolygon(poly) {
  const edges = ["LEFT", "RIGHT", "TOP", "BOTTOM"];
  const resultStages = [{ name: "исходный", points: poly.map(p => ({ ...p })) }];
  let current = poly.map(p => ({ ...p }));
  for (const edge of edges) {
    current = clipAgainst(current, edge);
    resultStages.push({ name: edge, points: current.map(p => ({ ...p })) });
    if (!current.length) break;
  }
  return resultStages;
}

function putPixel(x, y, color) {
  const px = Math.round(x);
  const py = Math.round(y);
  if (px < 0 || py < 0 || px >= COLS || py >= ROWS) return;
  ctx.fillStyle = color;
  ctx.fillRect(px * CELL, py * CELL, CELL, CELL);
}

function drawLine(x1, y1, x2, y2, color) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    putPixel(x1 + t * dx, y1 + t * dy, color);
  }
}

function drawPoly(pts, color) {
  if (pts.length < 2) return;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    drawLine(a.x, a.y, b.x, b.y, color);
  }
}

function drawWindow() {
  const r = windowRect;
  for (let x = r.xmin; x <= r.xmax; x++) {
    putPixel(x, r.ymin, "#dc2626");
    putPixel(x, r.ymax, "#dc2626");
  }
  for (let y = r.ymin; y <= r.ymax; y++) {
    putPixel(r.xmin, y, "#dc2626");
    putPixel(r.xmax, y, "#dc2626");
  }
}

function clear() {
  ctx.fillStyle = "#fafafa";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#e5e7eb";
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL, 0);
    ctx.lineTo(x * CELL, H);
    ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL);
    ctx.lineTo(W, y * CELL);
    ctx.stroke();
  }
}

function redraw() {
  clear();
  drawWindow();
  if (polygon.length) drawPoly(polygon, "#94a3b8");
  if (currentStage >= 0 && stages[currentStage]) {
    drawPoly(stages[currentStage].points, "#2563eb");
  }
}

function updateTable() {
  stagesBody.innerHTML = "";
  stageSelect.innerHTML = "";
  stages.forEach((s, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${s.name}</td><td>${s.points.length}</td><td class="coords">${s.points.map(p => `(${p.x.toFixed(1)},${p.y.toFixed(1)})`).join(" → ")}</td>`;
    stagesBody.appendChild(tr);
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = s.name + " (" + s.points.length + ")";
    stageSelect.appendChild(opt);
  });
  if (stages.length) {
    currentStage = stages.length - 1;
    stageSelect.value = currentStage;
  }
}

function runClip() {
  if (polygon.length < 3) {
    statusMsg.textContent = "Нужно минимум 3 вершины";
    statusMsg.className = "msg err";
    return;
  }
  stages = clipPolygon(polygon);
  updateTable();
  redraw();
  const last = stages[stages.length - 1];
  statusMsg.textContent = last.points.length ? `Результат: ${last.points.length} вершин` : "Пустой результат";
  statusMsg.className = last.points.length ? "msg ok" : "msg err";
}

function loadPreset(name) {
  polygon = (presets[name] || []).map(p => ({ ...p }));
  stages = [];
  currentStage = -1;
  updateTable();
  redraw();
  statusMsg.textContent = `Загружен пресет: ${name}`;
  statusMsg.className = "msg";
  if (polygon.length >= 3) runClip();
}

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - rect.left) / CELL);
  const y = Math.floor((e.clientY - rect.top) / CELL);
  polygon.push({ x, y });
  stages = [];
  updateTable();
  statusMsg.textContent = `Вершин: ${polygon.length}`;
  statusMsg.className = "msg";
  redraw();
  if (polygon.length >= 3) runClip();
});

stageSelect.addEventListener("change", () => {
  currentStage = +stageSelect.value;
  redraw();
});

document.getElementById("clipBtn")?.addEventListener("click", runClip);
document.getElementById("resetBtn")?.addEventListener("click", () => {
  polygon = [];
  stages = [];
  currentStage = -1;
  updateTable();
  redraw();
  statusMsg.textContent = "Очищено";
  statusMsg.className = "msg";
});

document.querySelectorAll("[data-preset]").forEach(btn => {
  btn.addEventListener("click", () => loadPreset(btn.dataset.preset));
});

loadPreset("all4");
