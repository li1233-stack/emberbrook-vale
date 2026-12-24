// Drawing Emberbrook Vale: terrain, landmarks, travellers, and
// the parchment-and-gold interface that ties the world together.

import { WORLD, VIEW, LANDMARKS, QUESTS, PETALS, SHARDS } from './config.js';
import { PINES, OAKS, PALMS, SNOWPINES, ROCKS, FLOWERS, HOUSES } from './world.js';

const INK = '#2c2418';
const PARCH = 'rgba(246,236,205,.94)';
const GOLD = '#e8a91c';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(20,35,20,.28)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
}

// --- flora -----------------------------------------------------------

function drawPine(ctx, t, snow) {
  shadow(ctx, t.x + 6, t.y + 8, 26 * t.s, 9 * t.s);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(t.x - 4 * t.s, t.y - 14 * t.s, 8 * t.s, 18 * t.s);
  const greens = snow ? ['#3f6b57', '#4c7d66', '#5b8f76'] : ['#2e5d3a', '#386f45', '#44824f'];
  for (let i = 0; i < 3; i++) {
    const w = (52 - i * 12) * t.s, y = t.y - (16 + i * 26) * t.s;
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.moveTo(t.x - w / 2, y); ctx.lineTo(t.x, y - 44 * t.s); ctx.lineTo(t.x + w / 2, y);
    ctx.closePath(); ctx.fill();
    if (snow) {
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath();
      ctx.moveTo(t.x - w * 0.18, y - 30 * t.s); ctx.lineTo(t.x, y - 44 * t.s);
      ctx.lineTo(t.x + w * 0.18, y - 30 * t.s); ctx.closePath(); ctx.fill();
    }
  }
}

function drawOak(ctx, t) {
  shadow(ctx, t.x + 8, t.y + 10, 34 * t.s, 11 * t.s);
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 9 * t.s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x, t.y - 34 * t.s); ctx.stroke();
  const blobs = [[0,-54,31],[-24,-38,23],[24,-40,24],[-10,-70,23],[13,-71,21]];
  const greens = ['#4d8a3d', '#5da04a', '#6cb257', '#558f42', '#65a94f'];
  blobs.forEach(([dx, dy, r], i) => {
    ctx.fillStyle = greens[i];
    ctx.beginPath(); ctx.arc(t.x + dx * t.s, t.y + dy * t.s, r * t.s, 0, 7); ctx.fill();
  });
  ctx.fillStyle = 'rgba(255,220,120,.8)';
  for (let i = 0; i < 5; i++) {
    const a = t.r * 9 + i * 1.7;
    ctx.beginPath();
    ctx.arc(t.x + Math.cos(a) * 30 * t.s, t.y - 58 * t.s + Math.sin(a) * 22 * t.s, 3.4, 0, 7);
    ctx.fill();
  }
}

function drawPalm(ctx, t) {
  shadow(ctx, t.x + 10, t.y + 8, 30 * t.s, 9 * t.s);
  ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = 8 * t.s; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(t.x, t.y);
  ctx.quadraticCurveTo(t.x + 8 * t.s, t.y - 40 * t.s, t.x + 22 * t.s, t.y - 72 * t.s);
  ctx.stroke();
  ctx.strokeStyle = '#3f8a4d'; ctx.lineWidth = 6 * t.s;
  for (let i = 0; i < 7; i++) {
    const a = -2.7 + i * 0.62;
    ctx.beginPath();
    ctx.moveTo(t.x + 22 * t.s, t.y - 72 * t.s);
    ctx.quadraticCurveTo(
      t.x + (22 + Math.cos(a) * 34) * t.s, t.y + (-72 + Math.sin(a) * 26 - 12) * t.s,
      t.x + (22 + Math.cos(a) * 56) * t.s, t.y + (-72 + Math.sin(a) * 40 + 16) * t.s);
    ctx.stroke();
  }
}

// --- buildings and landmarks ------------------------------------------

function drawHouse(ctx, [x, y, w, roof]) {
  const h = w * 0.72;
  shadow(ctx, x + 8, y + h / 2 + 8, w * 0.62, 14);
  ctx.fillStyle = '#f2e3c2';
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = 'rgba(160,120,70,.35)';
  ctx.fillRect(x - w / 2, y + h / 2 - 10, w, 10);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 12, y - h / 2 + 6);
  ctx.lineTo(x, y - h / 2 - w * 0.52);
  ctx.lineTo(x + w / 2 + 12, y - h / 2 + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.22)';
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2 - w * 0.52);
  ctx.lineTo(x + w / 2 + 12, y - h / 2 + 6);
  ctx.lineTo(x, y - h / 2 + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(x - 10, y + 2, 20, h / 2 - 2);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - w / 2 + 12, y - 8, 15, 15);
  ctx.fillRect(x + w / 2 - 27, y - 8, 15, 15);
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2 + 12, y - 8, 15, 15);
  ctx.strokeRect(x + w / 2 - 27, y - 8, 15, 15);
}

function drawWindmill(ctx, x, y, t, free) {
  shadow(ctx, x + 14, y + 66, 62, 16);
  ctx.fillStyle = '#e9dcc0';
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 66); ctx.lineTo(x - 26, y - 92);
  ctx.lineTo(x + 26, y - 92); ctx.lineTo(x + 42, y + 66);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b5523c';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 88); ctx.lineTo(x, y - 138); ctx.lineTo(x + 34, y - 88);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 12, y + 26, 24, 40);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 9, y - 52, 18, 20);
  const spin = t * (free ? 0.9 : 0.07);
  ctx.save(); ctx.translate(x, y - 96); ctx.rotate(spin);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(-4, -104, 8, 104);
    ctx.fillStyle = 'rgba(250,244,224,.95)';
    ctx.fillRect(4, -102, 30, 62);
    ctx.strokeStyle = 'rgba(138,90,51,.6)'; ctx.lineWidth = 2;
    ctx.strokeRect(4, -102, 30, 62);
  }
  ctx.restore();
  ctx.fillStyle = '#5d3a1e';
  ctx.beginPath(); ctx.arc(x, y - 96, 11, 0, 7); ctx.fill();
}

