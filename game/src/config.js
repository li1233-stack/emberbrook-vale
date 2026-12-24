// Emberbrook Vale: the shape of the world in one place.
// Coordinates are world pixels; the vale is 3600 x 2600, crossed
// on foot, on horseback and by sailboat.

export const WORLD = { w: 3600, h: 2600 };
export const VIEW = { w: 1280, h: 720 };

// Named places. `icon` is drawn on the map and minimap; `region`
// is the banner shown when the player first walks in.
export const LANDMARKS = [
  { id: 'village',    name: 'Emberbrook Village', x: 520,  y: 1500, icon: '⌂', region: 'Emberbrook Village' },
  { id: 'windmill',   name: 'Barley Windmill',    x: 1180, y: 1120, icon: '✦', region: 'Barley Fields' },
  { id: 'castle',     name: 'Thornkeep Castle',   x: 1700, y: 760,  icon: '♜', region: 'Thornkeep Hill' },
  { id: 'observatory',name: 'Pine Observatory',   x: 760,  y: 420,  icon: '☾', region: 'Whisperpine Forest' },
  { id: 'harbor',     name: 'Gull Harbor',        x: 2480, y: 1420, icon: '⚓', region: 'Gull Harbor' },
  { id: 'lighthouse', name: 'Lantern Lighthouse', x: 3160, y: 1080, icon: '☀', region: 'Lantern Point' },
  { id: 'stones',     name: 'Sunstone Circle',    x: 1050, y: 2240, icon: '◎', region: 'Amber Dunes' },
  { id: 'oasis',      name: 'Palm Oasis',         x: 1750, y: 2180, icon: '♣', region: 'Amber Dunes' },
  { id: 'shrine',     name: 'Frostbell Shrine',   x: 3050, y: 330,  icon: '❄', region: 'Frostbell Peak' },
  { id: 'falls',      name: 'Mirror Falls',       x: 2050, y: 420,  icon: '≈', region: 'Mirror Falls' },
];

// The road network: polylines the gold quest route follows, so the
// route the player is shown is a road they can actually walk.
export const ROADS = [
  [[520,1500],[820,1400],[1180,1240],[1180,1120]],
  [[1180,1120],[1420,980],[1700,820],[1700,760]],
  [[520,1500],[600,1050],[700,650],[760,420]],
  [[1700,760],[2050,560],[2050,420]],
  [[2050,420],[2550,360],[3050,330]],
  [[1180,1120],[1600,1300],[2050,1380],[2480,1420]],
  [[2480,1420],[2720,1280],[2980,1160],[3160,1080]],
  [[520,1500],[700,1900],[1050,2240]],
  [[1050,2240],[1400,2280],[1750,2180]],
  [[1750,2180],[2150,1900],[2480,1420]],
  [[1700,760],[2200,900],[2480,1420]],
];

// The task: one chain that crosses the whole vale and teaches
// every way of travelling it. Each stage names where to go.
export const QUESTS = [
  { title: 'The Festival of Bells',
    text: 'Meet Mira by the village well',
    target: [560, 1440], place: 'Emberbrook Village' },
  { title: 'The Festival of Bells',
    text: 'Gather 3 sunpetals in the meadows',
    target: [900, 1620], place: 'Emberbrook Meadows' },
  { title: 'The Festival of Bells',
    text: 'Free the Barley Windmill sails',
    target: [1180, 1180], place: 'Barley Windmill' },
  { title: 'The Festival of Bells',
    text: 'Sail out and light the lighthouse',
    target: [3160, 1140], place: 'Lantern Lighthouse' },
  { title: 'The Festival of Bells',
    text: 'Ring the Frostbell on the peak',
    target: [3050, 390], place: 'Frostbell Shrine' },
  { title: 'Festival of Bells',
    text: 'Roam free — find every star shard',
    target: [520, 1500], place: 'Emberbrook Village' },
];

// Sunpetals for stage two, star shards hidden for roamers.
export const PETALS = [[900,1620],[760,1780],[1060,1480]];
export const SHARDS = [
  [760,480],[1700,700],[2050,470],[1050,2180],[1750,2120],
  [3160,1020],[3050,270],[420,980],[2280,1760],[1420,1960],
  [2680,760],[640,2320],
];

export const SPAWN = { x: 520, y: 1560 };
export const HORSE_HOME = { x: 660, y: 1580 };
export const BOAT_HOME = { x: 2560, y: 1480 };
