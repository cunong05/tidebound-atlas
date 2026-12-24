// Tidebound Atlas — world data: five lantern isles in one wide sea.
// Coordinates are world pixels; the camera shows only a slice of the chart.
export const WORLD = { w: 5600, h: 3400 };

export const ISLANDS = [
  { id:'harbor', name:'Lantern Harbor', biome:'harbor', x:820,  y:2350, rx:620, ry:430,
    sand:'#e8d29a', grass:'#58a85c', dark:'#3d7d45', accent:'#c96f4a',
    blurb:'A stilted port town of map-sellers, rope-makers and one very old cartographer.' },
  { id:'pine', name:'Pinewhisper Isle', biome:'pine', x:1750, y:1050, rx:560, ry:420,
    sand:'#dcc48e', grass:'#2f7a4d', dark:'#1e5636', accent:'#7a4a2b',
    blurb:'Tall pines hum when the tide turns. Wolves den under the roots.' },
  { id:'coral', name:'Coral Dune Cay', biome:'desert', x:3050, y:2400, rx:600, ry:400,
    sand:'#f0d9a0', grass:'#d9b96a', dark:'#b8934a', accent:'#e07856',
    blurb:'A coral desert of bleached arches, dune crabs and buried chart-stones.' },
  { id:'snow', name:'Frostveil Isle', biome:'snow', x:4050, y:1000, rx:580, ry:430,
    sand:'#e9f2f4', grass:'#cfe4ea', dark:'#9fc3d2', accent:'#5b8fb0',
    blurb:'Snow pines, a frozen pond and a lighthouse rimed in ice.' },
  { id:'ember', name:'Ember Ruin', biome:'volcano', x:5000, y:2350, rx:620, ry:460,
    sand:'#8a6a58', grass:'#5c4a44', dark:'#3a2f2c', accent:'#ff7a3c',
    blurb:'A drowned volcano. The Reef Warden keeps the last lantern dark.' },
];

// Lighthouse per island (the grand beacon sits above the harbor).
export const LIGHTHOUSES = ISLANDS.map((s, i) => ({
  island: s.id, x: s.x + (i === 0 ? -330 : 300), y: s.y - s.ry * 0.55,
  name: ['Grand Lantern', 'Pine Lantern', 'Coral Lantern', 'Frost Lantern', 'Ember Lantern'][i],
  grand: i === 0,
}));

// Sailing route the quest draws on the chart, harbor to ruin and home again.
export const ROUTE = [
  [820, 2350], [1300, 1750], [1750, 1050], [2400, 1650], [3050, 2400],
  [3600, 1650], [4050, 1000], [4600, 1650], [5000, 2350], [3600, 2900], [1800, 2950], [820, 2350],
];

export function islandAt(x, y) {
  for (const s of ISLANDS) {
    const dx = (x - s.x) / s.rx, dy = (y - s.y) / s.ry;
    if (dx * dx + dy * dy < 1) return s;
  }
  return null;
}
export function landDepth(x, y) { // 0 = deep sea, 1 = island heart
  let best = 0;
  for (const s of ISLANDS) {
    const dx = (x - s.x) / s.rx, dy = (y - s.y) / s.ry;
    best = Math.max(best, 1 - (dx * dx + dy * dy));
  }
  return best;
}
export function isWater(x, y) { return landDepth(x, y) < 0.06; }
export function isShore(x, y) { const d = landDepth(x, y); return d >= 0.06 && d < 0.22; }

// Deterministic scatter so every visit charts the same isles.
export function seeded(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export const DECOR = (() => {
  const rnd = seeded(20261224), out = [];
  for (const s of ISLANDS) {
    const n = s.biome === 'pine' ? 150 : s.biome === 'harbor' ? 70 : 105;
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.86;
      const x = s.x + Math.cos(a) * s.rx * r, y = s.y + Math.sin(a) * s.ry * r;
      const kinds = { harbor:['tree','lamp','crate','barrel','flower'], pine:['pine','pine','pine','rock','mushroom'],
        desert:['cactus','rock','bone','shell','palm'], snow:['snowpine','snowpine','rock','ice','snowman'],
        volcano:['basalt','rock','ember','deadTree','crystal'] }[s.biome];
      out.push({ x, y, kind: kinds[(rnd() * kinds.length) | 0], s: 0.75 + rnd() * 0.7, ph: rnd() * 6.28, biome: s.biome });
    }
  }
  // Reef rocks and sea stacks between the isles.
  for (let i = 0; i < 90; i++) {
    const x = 200 + rnd() * (WORLD.w - 400), y = 200 + rnd() * (WORLD.h - 400);
    if (landDepth(x, y) > 0.02) continue;
    out.push({ x, y, kind: rnd() < 0.6 ? 'reef' : 'buoy', s: 0.7 + rnd(), ph: rnd() * 6.28, biome: 'sea' });
  }
  return out.sort((a, b) => a.y - b.y);
})();

export const HOUSES = (() => {
  const rnd = seeded(777), out = [];
  const town = ISLANDS[0];
  const spots = [[-180,-90],[-40,-150],[110,-90],[-260,40],[-90,30],[70,20],[210,60],[-170,150],[0,160],[160,170],[-330,-160],[300,-40]];
  for (const [dx, dy] of spots) out.push({ x: town.x + dx, y: town.y + dy, w: 74 + rnd() * 26, hue: ['#c96f4a','#a8573f','#d98e5f','#8f6bb8','#4a8fa8'][(rnd()*5)|0], roof: ['#7a3b2e','#5d4a7a','#2e6b7a','#8a4a2b'][(rnd()*4)|0] });
  // Outposts: one hut per far isle.
  for (const s of ISLANDS.slice(1)) out.push({ x: s.x - 220, y: s.y + 120, w: 66, hue: '#b08968', roof: '#6b4a2f' });
  return out;
})();

export const DOCKS = ISLANDS.map(s => ({ island: s.id, x: s.x, y: s.y + s.ry * 0.92 }));
export const ISLE_ORDER = ['harbor', 'pine', 'desert', 'snow', 'volcano'];
export function islandByBiome(biome) { return ISLANDS.find(s => s.biome === biome) || null; }
export const LANDMARKS = [
  ...LIGHTHOUSES.map(l => ({ x: l.x, y: l.y, label: l.name, icon: 'lighthouse' })),
  { x: 820, y: 2350, label: 'Lantern Harbor', icon: 'town' },
  { x: 1750, y: 1050, label: 'Pinewhisper Isle', icon: 'pine' },
  { x: 3050, y: 2400, label: 'Coral Dune Cay', icon: 'dune' },
  { x: 4050, y: 1000, label: 'Frostveil Isle', icon: 'snow' },
  { x: 5000, y: 2350, label: 'Ember Ruin — Reef Warden', icon: 'ruin' },
];
