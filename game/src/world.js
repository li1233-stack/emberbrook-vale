// The vale itself: terrain painted once onto an offscreen canvas
// (seeded, so every visit is the same world), plus the trees,
// houses and water the game logic needs to know about.

import { WORLD, ROADS, LANDMARKS } from './config.js';

// Deterministic random: the same vale for every player.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const LAKE = { x: 2840, y: 1400, rx: 600, ry: 540 };
const RIVER = [[2050,420],[2150,760],[2080,1080],[2280,1320],[2520,1400]];

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

export function distToRoads(x, y) {
  let best = 1e9;
  for (const road of ROADS)
    for (let i = 0; i + 1 < road.length; i++)
      best = Math.min(best, distToSegment(x, y, ...road[i], ...road[i + 1]));
  return best;
}

// Water the boat floats on and swimmers wade through. The
// lighthouse stands on its own little island in the lake.
export function isWater(x, y) {
  if (Math.hypot(x - 3160, y - 1080) < 190) return false;
  const e = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2;
  if (e < 1) return true;
  for (let i = 0; i + 1 < RIVER.length; i++)
    if (distToSegment(x, y, ...RIVER[i], ...RIVER[i + 1]) < 46) return true;
  return false;
}

export function biomeAt(x, y) {
  if (isWater(x, y)) return 'water';
  if (y > 1980 && x < 2300) return 'desert';
  if (x > 2620 && y < 640) return 'snow';
  if (x < 1250 && y < 900) return 'pine';
  return 'meadow';
}

// --- scattered life -------------------------------------------------

function scatter(count, seed, accept) {
  const rnd = seeded(seed);
  const out = [];
  let guard = count * 40;
  while (out.length < count && guard-- > 0) {
    const x = 60 + rnd() * (WORLD.w - 120);
    const y = 60 + rnd() * (WORLD.h - 120);
    if (accept(x, y, rnd)) out.push({ x, y, s: 0.75 + rnd() * 0.7, r: rnd() });
  }
  return out;
}

const clearOf = (x, y, d) =>
  distToRoads(x, y) > d &&
  LANDMARKS.every(l => Math.hypot(x - l.x, y - l.y) > 225) &&
  Math.hypot(x - 520, y - 1500) > 330;

export const PINES = scatter(420, 7101, (x, y) =>
  biomeAt(x, y) === 'pine' && clearOf(x, y, 55));
export const OAKS = scatter(260, 7102, (x, y) =>
  biomeAt(x, y) === 'meadow' && clearOf(x, y, 60) &&
  !(x > 950 && x < 1500 && y > 950 && y < 1400)); // keep fields open
export const PALMS = scatter(46, 7103, (x, y) =>
  biomeAt(x, y) === 'desert' && clearOf(x, y, 50) &&
  Math.hypot(x - 1750, y - 2180) < 420);
export const SNOWPINES = scatter(120, 7104, (x, y) =>
  biomeAt(x, y) === 'snow' && clearOf(x, y, 55));
export const ROCKS = scatter(150, 7105, (x, y) =>
  !isWater(x, y) && clearOf(x, y, 45));
export const FLOWERS = scatter(700, 7106, (x, y) =>
  biomeAt(x, y) === 'meadow' && distToRoads(x, y) > 34);

// Village and harbor houses: [x, y, w, roof colour]
export const HOUSES = [
  [400,1400,86,'#b5523c'],[610,1380,78,'#8c5a2b'],[430,1620,80,'#a34a63'],
  [640,1640,88,'#b5523c'],[330,1520,72,'#5d7a4a'],[700,1500,70,'#8c5a2b'],
  [2380,1320,80,'#3e6b8c'],[2420,1540,84,'#b5523c'],[2320,1440,70,'#8c5a2b'],
  [1500,860,74,'#a34a63'],[1880,900,78,'#5d7a4a'],
];

// --- route finding over the road network ----------------------------

const NODES = [];
const EDGES = new Map();
function nodeId(x, y) {
  const key = x + ',' + y;
  let id = NODES.findIndex(n => n.key === key);
  if (id < 0) { id = NODES.length; NODES.push({ x, y, key }); EDGES.set(id, []); }
  return id;
}
for (const road of ROADS) {
  for (let i = 0; i + 1 < road.length; i++) {
    const a = nodeId(...road[i]), b = nodeId(...road[i + 1]);
    const w = Math.hypot(road[i][0] - road[i + 1][0], road[i][1] - road[i + 1][1]);
    EDGES.get(a).push([b, w]);
    EDGES.get(b).push([a, w]);
  }
}