function drawCastle(ctx, x, y, t) {
  shadow(ctx, x + 16, y + 84, 130, 24);
  ctx.fillStyle = '#9aa3ad';
  ctx.fillRect(x - 92, y - 70, 184, 150);
  ctx.fillStyle = '#868f99';
  ctx.fillRect(x - 92, y + 52, 184, 28);
  for (const dx of [-92, 52]) {
    ctx.fillStyle = '#a7b0ba';
    ctx.fillRect(x + dx, y - 150, 40, 230);
    ctx.fillStyle = '#7a4a8c';
    ctx.beginPath();
    ctx.moveTo(x + dx - 8, y - 148); ctx.lineTo(x + dx + 20, y - 208);
    ctx.lineTo(x + dx + 48, y - 148); ctx.closePath(); ctx.fill();
    const wave = Math.sin(t * 3 + dx) * 5;
    ctx.fillStyle = '#e8a91c';
    ctx.beginPath();
    ctx.moveTo(x + dx + 20, y - 208);
    ctx.lineTo(x + dx + 56, y - 196 + wave);
    ctx.lineTo(x + dx + 20, y - 184);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#7a4a8c';
  ctx.beginPath();
  ctx.moveTo(x - 104, y - 68); ctx.lineTo(x, y - 138); ctx.lineTo(x + 104, y - 68);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3421';
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 80); ctx.lineTo(x - 26, y + 18);
  ctx.arc(x, y + 18, 26, Math.PI, 0); ctx.lineTo(x + 26, y + 80);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (const [dx, dy] of [[-58,-30],[44,-30],[-72,-112],[60,-112],[-8,-86]])
    ctx.fillRect(x + dx, y + dy, 15, 22);
}

