const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const origin = { x: W/2, y: H/2 };
const scale = 30;

const original = [{x:2,y:2},{x:6,y:2},{x:7,y:5},{x:3,y:7}];
let points = original.map(p => ({...p}));

function matMul(a, b) {
  const c = Array(3).fill(0).map(() => Array(3).fill(0));
  for (let i=0;i<3;i++) for (let j=0;j<3;j++) for (let k=0;k<3;k++) c[i][j] += a[i][k]*b[k][j];
  return c;
}
function T(tx,ty){ return [[1,0,tx],[0,1,ty],[0,0,1]]; }
function S(sx,sy){ return [[sx,0,0],[0,sy,0],[0,0,1]]; }
function R(deg){
  const r = deg*Math.PI/180, c=Math.cos(r), s=Math.sin(r);
  return [[c,-s,0],[s,c,0],[0,0,1]];
}
function transform(m, p) {
  return { x: m[0][0]*p.x + m[0][1]*p.y + m[0][2], y: m[1][0]*p.x + m[1][1]*p.y + m[1][2] };
}

function draw() {
  ctx.fillStyle = '#fafafa';
  ctx.fillRect(0,0,W,H);
  // axes
  ctx.strokeStyle = '#ccc';
  ctx.beginPath(); ctx.moveTo(0, origin.y); ctx.lineTo(W, origin.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(origin.x, 0); ctx.lineTo(origin.x, H); ctx.stroke();
  // original
  ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
  ctx.beginPath();
  original.forEach((p,i) => {
    const sx = origin.x + p.x*scale, sy = origin.y - p.y*scale;
    if (i===0) ctx.moveTo(sx,sy); else ctx.lineTo(sx,sy);
  });
  ctx.closePath(); ctx.stroke();
  // transformed
  ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach((p,i) => {
    const sx = origin.x + p.x*scale, sy = origin.y - p.y*scale;
    if (i===0) ctx.moveTo(sx,sy); else ctx.lineTo(sx,sy);
  });
  ctx.closePath(); ctx.stroke();
}

function apply() {
  const tx = +document.getElementById('tx').value;
  const ty = +document.getElementById('ty').value;
  const ang = +document.getElementById('angle').value;
  const sx = +document.getElementById('sx').value;
  const sy = +document.getElementById('sy').value;
  const order = document.getElementById('order').value;
  let m;
  if (order === 'A') {
    m = matMul(T(tx,ty), matMul(R(ang), S(sx,sy)));
  } else {
    m = matMul(R(ang), matMul(S(sx,sy), T(tx,ty)));
  }
  points = original.map(p => transform(m, p));
  document.getElementById('info').textContent = 'Порядок: ' + order + '. Точки: ' + points.map(p => `(${p.x.toFixed(2)},${p.y.toFixed(2)})`).join(' ');
  draw();
}

document.getElementById('applyBtn').addEventListener('click', apply);
document.getElementById('resetBtn').addEventListener('click', () => {
  points = original.map(p => ({...p}));
  document.getElementById('info').textContent = '';
  draw();
});
draw();