// A gold route from (x,y) to the target that follows real roads:
// walk to the nearest road junction, along the network, then out.
export function routeTo(x, y, tx, ty) {
  const near = (px, py) => {
    let best = 0, bd = 1e18;
    NODES.forEach((n, i) => {
      const d = (n.x - px) ** 2 + (n.y - py) ** 2;
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  };
  const start = near(x, y), goal = near(tx, ty);
  const dist = new Map([[start, 0]]);
  const prev = new Map();
  const open = [start];
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++)
      if ((dist.get(open[i]) ?? 1e18) < (dist.get(open[bi]) ?? 1e18)) bi = i;
    const cur = open.splice(bi, 1)[0];
    if (cur === goal) break;
    for (const [next, w] of EDGES.get(cur)) {
      const nd = dist.get(cur) + w;
      if (nd < (dist.get(next) ?? 1e18)) {
        dist.set(next, nd); prev.set(next, cur); open.push(next);
      }
    }
  }
  const path = [];
  let cur = goal;
  while (cur !== undefined) { path.unshift([NODES[cur].x, NODES[cur].y]); cur = prev.get(cur); }
  return [[x, y], ...path, [tx, ty]];
}

// --- terrain painting ------------------------------------------------

function blob(ctx, rnd, cx, cy, r, colour, n = 26) {
  ctx.fillStyle = colour;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * r * 0.75;
    const rr = r * (0.28 + rnd() * 0.4);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, rr, 0, 7);
    ctx.fill();
  }
}

function strokePath(ctx, pts, width, colour, dash = null) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
  ctx.setLineDash([]);
}