function drawLighthouse(ctx, x, y, t, lit) {
  shadow(ctx, x + 12, y + 92, 58, 15);
  if (lit) {
    const a = t * 0.35;
    const beam = ctx.createLinearGradient(x, y - 150, x + Math.cos(a) * 560, y - 150 + Math.sin(a) * 200);
    beam.addColorStop(0, 'rgba(255,226,140,.5)');
    beam.addColorStop(1, 'rgba(255,226,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x, y - 150);
    ctx.lineTo(x + Math.cos(a - 0.14) * 560, y - 150 + Math.sin(a - 0.14) * 300);
    ctx.lineTo(x + Math.cos(a + 0.14) * 560, y - 150 + Math.sin(a + 0.14) * 300);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 5; i++) {
    const w = 58 - i * 6, yy = y + 92 - i * 46;
    ctx.fillStyle = i % 2 ? '#c94f42' : '#f6efe0';
    ctx.beginPath();
    ctx.moveTo(x - w / 2, yy); ctx.lineTo(x - w / 2 + 4, yy - 46);
    ctx.lineTo(x + w / 2 - 4, yy - 46); ctx.lineTo(x + w / 2, yy);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#37414d'; ctx.fillRect(x - 30, y - 152, 60, 16);
  ctx.fillStyle = lit ? '#ffe28c' : '#b9c6cf';
  ctx.fillRect(x - 20, y - 186, 40, 34);
  if (lit) {
    const glow = ctx.createRadialGradient(x, y - 169, 4, x, y - 169, 90);
    glow.addColorStop(0, 'rgba(255,230,150,.85)');
    glow.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 169, 90, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#c94f42';
  ctx.beginPath();
  ctx.moveTo(x - 30, y - 186); ctx.lineTo(x, y - 224); ctx.lineTo(x + 30, y - 186);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4525'; ctx.fillRect(x - 11, y + 48, 22, 44);
}

function drawObservatory(ctx, x, y, t) {
  shadow(ctx, x + 12, y + 58, 74, 17);
  ctx.fillStyle = '#8d99a6';
  ctx.fillRect(x - 52, y - 66, 104, 124);
  ctx.fillStyle = '#79858f'; ctx.fillRect(x - 52, y + 34, 104, 24);
  ctx.fillStyle = '#4a5a75';
  ctx.beginPath(); ctx.arc(x, y - 66, 58, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 66, 44, Math.PI * 1.15, Math.PI * 1.7); ctx.stroke();
  ctx.save(); ctx.translate(x + 18, y - 104); ctx.rotate(-0.62);
  ctx.fillStyle = '#c9a227'; ctx.fillRect(0, -9, 96, 18);
  ctx.fillStyle = '#8a6d1a'; ctx.fillRect(82, -13, 18, 26);
  ctx.restore();
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(x - 34, y - 26, 17, 22);
  ctx.fillRect(x + 18, y - 26, 17, 22);
  ctx.fillStyle = '#4a3421'; ctx.fillRect(x - 12, y + 14, 24, 44);
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 6; i++) {
    const sx = x - 90 + ((i * 47 + t * 4) % 180), sy = y - 150 - (i % 3) * 22;
    ctx.fillRect(sx, sy, 3, 3);
  }
}

function drawStones(ctx, x, y, t) {
  shadow(ctx, x, y + 30, 130, 30);
  ctx.strokeStyle = 'rgba(232,169,28,.55)'; ctx.lineWidth = 4;
  ctx.setLineDash([10, 12]); ctx.lineDashOffset = -t * 14;
  ctx.beginPath(); ctx.ellipse(x, y, 118, 74, 0, 0, 7); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const sx = x + Math.cos(a) * 118, sy = y + Math.sin(a) * 74;
    const h = 58 + (i % 3) * 16;
    ctx.fillStyle = '#9a8d7a';
    ctx.beginPath();
    ctx.moveTo(sx - 17, sy + 12); ctx.lineTo(sx - 12, sy - h);
    ctx.lineTo(sx + 8, sy - h - 10); ctx.lineTo(sx + 17, sy + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.beginPath();
    ctx.moveTo(sx - 12, sy - h); ctx.lineTo(sx + 8, sy - h - 10);
    ctx.lineTo(sx + 6, sy + 12); ctx.lineTo(sx - 4, sy + 12);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#c9b896';
  ctx.fillRect(x - 42, y - 12, 84, 24);
}

function drawShrine(ctx, x, y, t, rung) {
  shadow(ctx, x, y + 62, 110, 22);
  ctx.fillStyle = '#b5523c';
  ctx.fillRect(x - 96, y - 118, 16, 178);
  ctx.fillRect(x + 80, y - 118, 16, 178);
  ctx.fillRect(x - 124, y - 142, 248, 20);
  ctx.fillRect(x - 104, y - 92, 208, 14);
  ctx.fillStyle = '#8f3d2c';
  ctx.fillRect(x - 124, y - 142, 248, 7);
  // The great bell, swinging once rung.
  const swing = rung ? Math.sin(t * 2.2) * 0.16 : 0;
  ctx.save(); ctx.translate(x, y - 92); ctx.rotate(swing);
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 26); ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(-34, 96); ctx.quadraticCurveTo(-36, 40, -16, 28);
  ctx.lineTo(16, 28); ctx.quadraticCurveTo(36, 40, 34, 96);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8c95c'; ctx.fillRect(-38, 92, 76, 12);
  ctx.restore();
  for (const dx of [-70, 70]) {
    ctx.fillStyle = '#8d99a6'; ctx.fillRect(x + dx - 11, y + 6, 22, 52);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(x + dx - 8, y - 16, 16, 22);
    const glow = ctx.createRadialGradient(x + dx, y - 5, 2, x + dx, y - 5, 46);
    glow.addColorStop(0, 'rgba(255,210,110,.65)');
    glow.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + dx, y - 5, 46, 0, 7); ctx.fill();
  }
}

function drawFalls(ctx, x, y, t) {
  ctx.fillStyle = '#7d8a96';
  ctx.beginPath();
  ctx.moveTo(x - 120, y + 40); ctx.lineTo(x - 70, y - 150);
  ctx.lineTo(x + 70, y - 150); ctx.lineTo(x + 120, y + 40);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const fx = x - 44 + i * 22;
    const grad = ctx.createLinearGradient(0, y - 148, 0, y + 46);
    grad.addColorStop(0, 'rgba(220,245,255,.95)');
    grad.addColorStop(1, 'rgba(120,200,235,.75)');
    ctx.fillStyle = grad;
    ctx.fillRect(fx, y - 148, 15, 194);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    const off = (t * 130 + i * 37) % 190;
    ctx.fillRect(fx + 3, y - 148 + off, 8, 26);
  }
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + t * 0.7;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * 62, y + 48 + Math.sin(a) * 9, 26, 9, 0, 0, 7);
    ctx.fill();
  }
}

function drawVillageProps(ctx, t) {
  // Well at the plaza heart.
  shadow(ctx, 560, 1468, 40, 12);
  ctx.fillStyle = '#9aa3ad';
  ctx.beginPath(); ctx.ellipse(560, 1452, 36, 20, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#2c5d78';
  ctx.beginPath(); ctx.ellipse(560, 1448, 27, 14, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(528, 1452); ctx.lineTo(528, 1396);
  ctx.moveTo(592, 1452); ctx.lineTo(592, 1396); ctx.stroke();
  ctx.fillStyle = '#b5523c';
  ctx.beginPath();
  ctx.moveTo(516, 1400); ctx.lineTo(560, 1366); ctx.lineTo(604, 1400);
  ctx.closePath(); ctx.fill();
  // Market stalls with striped awnings.
  for (const [x, y, c] of [[420,1560,'#c94f42'],[640,1566,'#3e7a8c'],[500,1330,'#7a4a8c']]) {
    shadow(ctx, x, y + 34, 56, 13);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 48, y, 96, 32);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f6efe0' : c;
      ctx.beginPath();
      ctx.moveTo(x - 56 + i * 19, y - 6);
      ctx.lineTo(x - 46 + i * 19, y - 40);
      ctx.lineTo(x - 27 + i * 19, y - 40);
      ctx.lineTo(x - 37 + i * 19, y - 6);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#e8a91c';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(x - 34 + i * 17, y + 10, 7, 0, 7); ctx.fill();
    }
  }
  // Festival lanterns strung over the plaza.
  ctx.strokeStyle = 'rgba(60,45,25,.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(380, 1400); ctx.quadraticCurveTo(520, 1468, 680, 1396); ctx.stroke();
  const cols = ['#e86a5a', '#e8a91c', '#5ab0a0', '#7a9cc9', '#c97ab0'];
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    const lx = 380 + u * 300;
    const ly = 1400 + Math.sin(u * Math.PI) * 42 - u * 4 + Math.sin(t * 2 + i) * 2;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath(); ctx.ellipse(lx, ly + 12, 9, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,160,.9)';
    ctx.beginPath(); ctx.ellipse(lx, ly + 12, 4, 6, 0, 0, 7); ctx.fill();
  }
}

