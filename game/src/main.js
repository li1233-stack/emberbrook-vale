// Emberbrook Vale: crossing a small open world for the Festival
// of Bells. Walk, ride and sail between ten landmarks, following
// the gold road-route from task to task.

import { WORLD, VIEW, LANDMARKS, QUESTS, PETALS, SHARDS, SPAWN, HORSE_HOME, BOAT_HOME } from './config.js';
import { buildTerrain, isWater, routeTo } from './world.js';
import { drawWorld, drawHUD, drawMap, drawTitle } from './render.js';
import { wakeAudio, toggleMute, chime, bell, thump, fanfare } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const terrain = buildTerrain();

const state = {
  t: 0,
  title: true,
  mapOpen: false,
  shot: null,
  player: { x: SPAWN.x, y: SPAWN.y, dir: 1, walk: 0, moving: false },
  horse: { x: HORSE_HOME.x, y: HORSE_HOME.y, dir: 1, walk: 0, moving: false },
  boat: { x: BOAT_HOME.x, y: BOAT_HOME.y, dir: 1, walk: 0, moving: false },
  mode: 'foot',
  cam: { x: SPAWN.x, y: SPAWN.y },
  quest: 0,
  petalsGot: new Set(),
  shards: new Set(),
  discovered: new Set(['village']),
  sailsFree: false,
  lit: false,
  bellRung: false,
  fireworks: false,
  stamina: 1,
  dusk: 0,
  route: null,
  routeTimer: 0,
  waypoint: null,
  banner: '',
  bannerT: 0,
  toast: '',
  toastT: 0,
  prompt: '',
  npcs: [
    { name: 'Mira', x: 600, y: 1462, home: [600, 1462], cloak: '#a34a63', hat: '#f2d16b', walk: 0, moving: false, mark: true, line: 'Mira: “The festival needs sunpetals, a turning windmill, a lit lighthouse — and the Frostbell rung.”' },
    { name: 'Old Tam', x: 470, y: 1588, home: [470, 1588], cloak: '#5d7a4a', hat: '#8a5a33', walk: 2, moving: false, line: 'Old Tam: “Horse is saddled by the stable. Roads go everywhere worth going.”' },
    { name: 'Miller June', x: 1246, y: 1188, home: [1246, 1188], cloak: '#8c5a2b', hat: '#f6efe0', walk: 1, moving: false, line: 'June: “Sails are tangled fast. Give the hub a shove, would you?”' },
    { name: 'Keeper Wren', x: 3226, y: 1160, home: [3226, 1160], cloak: '#3e6b8c', hat: '#c94f42', walk: 3, moving: false, line: 'Wren: “Oil’s ready. Light her up and the whole lake will shine.”' },
    { name: 'Fisher Pell', x: 2436, y: 1478, home: [2436, 1478], cloak: '#2e7a7b', hat: '#e3c184', walk: 4, moving: false, line: 'Pell: “Take my boat. East wind, straight to Lantern Point.”' },
    { name: 'Sister Ash', x: 2962, y: 430, home: [2962, 430], cloak: '#7a4a8c', hat: '#f6efe0', walk: 5, moving: false, line: 'Ash: “The bell has slept a year. Wake it gently, traveller.”' },
  ],
  sheep: Array.from({ length: 9 }, (_, i) => ({
    x: 820 + (i % 3) * 130 + (i * 37) % 60,
    y: 1760 + Math.floor(i / 3) * 90,
    dir: i % 2 ? 1 : -1, phase: i * 1.3,
  })),
};
window.__vale = state;

function say(text, seconds = 4.5) {
  state.toast = text;
  state.toastT = seconds;
  statusEl.textContent = text;
}

function refreshRoute() {
  const [tx, ty] = QUESTS[state.quest].target;
  state.route = routeTo(state.player.x, state.player.y, tx, ty);
}

function advanceQuest(message) {
  state.quest = Math.min(state.quest + 1, QUESTS.length - 1);
  state.npcs[0].mark = false;
  fanfare();
  say(message, 6);
  refreshRoute();
}