export function buildTerrain() {
  const c = document.createElement('canvas');
  c.width = WORLD.w; c.height = WORLD.h;
  const ctx = c.getContext('2d');
  const rnd = seeded(4242);

  // Meadow base with soft patchwork.
  ctx.fillStyle = '#79a95c';
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  const greens = ['#84b364', '#6f9e54', '#8fbc6e', '#75a75e', '#9cc47a'];
  for (let i = 0; i < 260; i++)
    blob(ctx, rnd, rnd() * WORLD.w, rnd() * WORLD.h, 120 + rnd() * 220,
         greens[i % greens.length], 10);

  // Barley fields around the windmill: striped gold plots.
  const fields = [[980,980,340,210],[1340,1010,300,190],[1020,1330,380,180],[1460,1240,280,170]];
  for (const [x, y, w, h] of fields) {
    ctx.fillStyle = '#d9b45c';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(180,140,50,.26)';
    for (let sx = x + 8; sx < x + w; sx += 26) ctx.fillRect(sx, y, 9, h);
    ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
  }

  // Whisperpine forest floor, Amber Dunes, Frostbell snow.
  blob(ctx, rnd, 620, 430, 780, '#4e7d4a', 90);
  blob(ctx, rnd, 620, 430, 560, '#456f42', 60);
  blob(ctx, rnd, 1150, 2480, 780, '#e3c184', 90);
  blob(ctx, rnd, 1150, 2480, 560, '#eccd97', 60);
  blob(ctx, rnd, 3120, 300, 720, '#eef3f6', 80);
  blob(ctx, rnd, 3120, 300, 480, '#ffffff', 50);
  // Dune ridges and snow drifts.
  ctx.strokeStyle = 'rgba(190,150,80,.5)'; ctx.lineWidth = 7;
  for (let i = 0; i < 26; i++) {
    const x = 250 + rnd() * 1900, y = 2050 + rnd() * 480;
    ctx.beginPath(); ctx.arc(x, y, 60 + rnd() * 90, 0.2, 2.4); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(180,205,225,.65)';
  for (let i = 0; i < 22; i++) {
    const x = 2620 + rnd() * 900, y = 60 + rnd() * 560;
    ctx.beginPath(); ctx.arc(x, y, 50 + rnd() * 80, 0.2, 2.4); ctx.stroke();
  }

  // North ridge and Frostbell Peak massif.
  const peak = (x, y, w, h, snow) => {
    ctx.fillStyle = '#7d8a96';
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w / 2, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#67737f';
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w / 8, y);
    ctx.closePath(); ctx.fill();
    if (snow) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(x - w * 0.17, y - h * 0.68); ctx.lineTo(x, y - h);
      ctx.lineTo(x + w * 0.17, y - h * 0.68);
      ctx.lineTo(x + w * 0.06, y - h * 0.58); ctx.lineTo(x - w * 0.05, y - h * 0.62);
      ctx.closePath(); ctx.fill();
    }
  };
  peak(1500, 300, 620, 330, true);
  peak(2050, 330, 540, 300, true);
  peak(2620, 300, 560, 340, true);
  peak(3050, 330, 760, 470, true);
  peak(3450, 380, 520, 330, true);

  // Lake and river, with sandy shores.
  const lakePath = (scale) => {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const wob = 1 + 0.05 * Math.sin(a * 3 + 1.2) + 0.03 * Math.sin(a * 7);
      const x = LAKE.x + Math.cos(a) * LAKE.rx * scale * wob;
      const y = LAKE.y + Math.sin(a) * LAKE.ry * scale * wob;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  };
  lakePath(1.07); ctx.fillStyle = '#e8d29a'; ctx.fill();
  const grad = ctx.createRadialGradient(LAKE.x, LAKE.y, 80, LAKE.x, LAKE.y, LAKE.rx);
  grad.addColorStop(0, '#3f8fb5');
  grad.addColorStop(0.7, '#357fa8');
  grad.addColorStop(1, '#2c6d94');
  lakePath(1); ctx.fillStyle = grad; ctx.fill();
  // Lighthouse island.
  ctx.fillStyle = '#e8d29a';
  ctx.beginPath(); ctx.arc(3160, 1080, 205, 0, 7); ctx.fill();
  ctx.fillStyle = '#84b364';
  ctx.beginPath(); ctx.arc(3160, 1080, 178, 0, 7); ctx.fill();
  // Oasis pool.
  ctx.fillStyle = '#e8d29a';
  ctx.beginPath(); ctx.ellipse(1750, 2180, 150, 96, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#45a3b8';
  ctx.beginPath(); ctx.ellipse(1750, 2180, 128, 78, 0, 0, 7); ctx.fill();
  // River and falls plunge pool.
  strokePath(ctx, RIVER, 104, '#e8d29a');
  strokePath(ctx, RIVER, 88, '#357fa8');
  strokePath(ctx, RIVER, 52, '#45a3b8');
  ctx.fillStyle = '#45a3b8';
  ctx.beginPath(); ctx.ellipse(2050, 470, 120, 66, 0, 0, 7); ctx.fill();
  // Water sparkle.
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  for (let i = 0; i < 260; i++) {
    const x = LAKE.x + (rnd() - 0.5) * LAKE.rx * 1.8;
    const y = LAKE.y + (rnd() - 0.5) * LAKE.ry * 1.8;
    if (isWater(x, y)) ctx.fillRect(x, y, 14 + rnd() * 22, 3);
  }

  // Roads over everything land-bound, then two plank bridges.
  for (const road of ROADS) strokePath(ctx, road, 46, '#c9a86a');
  for (const road of ROADS) strokePath(ctx, road, 36, '#dcbf85');
  for (const road of ROADS) strokePath(ctx, road, 4, 'rgba(150,115,60,.55)', [16, 20]);
  const bridge = (x, y, a) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-78, -26, 156, 52);
    ctx.fillStyle = '#a06a3d';
    for (let px = -72; px < 78; px += 18) ctx.fillRect(px, -26, 12, 52);
    ctx.fillStyle = '#6e4525';
    ctx.fillRect(-78, -32, 156, 8); ctx.fillRect(-78, 24, 156, 8);
    ctx.restore();
  };
  bridge(2105, 1170, 0.5);
  bridge(2920, 1215, -0.42);

  // Village plaza and harbor dock.
  ctx.fillStyle = '#d8c493';
  ctx.beginPath(); ctx.ellipse(520, 1500, 190, 140, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(2470, 1448, 190, 34);
  ctx.fillStyle = '#a06a3d';
  for (let px = 2476; px < 2650; px += 22) ctx.fillRect(px, 1448, 15, 34);

  return c;
}