// --- travellers ---------------------------------------------------------

function drawPerson(ctx, p, t, cloak, hat) {
  const bob = p.moving ? Math.abs(Math.sin(p.walk)) * 4 : Math.sin(t * 2 + p.x) * 1.2;
  shadow(ctx, p.x, p.y + 16, 17, 6);
  const step = p.moving ? Math.sin(p.walk) * 9 : 0;
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(p.x - 9 + step * 0.6, p.y + 2, 7, 15);
  ctx.fillRect(p.x + 2 - step * 0.6, p.y + 2, 7, 15);
  // Cloak body.
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(p.x - 15, p.y + 10 - bob);
  ctx.quadraticCurveTo(p.x - 17, p.y - 22 - bob, p.x, p.y - 30 - bob);
  ctx.quadraticCurveTo(p.x + 17, p.y - 22 - bob, p.x + 15, p.y + 10 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  ctx.fillRect(p.x - 3, p.y - 28 - bob, 6, 34);
  // Backpack and scarf.
  ctx.fillStyle = '#8a5a33';
  roundRect(ctx, p.x + 8, p.y - 24 - bob, 13, 19, 4); ctx.fill();
  ctx.fillStyle = '#c94f42';
  ctx.fillRect(p.x - 11, p.y - 33 - bob, 22, 7);
  const flutter = Math.sin(t * 5 + p.walk) * 3;
  ctx.beginPath();
  ctx.moveTo(p.x - 11, p.y - 30 - bob);
  ctx.lineTo(p.x - 26, p.y - 20 - bob + flutter);
  ctx.lineTo(p.x - 11, p.y - 22 - bob);
  ctx.closePath(); ctx.fill();
  // Head and travelling hat.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(p.x, p.y - 42 - bob, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath(); ctx.arc(p.x - 4, p.y - 41 - bob, 1.7, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(p.x + 4, p.y - 41 - bob, 1.7, 0, 7); ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(p.x, p.y - 50 - bob, 19, 6, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(p.x, p.y - 50 - bob, 11, Math.PI, 0); ctx.fill();
  // Lantern in hand, always lit.
  const lx = p.x + 20, ly = p.y - 12 - bob + Math.sin(t * 3) * 2;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 44);
  glow.addColorStop(0, 'rgba(255,214,120,.75)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, ly, 44, 0, 7); ctx.fill();
  ctx.fillStyle = '#5d3a1e'; ctx.fillRect(lx - 5, ly - 8, 10, 15);
  ctx.fillStyle = '#ffe28c'; ctx.fillRect(lx - 3, ly - 5, 6, 9);
}

function drawHorse(ctx, h, t, ridden) {
  const gallop = h.moving ? Math.sin(h.walk * 1.6) : 0;
  const bob = h.moving ? Math.abs(Math.sin(h.walk * 1.6)) * 5 : 0;
  shadow(ctx, h.x, h.y + 26, 52, 13);
  ctx.save(); ctx.translate(h.x, h.y - bob); ctx.scale(h.dir, 1);
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const [lx, ph] of [[-34,0],[-22,2.4],[26,3.1],[38,0.8]]) {
    const swing = h.moving ? Math.sin(h.walk * 1.6 + ph) * 20 : 0;
    ctx.beginPath();
    ctx.moveTo(lx, 8); ctx.lineTo(lx + swing, 34); ctx.stroke();
  }
  // Tail.
  ctx.strokeStyle = '#4a2f1a'; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-52, -18);
  ctx.quadraticCurveTo(-72, 2 + gallop * 4, -64, 30);
  ctx.stroke();
  // Body, neck, head.
  ctx.fillStyle = '#9a6238';
  ctx.beginPath(); ctx.ellipse(0, -8, 56, 27, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a96f40';
  ctx.beginPath(); ctx.ellipse(-4, -14, 48, 20, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(44, -24); ctx.rotate(0.7);
  ctx.fillStyle = '#9a6238'; ctx.fillRect(-13, -46, 26, 52);
  ctx.restore();
  ctx.fillStyle = '#9a6238';
  ctx.beginPath(); ctx.ellipse(74, -52, 24, 13, 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath(); ctx.ellipse(92, -42, 10, 8, 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath(); ctx.arc(66, -58, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a2f1a';
  ctx.beginPath();
  ctx.moveTo(38, -70); ctx.quadraticCurveTo(58, -84, 70, -62);
  ctx.quadraticCurveTo(52, -58, 44, -44); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(52, -72); ctx.lineTo(58, -88); ctx.lineTo(64, -70);
  ctx.closePath(); ctx.fill();
  // Saddle blanket.
  ctx.fillStyle = '#c94f42'; ctx.fillRect(-24, -34, 48, 24);
  ctx.fillStyle = '#e8a91c'; ctx.fillRect(-24, -16, 48, 5);
  ctx.fillStyle = '#6e4525'; ctx.fillRect(-16, -42, 32, 12);
  ctx.restore();
  if (!ridden) {
    ctx.fillStyle = 'rgba(246,236,205,.92)';
    roundRect(ctx, h.x - 34, h.y - 104, 68, 24, 8); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('E · ride', h.x, h.y - 87);
  }
}

function drawBoat(ctx, b, t, sailed) {
  const rock = Math.sin(t * 1.6 + b.x * 0.01) * 0.03;
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 16, 54 + i * 22 + Math.sin(t * 2 + i) * 4, 15 + i * 7, 0, 0, 7);
    ctx.stroke();
  }
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(rock); ctx.scale(b.dir, 1);
  ctx.fillStyle = '#7a4a2a';
  ctx.beginPath();
  ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.lineTo(40, 26); ctx.lineTo(-40, 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a6238'; ctx.fillRect(-58, -8, 116, 10);
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -108); ctx.stroke();
  const billow = 14 + Math.sin(t * 2.4) * 5;
  ctx.fillStyle = '#f6efe0';
  ctx.beginPath();
  ctx.moveTo(4, -104);
  ctx.quadraticCurveTo(52 + billow, -64, 46, -14);
  ctx.lineTo(4, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f42';
  ctx.beginPath(); ctx.arc(24, -58, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#f6efe0';
  ctx.beginPath(); ctx.arc(24, -58, 5.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(-4, -96); ctx.quadraticCurveTo(-38, -58, -34, -14); ctx.lineTo(-4, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8a91c';
  ctx.beginPath();
  ctx.moveTo(0, -108); ctx.lineTo(30, -100 + Math.sin(t * 4) * 3); ctx.lineTo(0, -92);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  if (!sailed) {
    ctx.fillStyle = 'rgba(246,236,205,.92)';
    roundRect(ctx, b.x - 36, b.y - 148, 72, 24, 8); ctx.fill();
    ctx.fillStyle = INK; ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('E · sail', b.x, b.y - 131);
  }
}

// --- the world frame -----------------------------------------------------

export function drawWorld(ctx, s, terrain) {
  const camX = Math.max(0, Math.min(WORLD.w - VIEW.w, s.cam.x - VIEW.w / 2));
  const camY = Math.max(0, Math.min(WORLD.h - VIEW.h, s.cam.y - VIEW.h / 2));
  s.viewX = camX; s.viewY = camY;
  ctx.drawImage(terrain, camX, camY, VIEW.w, VIEW.h, 0, 0, VIEW.w, VIEW.h);
  ctx.save();
  ctx.translate(-camX, -camY);
  const inView = (x, y, m = 160) =>
    x > camX - m && x < camX + VIEW.w + m && y > camY - m && y < camY + VIEW.h + m;

  // Flowers and rocks under everything tall.
  for (const f of FLOWERS) {
    if (!inView(f.x, f.y, 30)) continue;
    ctx.fillStyle = ['#f2d16b', '#e88bb0', '#ffffff', '#b49ae0'][Math.floor(f.r * 4)];
    ctx.beginPath(); ctx.arc(f.x, f.y, 3.2, 0, 7); ctx.fill();
  }
  for (const r of ROCKS) {
    if (!inView(r.x, r.y, 60)) continue;
    shadow(ctx, r.x + 4, r.y + 8, 20 * r.s, 7 * r.s);
    ctx.fillStyle = '#8d99a6';
    ctx.beginPath();
    ctx.moveTo(r.x - 18 * r.s, r.y + 8 * r.s);
    ctx.lineTo(r.x - 8 * r.s, r.y - 14 * r.s);
    ctx.lineTo(r.x + 10 * r.s, r.y - 18 * r.s);
    ctx.lineTo(r.x + 19 * r.s, r.y + 8 * r.s);
    ctx.closePath(); ctx.fill();
  }

  // Gold route to the current task, following the roads.
  if (s.route && s.route.length > 1) {
    ctx.strokeStyle = 'rgba(232,169,28,.9)';
    ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.setLineDash([2, 22]); ctx.lineDashOffset = -s.t * 46;
    ctx.beginPath();
    s.route.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
    ctx.setLineDash([]);
    const [tx, ty] = s.route[s.route.length - 1];
    const pulse = 1 + Math.sin(s.t * 4) * 0.16;
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(tx, ty, 34 * pulse, 15 * pulse, 0, 0, 7); ctx.stroke();
    const bobY = ty - 74 + Math.sin(s.t * 3.4) * 8;
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.moveTo(tx, bobY + 30); ctx.lineTo(tx - 15, bobY);
    ctx.lineTo(tx, bobY - 30); ctx.lineTo(tx + 15, bobY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(tx, bobY, 6, 0, 7); ctx.fill();
  }
  if (s.waypoint) {
    ctx.strokeStyle = '#5ab0e0'; ctx.lineWidth = 4;
    const [wx, wy] = s.waypoint;
    ctx.beginPath(); ctx.ellipse(wx, wy, 22, 10, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#5ab0e0';
    ctx.beginPath();
    ctx.moveTo(wx, wy); ctx.lineTo(wx, wy - 44); ctx.lineTo(wx + 24, wy - 36);
    ctx.lineTo(wx, wy - 28); ctx.closePath(); ctx.fill();
  }

  // Collectibles.
  PETALS.forEach(([x, y], i) => {
    if (s.petalsGot.has(i) || !inView(x, y)) return;
    const bob = Math.sin(s.t * 3 + i * 2) * 5;
    const glow = ctx.createRadialGradient(x, y - 18 + bob, 2, x, y - 18 + bob, 40);
    glow.addColorStop(0, 'rgba(255,170,200,.8)');
    glow.addColorStop(1, 'rgba(255,170,200,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y - 18 + bob, 40, 0, 7); ctx.fill();
    ctx.fillStyle = '#f28bb4';
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2 + s.t * 0.6;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 12, y - 18 + bob + Math.sin(a) * 9, 10, 6, a, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe28c';
    ctx.beginPath(); ctx.arc(x, y - 18 + bob, 7, 0, 7); ctx.fill();
  });
  SHARDS.forEach(([x, y], i) => {
    if (s.shards.has(i) || !inView(x, y)) return;
    const bob = Math.sin(s.t * 2.6 + i * 1.7) * 6;
    ctx.fillStyle = '#7fe3e0';
    ctx.beginPath();
    ctx.moveTo(x, y - 44 + bob); ctx.lineTo(x + 13, y - 16 + bob);
    ctx.lineTo(x, y + 4 + bob); ctx.lineTo(x - 13, y - 16 + bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath();
    ctx.moveTo(x, y - 44 + bob); ctx.lineTo(x + 6, y - 16 + bob);
    ctx.lineTo(x, y + 4 + bob); ctx.closePath(); ctx.fill();
  });

  // Everything tall, painted back to front.
  const drawables = [];
  for (const h of HOUSES) if (inView(h[0], h[1], 220)) drawables.push([h[1] + 40, () => drawHouse(ctx, h)]);
  for (const t of PINES) if (inView(t.x, t.y)) drawables.push([t.y, () => drawPine(ctx, t, false)]);
  for (const t of SNOWPINES) if (inView(t.x, t.y)) drawables.push([t.y, () => drawPine(ctx, t, true)]);
  for (const t of OAKS) if (inView(t.x, t.y)) drawables.push([t.y, () => drawOak(ctx, t)]);
  for (const t of PALMS) if (inView(t.x, t.y)) drawables.push([t.y, () => drawPalm(ctx, t)]);
  const lm = Object.fromEntries(LANDMARKS.map(l => [l.id, l]));
  drawables.push([lm.windmill.y + 70, () => drawWindmill(ctx, lm.windmill.x, lm.windmill.y, s.t, s.sailsFree)]);
  drawables.push([lm.castle.y + 84, () => drawCastle(ctx, lm.castle.x, lm.castle.y, s.t)]);
  drawables.push([lm.lighthouse.y + 96, () => drawLighthouse(ctx, lm.lighthouse.x, lm.lighthouse.y, s.t, s.lit)]);
  drawables.push([lm.observatory.y + 60, () => drawObservatory(ctx, lm.observatory.x, lm.observatory.y, s.t)]);
  drawables.push([lm.stones.y + 40, () => drawStones(ctx, lm.stones.x, lm.stones.y, s.t)]);
  drawables.push([lm.shrine.y + 64, () => drawShrine(ctx, lm.shrine.x, lm.shrine.y, s.t, s.bellRung)]);
  drawables.push([lm.falls.y + 50, () => drawFalls(ctx, lm.falls.x, lm.falls.y, s.t)]);
  drawables.push([1520, () => drawVillageProps(ctx, s.t)]);
  for (const n of s.npcs) if (inView(n.x, n.y)) drawables.push([n.y + 16, () => {
    drawPerson(ctx, n, s.t, n.cloak, n.hat);
    if (n.name) {
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(246,236,205,.9)';
      const w = ctx.measureText(n.name).width + 18;
      roundRect(ctx, n.x - w / 2, n.y - 96, w, 24, 8); ctx.fill();
      ctx.fillStyle = INK; ctx.fillText(n.name, n.x, n.y - 79);
    }
    if (n.mark) {
      ctx.fillStyle = GOLD; ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('!', n.x, n.y - 104 + Math.sin(s.t * 4) * 4);
    }
  }]);
  for (const sh of s.sheep) if (inView(sh.x, sh.y)) drawables.push([sh.y + 14, () => {
    shadow(ctx, sh.x, sh.y + 14, 24, 8);
    ctx.fillStyle = '#f4efe2';
    for (const [dx, dy, r] of [[0,-8,20],[-16,-4,14],[16,-4,14],[0,-20,15]]) {
      ctx.beginPath(); ctx.arc(sh.x + dx, sh.y + dy, r, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#4a3a28';
    ctx.beginPath(); ctx.ellipse(sh.x + 24 * sh.dir, sh.y - 8, 9, 7, 0, 0, 7); ctx.fill();
    ctx.fillRect(sh.x - 14, sh.y + 4, 5, 12);
    ctx.fillRect(sh.x + 10, sh.y + 4, 5, 12);
  }]);
  if (s.mode !== 'horse') drawables.push([s.horse.y + 26, () => drawHorse(ctx, s.horse, s.t, false)]);
  if (s.mode !== 'boat') drawables.push([s.boat.y + 26, () => drawBoat(ctx, s.boat, s.t, false)]);
  drawables.push([s.player.y + 26, () => {
    if (s.mode === 'horse') {
      drawHorse(ctx, s.horse, s.t, true);
      drawPerson(ctx, { ...s.player, y: s.player.y - 44 }, s.t, '#2e7a7b', '#e3c184');
    } else if (s.mode === 'boat') {
      drawBoat(ctx, s.boat, s.t, true);
      drawPerson(ctx, { ...s.player, x: s.player.x - 26 * s.boat.dir, y: s.player.y - 16 }, s.t, '#2e7a7b', '#e3c184');
    } else {
      drawPerson(ctx, s.player, s.t, '#2e7a7b', '#e3c184');
    }
  }]);
  drawables.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());

  // Butterflies by day, fireflies by dusk.
  for (let i = 0; i < 26; i++) {
    const bx = camX + ((i * 173 + s.t * (14 + i % 5 * 4)) % (VIEW.w + 80)) - 40;
    const by = camY + ((i * 211) % VIEW.h) + Math.sin(s.t * 2 + i * 2.4) * 26;
    ctx.fillStyle = s.dusk > 0.5 ? 'rgba(255,230,140,.9)' : ['#f2a0c0','#a0c8f2','#f2d16b'][i % 3];
    const flap = Math.abs(Math.sin(s.t * 9 + i)) * 6;
    ctx.beginPath(); ctx.ellipse(bx - flap / 2, by, 5, 3.4, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + flap / 2, by, 5, 3.4, 0.5, 0, 7); ctx.fill();
  }
  // Birds crossing the sky.
  ctx.strokeStyle = 'rgba(40,50,60,.75)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = camX + ((i * 311 + s.t * 42) % (VIEW.w + 200)) - 100;
    const by = camY + 70 + (i % 4) * 44 + Math.sin(s.t + i) * 8;
    const flap = Math.sin(s.t * 7 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
  ctx.restore();

  // Time-of-day wash and vignette.
  if (s.dusk > 0) {
    ctx.fillStyle = `rgba(70,45,95,${0.34 * s.dusk})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const warm = ctx.createLinearGradient(0, 0, 0, VIEW.h);
    warm.addColorStop(0, `rgba(255,150,80,${0.16 * s.dusk})`);
    warm.addColorStop(1, 'rgba(255,150,80,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,20,14,.32)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // Festival fireworks over the shrine once the bell has rung.
  if (s.fireworks) {
    for (let i = 0; i < 5; i++) {
      const cycle = (s.t * 0.45 + i * 0.37) % 1;
      const cx = 180 + i * 230, cy = 120 + (i % 3) * 70;
      const cols = ['#ffd166', '#ef6f9c', '#7fe3e0', '#b49ae0', '#9fe870'];
      ctx.fillStyle = cols[i];
      for (let p = 0; p < 22; p++) {
        const a = (p / 22) * Math.PI * 2;
        const r = cycle * 105;
        ctx.globalAlpha = 1 - cycle;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r + cycle * cycle * 46, 5, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }
}

// --- interface ------------------------------------------------------------

function drawMinimap(ctx, s, terrain) {
  const w = 252, h = 182, x = VIEW.w - w - 18, y = 18;
  ctx.save();
  roundRect(ctx, x - 5, y - 5, w + 10, h + 10, 14);
  ctx.fillStyle = 'rgba(44,36,24,.88)'; ctx.fill();
  roundRect(ctx, x, y, w, h, 10); ctx.clip();
  ctx.drawImage(terrain, 0, 0, WORLD.w, WORLD.h, x, y, w, h);
  const mx = (wx) => x + (wx / WORLD.w) * w;
  const my = (wy) => y + (wy / WORLD.h) * h;
  if (s.route) {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.setLineDash([5, 5]);
    ctx.beginPath();
    s.route.forEach(([rx, ry], i) => i ? ctx.lineTo(mx(rx), my(ry)) : ctx.moveTo(mx(rx), my(ry)));
    ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center';
  for (const l of LANDMARKS) {
    ctx.fillStyle = s.discovered.has(l.id) ? '#fff3cf' : 'rgba(255,243,207,.55)';
    ctx.beginPath(); ctx.arc(mx(l.x), my(l.y), 8, 0, 7); ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(l.icon, mx(l.x), my(l.y) + 4.5);
  }
  const [tx, ty] = QUESTS[s.quest].target;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(mx(tx), my(ty) - 11); ctx.lineTo(mx(tx) - 8, my(ty));
  ctx.lineTo(mx(tx), my(ty) + 11); ctx.lineTo(mx(tx) + 8, my(ty));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#2e7a7b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(mx(s.player.x), my(s.player.y), 6.5, 0, 7);
  ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = PARCH; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText('M · map of the vale', VIEW.w - 24, y + h + 26);
}

export function drawHUD(ctx, s, terrain) {
  const q = QUESTS[s.quest];
  const [tx, ty] = q.target;
  const dist = Math.round(Math.hypot(tx - s.player.x, ty - s.player.y) / 10);
  // Quest card.
  roundRect(ctx, 18, 18, 396, 104, 14);
  ctx.fillStyle = 'rgba(44,36,24,.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(232,169,28,.75)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('✦ ' + q.title.toUpperCase(), 38, 48);
  ctx.fillStyle = '#f6ecCD'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(q.text, 38, 78, 360);
  ctx.fillStyle = 'rgba(246,236,205,.85)'; ctx.font = '16px Georgia, serif';
  const arrow = ['→','↘','↓','↙','←','↖','↑','↗'][
    (Math.round(Math.atan2(ty - s.player.y, tx - s.player.x) / (Math.PI / 4)) + 8) % 8];
  ctx.fillText(`${arrow} ${dist} paces · ${q.place}`, 38, 104);

  drawMinimap(ctx, s, terrain);

  // Bottom satchel bar.
  roundRect(ctx, 18, VIEW.h - 62, 560, 46, 12);
  ctx.fillStyle = 'rgba(44,36,24,.85)'; ctx.fill();
  ctx.fillStyle = '#f6ecCD'; ctx.font = 'bold 18px Georgia, serif'; ctx.textAlign = 'left';
  const modeName = s.mode === 'horse' ? '♞ on horseback' : s.mode === 'boat' ? '⚓ under sail' : '➤ on foot';
  ctx.fillText(`◆ shards ${s.shards.size}/12    ❀ petals ${s.petalsGot.size}/3    ${modeName}`, 38, VIEW.h - 33);
  // Stamina.
  roundRect(ctx, VIEW.w - 268, VIEW.h - 54, 230, 14, 7);
  ctx.fillStyle = 'rgba(44,36,24,.8)'; ctx.fill();
  roundRect(ctx, VIEW.w - 265, VIEW.h - 51, 224 * Math.max(0, Math.min(1, s.stamina)), 8, 4);
  ctx.fillStyle = s.stamina > 0.25 ? '#9fe870' : '#ef6f6f'; ctx.fill();
  ctx.fillStyle = PARCH; ctx.font = '14px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText('WASD move · Shift run · E ride/sail/talk · click waypoint · N sound', VIEW.w - 24, VIEW.h - 66);

  // Region banner.
  if (s.banner && s.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, s.bannerT);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillStyle = 'rgba(44,36,24,.55)';
    ctx.fillText(s.banner, 642, 108);
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(s.banner, 640, 105);
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('— discovered —', 640, 136);
    ctx.globalAlpha = 1;
  }
  // Toast line.
  if (s.toast && s.toastT > 0) {
    ctx.globalAlpha = Math.min(1, s.toastT);
    ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(s.toast).width + 52;
    roundRect(ctx, 640 - w / 2, VIEW.h - 128, w, 44, 12);
    ctx.fillStyle = 'rgba(44,36,24,.9)'; ctx.fill();
    ctx.strokeStyle = 'rgba(232,169,28,.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(s.toast, 640, VIEW.h - 100);
    ctx.globalAlpha = 1;
  }
  // Nearby interaction prompt.
  if (s.prompt) {
    ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(s.prompt).width + 44;
    roundRect(ctx, 640 - w / 2, VIEW.h - 184, w, 40, 11);
    ctx.fillStyle = 'rgba(246,236,205,.95)'; ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(s.prompt, 640, VIEW.h - 158);
  }
}

export function drawMap(ctx, s, terrain) {
  ctx.fillStyle = 'rgba(18,26,20,.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 90, y = 62, w = 1100, h = 596;
  roundRect(ctx, x - 12, y - 12, w + 24, h + 24, 20);
  ctx.fillStyle = '#e9d9ae'; ctx.fill();
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save();
  roundRect(ctx, x, y, w, h, 14); ctx.clip();
  ctx.drawImage(terrain, 0, 0, WORLD.w, WORLD.h, x, y, w, h);
  const mx = (wx) => x + (wx / WORLD.w) * w;
  const my = (wy) => y + (wy / WORLD.h) * h;
  if (s.route) {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.setLineDash([3, 17]); ctx.lineDashOffset = -s.t * 40;
    ctx.beginPath();
    s.route.forEach(([rx, ry], i) => i ? ctx.lineTo(mx(rx), my(ry)) : ctx.moveTo(mx(rx), my(ry)));
    ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.textAlign = 'center';
  for (const l of LANDMARKS) {
    ctx.fillStyle = '#fff8e2';
    ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(mx(l.x), my(l.y), 17, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '19px Georgia, serif';
    ctx.fillText(l.icon, mx(l.x), my(l.y) + 7);
    ctx.font = 'bold 17px Georgia, serif';
    const label = l.name;
    const lw = ctx.measureText(label).width + 18;
    roundRect(ctx, mx(l.x) - lw / 2, my(l.y) + 20, lw, 26, 8);
    ctx.fillStyle = 'rgba(246,236,205,.92)'; ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(label, mx(l.x), my(l.y) + 38);
  }
  const [tx, ty] = QUESTS[s.quest].target;
  ctx.fillStyle = GOLD;
  const bob = Math.sin(s.t * 4) * 4;
  ctx.beginPath();
  ctx.moveTo(mx(tx), my(ty) - 34 + bob); ctx.lineTo(mx(tx) - 14, my(ty) - 12 + bob);
  ctx.lineTo(mx(tx), my(ty) + 10 + bob); ctx.lineTo(mx(tx) + 14, my(ty) - 12 + bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#2e7a7b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(mx(s.player.x), my(s.player.y), 11, 0, 7);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2e7a7b'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('you', mx(s.player.x), my(s.player.y) - 18);
  ctx.restore();
  ctx.fillStyle = '#fff3cf'; ctx.textAlign = 'center';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Map of Emberbrook Vale', 640, 38);
  ctx.font = '17px Georgia, serif';
  ctx.fillText('gold dots follow the roads to your task · M or Esc to close · click the map to set a waypoint', 640, VIEW.h - 14);
}

export function drawTitle(ctx, s) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, 'rgba(20,34,28,.25)');
  grad.addColorStop(0.55, 'rgba(20,34,28,.05)');
  grad.addColorStop(1, 'rgba(20,34,28,.62)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillStyle = 'rgba(44,36,24,.6)';
  ctx.fillText('Emberbrook Vale', 644, 168);
  ctx.fillStyle = '#fff3cf';
  ctx.fillText('Emberbrook Vale', 640, 163);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = '#f6ecCD';
  ctx.fillText('an open world to cross — on foot, on horseback, under sail', 640, 208);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Light the lighthouse, free the windmill, ring the Frostbell', 640, 244);
  const pulse = 0.75 + Math.sin(s.t * 3) * 0.25;
  ctx.globalAlpha = pulse;
  roundRect(ctx, 440, 560, 400, 58, 16);
  ctx.fillStyle = 'rgba(44,36,24,.9)'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff3cf'; ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('Press Enter or click to set out', 640, 597);
  ctx.font = '17px Georgia, serif'; ctx.fillStyle = 'rgba(246,236,205,.92)';
  ctx.fillText('WASD / arrows move · Shift run · E talk, ride, sail · M map · click sets a waypoint', 640, 652);
}