// Screenshot scenes: the real game, posed at real places.
function poseShot(name) {
  state.shot = name;
  state.title = false;
  if (name === 'cover') {
    state.player.x = 520; state.player.y = 1695;
    state.horse.x = 720; state.horse.y = 1710;
    state.banner = 'Emberbrook Village'; state.bannerT = 3;
    say('Mira is waiting by the well — follow the gold route', 9);
  } else if (name === 'map') {
    state.quest = 3;
    state.petalsGot = new Set([0, 1, 2]);
    state.shards = new Set([0, 1, 3, 9]);
    state.sailsFree = true;
    state.discovered = new Set(['village', 'windmill', 'castle', 'observatory', 'harbor', 'stones']);
    state.player.x = 2480; state.player.y = 1420;
    state.mapOpen = true;
  } else if (name === 'boat') {
    state.quest = 3;
    state.petalsGot = new Set([0, 1, 2]);
    state.shards = new Set([0, 1, 3, 9, 10]);
    state.sailsFree = true;
    state.mode = 'boat';
    state.boat.x = 2790; state.boat.y = 1520; state.boat.dir = 1;
    state.player.x = 2790; state.player.y = 1520;
    state.horse.x = 2400; state.horse.y = 1520;
    state.dusk = 0.78;
    state.banner = 'Lantern Point'; state.bannerT = 3;
    say('Sailing for the lighthouse — light it before dark', 9);
  } else if (name === 'summit') {
    state.quest = 5;
    state.petalsGot = new Set([0, 1, 2]);
    state.shards = new Set([0, 1, 2, 3, 4, 5, 6, 9, 10]);
    state.sailsFree = true;
    state.lit = true;
    state.bellRung = true;
    state.fireworks = true;
    state.player.x = 3050; state.player.y = 462;
    state.dusk = 0.5;
    state.banner = 'Frostbell Peak'; state.bannerT = 3;
    say('The Frostbell rings — the Festival of Bells begins!', 9);
  }
  state.cam.x = state.player.x;
  state.cam.y = state.player.y;
  if (name === 'boat') { state.cam.x += 210; state.cam.y -= 150; }
  if (name === 'summit') state.cam.y -= 120;
  if (name === 'cover') state.cam.y -= 70;
  refreshRoute();
}
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) poseShot(shotParam);
else refreshRoute();

// --- input ---------------------------------------------------------------

