const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
let zbuf = new Float64Array(W*H);

const verts = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const tris = [[0,1,2],[0,2,3],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[2,3,7],[2,7,6],[0,3,7],[0,7,4],[1,2,6],[1,6,5]];
const L = [0.4, 0.5, -0.7]; // light dir
const ambient = 0.15, strength = 0.85;
const base = [200, 120, 80];

function normalize(v){ const l=Math.hypot(...v)||1; return v.map(x=>x/l); }
function cross(a,b){ return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
function dot(a,b){ return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
function rotY(a){ const c=Math.cos(a),s=Math.sin(a); return p => [c*p[0]+s*p[2], p[1], -s*p[0]+c*p[2]]; }
function project(p, f=280){ return [W/2 + f*p[0]/p[2], H/2 - f*p[1]/p[2], p[2]]; }

function faceNormal(a,b,c){ return normalize(cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]], [c[0]-a[0],c[1]-a[1],c[2]-a[2]])); }

function intensity(n){ return Math.min(1, Math.max(0, ambient + strength * Math.max(0, dot(n, normalize(L))))); }

function raster(tri, cols) {
  const [A,B,C] = tri;
  const minX = Math.max(0, Math.floor(Math.min(A[0],B[0],C[0])));
  const maxX = Math.min(W-1, Math.ceil(Math.max(A[0],B[0],C[0])));
  const minY = Math.max(0, Math.floor(Math.min(A[1],B[1],C[1])));
  const maxY = Math.min(H-1, Math.ceil(Math.max(A[1],B[1],C[1])));
  const area = (B[0]-A[0])*(C[1]-A[1]) - (B[1]-A[1])*(C[0]-A[0]);
  if (Math.abs(area) < 1e-6) return;
  for (let y=minY; y<=maxY; y++) for (let x=minX; x<=maxX; x++) {
    const w0 = ((B[0]-A[0])*(y-A[1]) - (B[1]-A[1])*(x-A[0])) / area;
    const w1 = ((C[0]-B[0])*(y-B[1]) - (C[1]-B[1])*(x-B[0])) / area;
    const w2 = 1 - w0 - w1;
    if (w0>=0 && w1>=0 && w2>=0) {
      const z = w0*A[2] + w1*B[2] + w2*C[2];
      const idx = y*W + x;
      if (z < zbuf[idx]) {
        zbuf[idx] = z;
        const i = w0*cols[0] + w1*cols[1] + w2*cols[2];
        const r = Math.round(base[0]*i), g = Math.round(base[1]*i), b = Math.round(base[2]*i);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x,y,1,1);
      }
    }
  }
}

function draw() {
  const ry = +document.getElementById('ry').value * Math.PI/180;
  const mode = document.getElementById('mode').value;
  zbuf.fill(Infinity);
  ctx.fillStyle = '#111'; ctx.fillRect(0,0,W,H);
  const R = rotY(ry);
  const world = verts.map(v => { const p = R(v); return [p[0],p[1],p[2]+5]; });
  const pts = world.map(p => project(p));
  tris.forEach(t => {
    const n = faceNormal(world[t[0]], world[t[1]], world[t[2]]);
    const i = intensity(n);
    const cols = mode === 'flat' ? [i,i,i] : [i,i,i]; // simplified; full Gouraud would average vertex normals
    raster([pts[t[0]],pts[t[1]],pts[t[2]]], cols);
  });
}
document.getElementById('drawBtn').addEventListener('click', draw);
draw();
