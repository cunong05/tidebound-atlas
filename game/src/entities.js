// People, creatures and pickups that live on the isles.
import { ISLANDS, LIGHTHOUSES, seeded, islandAt } from './world.js';

export const NPCS = [
  { id:'mara', name:'Mara the Cartographer', role:'cartographer', x:860, y:2280, color:'#8f6bb8', hat:'#5d4a7a',
    lines:['The storm unlit every lantern on the chart, chartmaker.',
           'Take my brass compass. Sail the dashed route, relight each isle lantern,',
           'and mind the Reef Warden sleeping in the Ember Ruin.'] },
  { id:'tomas', name:'Tomas the Ferryman', role:'ferry', x:820, y:2680, color:'#4a8fa8', hat:'#2e6b7a',
    lines:['Your sailboat waits at the dock, friend. Press F beside her to board.',
           'Shift catches a sprint on foot; at sea the sail does the work.'] },
  { id:'inuk', name:'Inuk the Fisher', role:'fisher', x:640, y:2520, color:'#c96f4a', hat:'#7a3b2e',
    lines:['Chart-stars wash up on every shore. Gather them for the atlas margin.',
           'Crabs pinch, wolves chase, and the Warden spits ember. Click to swing.'] },
  { id:'sella', name:'Sella of the Pines', role:'keeper', x:1560, y:1180, color:'#2f7a4d', hat:'#1e5636',
    lines:['The Pine Lantern went dark when the wolves came down from the ridge.',
           'Light it, and the whole forest will hum again.'] },
  { id:'qamar', name:'Qamar the Dune-Walker', role:'keeper', x:2840, y:2520, color:'#d9b96a', hat:'#b8934a',
    lines:['Coral crabs guard the dune lantern. Their shells ring like bells.',
           'Bring a full heart, chartmaker. The desert takes its toll.'] },
  { id:'freya', name:'Freya Frost-Hand', role:'keeper', x:3840, y:1130, color:'#5b8fb0', hat:'#33586e',
    lines:['Ice sprites stole the Frost Lantern flame. Chase them off, please.',
           'Then sail south-east, to where the ruin smoulders.'] },
];

export const ENEMY_TYPES = {
  wolf:  { hp: 3, speed: 118, dmg: 1, color: '#5a6270', name: 'Pine Wolf' },
  crab:  { hp: 4, speed: 72,  dmg: 1, color: '#e07856', name: 'Coral Crab' },
  sprite:{ hp: 2, speed: 140, dmg: 1, color: '#bfe6f2', name: 'Ice Sprite' },
  imp:   { hp: 4, speed: 105, dmg: 2, color: '#ff7a3c', name: 'Ember Imp' },
  gull:  { hp: 2, speed: 130, dmg: 1, color: '#e8e4da', name: 'Storm Gull' },
};

export function spawnEnemies() {
  const rnd = seeded(4242), out = [];
  const plan = [ ['pine','wolf',6], ['desert','crab',6], ['snow','sprite',6], ['volcano','imp',5], ['harbor','gull',3] ];
  for (const [biome, type, n] of plan) {
    const isle = ISLANDS.find(s => s.biome === biome);
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28, r = 0.25 + rnd() * 0.55;
      const x = isle.x + Math.cos(a) * isle.rx * r, y = isle.y + Math.sin(a) * isle.ry * r;
      const t = ENEMY_TYPES[type];
      out.push({ type, name: t.name, x, y, homeX: x, homeY: y, hp: t.hp, maxHp: t.hp,
        speed: t.speed, dmg: t.dmg, color: t.color, vx: 0, vy: 0, ph: rnd() * 6.28,
        state: 'wander', timer: rnd() * 2, flash: 0, knockX: 0, knockY: 0 });
    }
  }
  return out;
}

export function makeBoss() {
  const ruin = ISLANDS[4];
  return { type:'warden', name:'Reef Warden', x: ruin.x + 120, y: ruin.y - 60, homeX: ruin.x + 120, homeY: ruin.y - 60,
    hp: 26, maxHp: 26, speed: 82, dmg: 2, color: '#3a6b6e', vx: 0, vy: 0, ph: 0,
    state: 'sleep', timer: 0, flash: 0, knockX: 0, knockY: 0, spit: 2.2, boss: true };
}

export function spawnPickups() {
  const rnd = seeded(9911), out = [];
  for (const s of ISLANDS) {
    for (let i = 0; i < 9; i++) {
      const a = rnd() * 6.28, r = 0.2 + rnd() * 0.68;
      out.push({ kind: i % 3 === 0 ? 'star' : 'coin', x: s.x + Math.cos(a) * s.rx * r,
        y: s.y + Math.sin(a) * s.ry * r, taken: false, ph: rnd() * 6.28 });
    }
    for (let i = 0; i < 3; i++) {
      const a = rnd() * 6.28, r = 0.3 + rnd() * 0.5;
      out.push({ kind: 'heart', x: s.x + Math.cos(a) * s.rx * r, y: s.y + Math.sin(a) * s.ry * r, taken: false, ph: rnd() * 6.28 });
    }
  }
  return out;
}

// Simple readable AI: wander near home, chase inside aggro range, lunge to bite.
export function updateEnemy(e, player, dt, t) {
  e.flash = Math.max(0, e.flash - dt * 6);
  const dx = player.x - e.x, dy = player.y - e.y, dist = Math.hypot(dx, dy) || 1;
  const aggro = e.boss ? 520 : 300;
  let mx = 0, my = 0;
  if (e.state === 'sleep') {
    if (dist < 340) { e.state = 'chase'; return 'woke'; }
  } else if (dist < aggro && !player.sailing) {
    e.state = 'chase';
    mx = dx / dist; my = dy / dist;
    if (e.type === 'sprite') { mx += Math.sin(t * 5 + e.ph) * 0.7; my += Math.cos(t * 4 + e.ph) * 0.7; }
  } else {
    e.state = 'wander'; e.timer -= dt;
    if (e.timer <= 0) { e.timer = 1.5 + Math.random() * 2; e.wx = e.homeX + (Math.random() - 0.5) * 320; e.wy = e.homeY + (Math.random() - 0.5) * 240; }
    const wx = (e.wx ?? e.homeX) - e.x, wy = (e.wy ?? e.homeY) - e.y, wd = Math.hypot(wx, wy);
    if (wd > 12) { mx = wx / wd * 0.4; my = wy / wd * 0.4; }
  }
  const sp = e.speed * (e.state === 'chase' ? 1 : 0.45);
  e.x += (mx * sp + e.knockX) * dt; e.y += (my * sp + e.knockY) * dt;
  e.knockX *= Math.pow(0.001, dt); e.knockY *= Math.pow(0.001, dt);
  e.face = mx < -0.1 ? -1 : mx > 0.1 ? 1 : (e.face || 1);
  if (!islandAt(e.x, e.y) && !e.boss) { e.x -= mx * sp * dt * 1.4; e.y -= my * sp * dt * 1.4; }
  return null;
}
export { LIGHTHOUSES };
