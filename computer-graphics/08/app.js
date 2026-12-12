const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;

const cube = [
  [-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],
  [-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]
];
const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];

function rotX(a){ const c=Math.cos(a),s=Math.sin(a); return [[1,0,0,0],[0,c,-s,0],[0,s,c,0],[0,0,0,1]]; }
function rotY(a){ const c=Math.cos(a),s=Math.sin(a); return [[c,0,s,0],[0,1,0,0],[-s,0,c,0],[0,0,0,1]]; }
function rotZ(a){ const c=Math.cos(a),s=Math.sin(a); return [[c,-s,0,0],[s,c,0,0],[0,0,1,0],[0,0,0,1]]; }
function trans(tx,ty,tz){ return [[1,0,0,tx],[0,1,0,ty],[0,0,1,tz],[0,0,0,1]]; }
function mul(a,b){ const r=Array(4).fill(0).map(()=>Array(4).fill(0)); for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[i][j]+=a[i][k]*b[k][j]; return r; }
function apply(m,p){ return [m[0][0]*p[0]+m[0][1]*p[1]+m[0][2]*p[2]+m[0][3], m[1][0]*p[0]+m[1][1]*p[1]+m[1][2]*p[2]+m[1][3], m[2][0]*p[0]+m[2][1]*p[1]+m[2][2]*p[2]+m[2][3]]; }

function draw() {
  const rx = +document.getElementById('rx').value * Math.PI/180;
  const ry = +document.getElementById('ry').value * Math.PI/180;
  const rz = +document.getElementById('rz').value * Math.PI/180;
  const tz = +document.getElementById('tz').value;
  const proj = document.getElementById('proj').value;
  let m = mul(trans(0,0,tz), mul(rotZ(rz), mul(rotY(ry), rotX(rx))));
  const pts = cube.map(p => apply(m, p));
  ctx.fillStyle = '#111';
  ctx.fillRect(0,0,W,H);
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 2;
  const f = 280, s = 80;
  edges.forEach(([a,b]) => {
    let p1 = pts[a], p2 = pts[b];
    if (p1[2] <= 0.1 || p2[2] <= 0.1) return;
    let x1,y1,x2,y2;
    if (proj === 'persp') {
      x1 = W/2 + f * p1[0]/p1[2]; y1 = H/2 - f * p1[1]/p1[2];
      x2 = W/2 + f * p2[0]/p2[2]; y2 = H/2 - f * p2[1]/p2[2];
    } else {
      x1 = W/2 + s * p1[0]; y1 = H/2 - s * p1[1];
      x2 = W/2 + s * p2[0]; y2 = H/2 - s * p2[1];
    }
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  });
}
document.getElementById('drawBtn').addEventListener('click', draw);
draw();
