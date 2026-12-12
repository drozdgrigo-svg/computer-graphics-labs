const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
let zbuf = new Float64Array(W*H);

const verts = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const tris = [[0,1,2],[0,2,3],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[2,3,7],[2,7,6],[0,3,7],[0,7,4],[1,2,6],[1,6,5]];
const colors = tris.map((_,i) => `hsl(${i*30},70%,50%)`);

function rotY(a){ const c=Math.cos(a),s=Math.sin(a); return p => [c*p[0]+s*p[2], p[1], -s*p[0]+c*p[2]]; }
function project(p, f=280){ return [W/2 + f*p[0]/p[2], H/2 - f*p[1]/p[2], p[2]]; }

function raster(tri, col) {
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
      if (z < zbuf[idx]) { zbuf[idx] = z; ctx.fillStyle = col; ctx.fillRect(x,y,1,1); }
    }
  }
}

function draw() {
  const ry = +document.getElementById('ry').value * Math.PI/180;
  const tz = +document.getElementById('tz').value;
  zbuf.fill(Infinity);
  ctx.fillStyle = '#111'; ctx.fillRect(0,0,W,H);
  const R = rotY(ry);
  const pts = verts.map(v => { const p = R(v); return project([p[0],p[1],p[2]+tz]); });
  tris.forEach((t,i) => raster([pts[t[0]],pts[t[1]],pts[t[2]]], colors[i]));
}
document.getElementById('drawBtn').addEventListener('click', draw);
draw();