const keys = new Set();
addEventListener('keydown', (e) => {
  wakeAudio();
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (state.title && (k === 'enter' || k === ' ')) { state.title = false; say('Meet Mira by the village well'); return; }
  if (k === 'm') state.mapOpen = !state.mapOpen;
  if (k === 'escape') state.mapOpen = false;
  if (k === 'n') say(toggleMute() ? 'Sound off' : 'Sound on', 2);
  if (k === 'e' && !state.title && !state.mapOpen) interact();
  keys.add(k);
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('pointerdown', (e) => {
  wakeAudio();
  const rect = canvas.getBoundingClientRect();
  const sx = (e.clientX - rect.left) / rect.width * VIEW.w;
  const sy = (e.clientY - rect.top) / rect.height * VIEW.h;
  if (state.title) { state.title = false; say('Meet Mira by the village well'); return; }
  if (state.mapOpen) {
    state.waypoint = [
      (sx - 90) / 1100 * WORLD.w,
      (sy - 62) / 596 * WORLD.h,
    ];
    state.mapOpen = false;
    say('Waypoint set — the blue flag marks it', 3);
    return;
  }
  state.waypoint = [sx + state.viewX, sy + state.viewY];
  say('Waypoint set — the blue flag marks it', 2.5);
});

// --- interaction -----------------------------------------------------------

function near(x, y, d) {
  return Math.hypot(state.player.x - x, state.player.y - y) < d;
}

function interact() {
  const q = state.quest;
  if (q === 0 && near(600, 1462, 110)) {
    advanceQuest('Mira: “Gather 3 sunpetals from the meadows, south-east of here.”');
    return;
  }
  if (q === 2 && near(1180, 1180, 150)) {
    state.sailsFree = true;
    advanceQuest('The windmill sails turn again — flour for the festival!');
    return;
  }
  if (q === 3 && near(3160, 1140, 190)) {
    state.lit = true;
    bell(false);
    advanceQuest('The lighthouse blazes — now climb Frostbell Peak, far north-east.');
    return;
  }
  if (q === 4 && near(3050, 390, 170)) {
    state.bellRung = true;
    state.fireworks = true;
    bell(true);
    advanceQuest('The Frostbell rings over the vale — the festival begins!');
    return;
  }
  if (state.mode === 'horse') {
    state.mode = 'foot';
    state.player.x = state.horse.x + 44;
    state.player.y = state.horse.y + 20;
    say('You swing down from the saddle', 2.5);
    return;
  }
  if (state.mode === 'boat') {
    // Step ashore wherever land is within reach.
    for (let a = 0; a < 16; a++) {
      const x = state.boat.x + Math.cos(a / 16 * Math.PI * 2) * 84;
      const y = state.boat.y + Math.sin(a / 16 * Math.PI * 2) * 84;
      if (!isWater(x, y)) {
        state.mode = 'foot';
        state.player.x = x; state.player.y = y;
        say('You tie up and step ashore', 2.5);
        return;
      }
    }
    say('Open water — sail closer to shore to land', 3);
    return;
  }
  if (near(state.horse.x, state.horse.y, 96)) {
    state.mode = 'horse';
    say('On horseback — Shift to gallop, E to dismount', 3.5);
    return;
  }
  if (near(state.boat.x, state.boat.y, 130)) {
    state.mode = 'boat';
    state.player.x = state.boat.x;
    state.player.y = state.boat.y;
    say('Under sail — steer with WASD, E to step ashore', 3.5);
    return;
  }
  for (const npc of state.npcs) {
    if (near(npc.x, npc.y, 92)) { say(npc.line, 6); chime(2); return; }
  }
  if (state.waypoint && near(state.waypoint[0], state.waypoint[1], 60)) {
    state.waypoint = null;
    say('Waypoint reached', 2.5);
  }
}

function currentPrompt() {
  if (state.title || state.mapOpen) return '';
  const q = state.quest;
  if (q === 0 && near(600, 1462, 110)) return 'E · talk to Mira';
  if (q === 2 && near(1180, 1180, 150)) return 'E · free the windmill sails';
  if (q === 3 && near(3160, 1140, 190)) return 'E · light the lighthouse';
  if (q === 4 && near(3050, 390, 170)) return 'E · ring the Frostbell';
  if (state.mode === 'horse') return 'E · dismount';
  if (state.mode === 'boat') return 'E · step ashore (near land)';
  if (near(state.horse.x, state.horse.y, 96)) return 'E · ride the horse';
  if (near(state.boat.x, state.boat.y, 130)) return 'E · board the sailboat';
  for (const npc of state.npcs)
    if (near(npc.x, npc.y, 92)) return 'E · talk to ' + npc.name;
  return '';
}

// --- simulation --------------------------------------------------------------

function tryMove(body, dx, dy, dt) {
  const nx = Math.max(40, Math.min(WORLD.w - 40, body.x + dx * dt));
  const ny = Math.max(40, Math.min(WORLD.h - 40, body.y + dy * dt));
  if (state.mode === 'boat' && body === state.player) {
    if (isWater(nx, ny)) { body.x = nx; body.y = ny; }
    else if (isWater(nx, body.y)) body.x = nx;
    else if (isWater(body.x, ny)) body.y = ny;
    return;
  }
  if (state.mode === 'horse' && body === state.player && isWater(nx, ny)) {
    if (!isWater(nx, body.y)) body.x = nx;
    else if (!isWater(body.x, ny)) body.y = ny;
    return;
  }
  body.x = nx; body.y = ny;
}

let stepTimer = 0;
function update(dt) {
  state.t += dt;
  state.bannerT = Math.max(0, state.bannerT - dt * 0.5);
  state.toastT = Math.max(0, state.toastT - dt);
  if (!state.shot) {
    // Slow day: dusk comes and goes over about four minutes.
    state.dusk = Math.max(0, Math.sin(state.t / 38 - 1.2)) * 0.85;
  }
  // Villagers amble around their homes; sheep graze and drift.
  for (const npc of state.npcs) {
    const a = state.t * 0.14 + npc.walk * 2.1;
    npc.x = npc.home[0] + Math.cos(a) * 34;
    npc.y = npc.home[1] + Math.sin(a * 1.3) * 20;
    npc.moving = true;
    npc.walk += dt * 5;
  }
  for (const sh of state.sheep) {
    sh.x += Math.sin(state.t * 0.22 + sh.phase) * dt * 9;
    sh.dir = Math.cos(state.t * 0.22 + sh.phase) >= 0 ? 1 : -1;
  }
  if (state.title || state.mapOpen || state.shot) {
    state.prompt = '';
    return;
  }

  let mx = 0, my = 0;
  if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
  if (keys.has('d') || keys.has('arrowright')) mx += 1;
  if (keys.has('w') || keys.has('arrowup')) my -= 1;
  if (keys.has('s') || keys.has('arrowdown')) my += 1;
  const len = Math.hypot(mx, my) || 1;
  const running = (keys.has('shift')) && state.stamina > 0.02;
  const swimming = state.mode === 'foot' && isWater(state.player.x, state.player.y);
  let speed = state.mode === 'horse' ? 430 : state.mode === 'boat' ? 360 : 235;
  if (running) speed *= state.mode === 'foot' ? 1.65 : 1.45;
  if (swimming) speed *= 0.45;
  state.stamina = Math.max(0, Math.min(1,
    state.stamina + (running && (mx || my) ? -dt * 0.22 : dt * 0.3)));

  const p = state.player;
  p.moving = !!(mx || my);
  if (p.moving) {
    if (mx) p.dir = Math.sign(mx);
    tryMove(p, mx / len * speed, my / len * speed, dt);
    p.walk += dt * (state.mode === 'foot' ? 11 : 8);
    stepTimer -= dt;
    if (stepTimer <= 0) {
      thump(state.mode === 'horse' ? 70 : state.mode === 'boat' ? 55 : 95);
      stepTimer = state.mode === 'horse' ? 0.24 : 0.34;
    }
  }
  if (state.mode === 'horse') {
    Object.assign(state.horse, { x: p.x, y: p.y, dir: p.dir, walk: p.walk, moving: p.moving });
  } else state.horse.moving = false;
  if (state.mode === 'boat') {
    Object.assign(state.boat, { x: p.x, y: p.y, dir: p.dir, moving: p.moving });
  } else state.boat.moving = false;

  // Camera glides after the traveller, looking a little ahead.
  state.cam.x += (p.x + mx * 70 - state.cam.x) * Math.min(1, dt * 4.5);
  state.cam.y += (p.y + my * 50 - state.cam.y) * Math.min(1, dt * 4.5);

  // Pickups.
  PETALS.forEach(([x, y], i) => {
    if (!state.petalsGot.has(i) && near(x, y, 52)) {
      state.petalsGot.add(i);
      chime(state.petalsGot.size);
      if (state.petalsGot.size === 3 && state.quest === 1) {
        advanceQuest('Three sunpetals gathered — ride north to Barley Windmill.');
      } else {
        say(`Sunpetal gathered (${state.petalsGot.size}/3)`, 3);
      }
    }
  });
  SHARDS.forEach(([x, y], i) => {
    if (!state.shards.has(i) && near(x, y, 52)) {
      state.shards.add(i);
      chime(state.shards.size + 2);
      say(`Star shard found (${state.shards.size}/12)`, 3);
    }
  });
  // Discovering landmarks.
  for (const l of LANDMARKS) {
    if (!state.discovered.has(l.id) && near(l.x, l.y, 270)) {
      state.discovered.add(l.id);
      state.banner = l.region;
      state.bannerT = 3;
      chime(4);
      statusEl.textContent = 'Discovered ' + l.name;
    }
  }
  if (state.waypoint && near(state.waypoint[0], state.waypoint[1], 46)) {
    state.waypoint = null;
    say('Waypoint reached', 2.5);
  }
  state.routeTimer -= dt;
  if (state.routeTimer <= 0) { refreshRoute(); state.routeTimer = 0.6; }
  state.prompt = currentPrompt();
  statusEl.textContent =
    `${QUESTS[state.quest].text} · ${state.mode} · shards ${state.shards.size}/12`;
}

// --- frame loop ----------------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawWorld(ctx, state, terrain);
  if (state.mapOpen) drawMap(ctx, state, terrain);
  else if (state.title) drawTitle(ctx, state);
  else drawHUD(ctx, state, terrain);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
