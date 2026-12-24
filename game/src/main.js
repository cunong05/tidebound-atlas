// Tidebound Atlas — game state, loop, combat, sailing, quests and save data.
import { WORLD, ISLANDS, LIGHTHOUSES, HOUSES, DOCKS, ROUTE, islandAt, isWater, landDepth } from './world.js';
import { NPCS, spawnEnemies, spawnPickups, makeBoss, updateEnemy } from './entities.js';
import { questState, currentStep, advance } from './quests.js';
import { initInput, keys, pressed, mouse, moveVector, consumePresses } from './input.js';
import { ensureAudio, updateMusic, sfx } from './audio.js';
import { drawSea, drawIsland, drawDock, drawHouse, drawLighthouse, drawDecor, drawBoat,
  drawCharacter, drawEnemy, drawPickup, drawCompassPickup, drawBirdsAndClouds,
  drawWeather, drawNightOverlay } from './render.js';
import { drawHUD, drawFullChart, drawDialog, drawTitle, drawVictory } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280, H = 480, ZOOM = 0.85, VW = W / ZOOM, VH = H / ZOOM;
const SAVE_KEY = 'tidebound-atlas-save-v1';

function freshState() {
  return {
    mode: 'title', t: 0, elapsed: 0, kills: 0,
    player: { x: 760, y: 2420, face: 1, hp: 6, maxHp: 6, stamina: 100, coins: 0, stars: 0,
      sailing: false, moving: false, swing: 0, hurtCd: 0, stepT: 0 },
    boat: { x: 820, y: 2820, face: 1 },
    quest: questState(), enemies: spawnEnemies(), pickups: spawnPickups(), boss: makeBoss(),
    particles: [], projectiles: [], dialog: null, mapOpen: false, prompt: '',
    toast: '', toastT: 0, location: 'Lantern Harbor', dayPhase: 0.32, weather: 'petals',
    weatherLabel: '🌸 Petal breeze', clockLabel: '☀ Morning', hasSave: false, camOffY: 0,
    elapsedLabel: '0:00', shake: 0,
  };
}
let S = freshState();

function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      player: { x: S.player.x, y: S.player.y, hp: S.player.hp, coins: S.player.coins, stars: S.player.stars },
      boat: S.boat, quest: S.quest, kills: S.kills, elapsed: S.elapsed,
      taken: S.pickups.map(p => p.taken ? 1 : 0).join(''),
    }));
  } catch (e) { /* private mode: play on without saving */ }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const d = JSON.parse(raw);
    Object.assign(S.player, d.player); Object.assign(S.boat, d.boat);
    S.quest = Object.assign(questState(), d.quest); S.kills = d.kills || 0; S.elapsed = d.elapsed || 0;
    if (d.taken) S.pickups.forEach((p, i) => { p.taken = d.taken[i] === '1'; });
    if (S.quest.bossDown) S.boss.hp = 0;
    return true;
  } catch (e) { return false; }
}
S.hasSave = (() => { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } })();

function toast(msg) { S.toast = msg; S.toastT = 3.2; }
function burst(x, y, color, n = 16, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.2832, v = speed * (0.35 + Math.random() * 0.85);
    S.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 55, life: 0.7 + Math.random() * 0.6, color, r: 2.5 + Math.random() * 3.5 });
  }
}
function camera() {
  return {
    x: Math.max(0, Math.min(WORLD.w - VW, S.player.x - VW / 2)),
    y: Math.max(0, Math.min(WORLD.h - VH, S.player.y - VH / 2 + S.camOffY)),
  };
}
function nightAmount() { // dayPhase 0..1, noon at 0.5
  const d = Math.abs(S.dayPhase - 0.5) * 2;
  return Math.max(0, Math.min(1, (d - 0.55) / 0.4));
}
function updateSky(dt) {
  S.dayPhase = (S.dayPhase + dt / 240) % 1; // a full day every four minutes
  const p = S.dayPhase;
  S.clockLabel = p < 0.22 ? '🌙 Night' : p < 0.36 ? '🌅 Dawn' : p < 0.62 ? '☀ Daytime' : p < 0.78 ? '🌇 Dusk' : '🌙 Night';
  const isle = islandAt(S.player.x, S.player.y);
  const biome = isle ? isle.biome : 'sea';
  const skies = { harbor: ['petals', '🌸 Petal breeze'], pine: ['petals', '🍃 Pine pollen'],
    desert: ['clear', '☀ Coral sun'], snow: ['snow', '❄ Snowfall'], volcano: ['embers', '🔥 Ember drift'],
    sea: ['rain', '🌦 Sea squall'] };
  // Rain only in squalls at sea, alternating with clear spells.
  let [w, label] = skies[biome] || skies.sea;
  if (biome === 'sea' && Math.floor(S.t / 45) % 2 === 0) { w = 'clear'; label = '🌊 Fair winds'; }
  S.weather = w; S.weatherLabel = label;
  S.location = isle ? isle.name : 'The Lantern Sea';
}

function nearest(list, x, y, maxD) {
  let best = null, bd = maxD;
  for (const o of list) { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; best = o; } }
  return best;
}

function interact() {
  const p = S.player, q = S.quest;
  const npc = nearest(NPCS, p.x, p.y, 95);
  if (npc) {
    S.dialog = npc; sfx.talk();
    if (npc.id === 'mara' && q.step === 0) { advance(q); toast('Quest updated: take the brass compass'); sfx.quest(); }
    saveGame(); return;
  }
  if (q.step === 1 && Math.hypot(845 - p.x, 2405 - p.y) < 95) {
    q.compass = true; advance(q); sfx.star(); burst(845, 2380, '#ffe9a3', 26, 160);
    toast('🧭 Brass compass taken — sail north-east to Pinewhisper Isle'); saveGame(); return;
  }
  const li = LIGHTHOUSES.findIndex(l => Math.hypot(l.x - p.x, l.y - p.y) < 110);
  if (li >= 0 && !q.lit[li]) {
    const stepFor = { 1: 2, 2: 3, 3: 4, 4: 5, 0: 6 }[li];
    if (li === 4 && !q.bossDown) { toast('The Ember Lantern is sealed by the Reef Warden!'); sfx.boss(); return; }
    if (q.step < stepFor) { toast('This lantern waits for its place in the chart. Follow the quest ◆'); return; }
    q.lit[li] = true; sfx.lantern(); burst(LIGHTHOUSES[li].x, LIGHTHOUSES[li].y - 130, '#ffe9a3', 44, 220);
    if (li === 0) { q.done = true; S.mode = 'victory'; sfx.win(); burst(p.x, p.y - 60, '#ffd166', 60, 260); }
    else { advance(q); toast(`★ ${LIGHTHOUSES[li].name} relit! Next: ${currentStep(q).title}`); }
    saveGame(); return;
  }
}

function toggleBoat() {
  const p = S.player;
  if (p.sailing) {
    if (landDepth(p.x, p.y) > 0.02 || nearest(DOCKS, p.x, p.y, 190)) {
      p.sailing = false; p.y -= 46; sfx.splash(); toast('⚓ Ashore. Press F at the boat to sail again.');
    } else toast('Too deep to step ashore — sail closer to a beach or dock.');
  } else if (Math.hypot(S.boat.x - p.x, S.boat.y - p.y) < 150) {
    p.sailing = true; p.x = S.boat.x; p.y = S.boat.y - 18; sfx.sail();
    toast('⛵ Under sail! Steer with WASD, follow the gold route.');
  }
  saveGame();
}

function swingSword() {
  const p = S.player;
  if (p.sailing || p.swing > 0.35) return;
  p.swing = 1; sfx.swing();
  const cam = camera();
  const aimX = cam.x + mouse.x / ZOOM, aimY = cam.y + mouse.y / ZOOM;
  p.face = aimX >= p.x ? 1 : -1;
  const foes = [...S.enemies.filter(e => e.hp > 0), ...(S.boss.hp > 0 ? [S.boss] : [])];
  for (const e of foes) {
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    const reach = e.boss ? 175 : 105;
    if (d < reach && Math.sign(e.x - p.x || p.face) === p.face) {
      e.hp -= 1; e.flash = 1; sfx.hit();
      e.knockX = p.face * (e.boss ? 60 : 260); e.knockY = -70;
      burst(e.x, e.y - 34, e.boss ? '#7fd0c9' : '#ffd166', 12, 150);
      if (e.boss && e.state === 'sleep') { e.state = 'chase'; sfx.boss(); toast('☠ The Reef Warden wakes!'); }
      if (e.hp <= 0) killEnemy(e);
    }
  }
}
function killEnemy(e) {
  S.kills++; burst(e.x, e.y - 30, '#ffe9a3', 30, 200);
  S.player.coins += e.boss ? 40 : 3 + ((Math.random() * 4) | 0);
  if (e.boss) {
    S.quest.bossDown = true; S.shake = 14; sfx.lantern();
    if (S.quest.step === 5) advance(S.quest);
    toast('★ Reef Warden defeated! Light the Ember Lantern, then sail home.');
  } else toast(`${e.name} bested! +coins`);
  saveGame();
}
function hurtPlayer(dmg, fromX) {
  const p = S.player;
  if (p.hurtCd > 0 || S.mode !== 'play') return;
  p.hp -= dmg; p.hurtCd = 1.1; S.shake = Math.max(S.shake, 7); sfx.hurt();
  burst(p.x, p.y - 36, '#e86a7a', 14, 150);
  if (p.hp <= 0) {
    p.hp = p.maxHp; p.x = 760; p.y = 2420; p.sailing = false;
    S.boat.x = 820; S.boat.y = 2820;
    toast('🌊 The tide carried you home to Lantern Harbor. Your chart is safe.');
    saveGame();
  }
}

function update(dt) {
  S.t += dt;
  S.toastT = Math.max(0, S.toastT - dt);
  S.shake = Math.max(0, S.shake - dt * 26);
  for (const pt of S.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 190 * dt; pt.life -= dt; }
  S.particles = S.particles.filter(pt => pt.life > 0);
  if (S.mode === 'title') {
    S.player.moving = false; updateSky(dt * 0.25);
    if (pressed['enter'] || mouse.clicked) { ensureAudio(); if (S.hasSave) loadGame(); S.mode = 'play'; toast('◆ ' + currentStep(S.quest).title); }
    if (pressed['n']) { const keep = S.hasSave; S = freshState(); S.hasSave = keep; S.mode = 'play'; try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
    return;
  }
  if (S.mode === 'victory') {
    if (pressed['enter']) S.mode = 'play';
    if (pressed['n']) { S = freshState(); S.mode = 'play'; try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
    return;
  }
  S.elapsed += dt;
  const mm = Math.floor(S.elapsed / 60), ss = Math.floor(S.elapsed % 60);
  S.elapsedLabel = `${mm}:${String(ss).padStart(2, '0')}`;
  updateSky(dt); updateMusic(dt, nightAmount() > 0.5);
  if (pressed['m'] || pressed['escape']) S.mapOpen = !S.mapOpen;
  if (S.mapOpen) return;
  const p = S.player;
  p.hurtCd = Math.max(0, p.hurtCd - dt);
  p.swing = Math.max(0, p.swing - dt * 3.4);

  if (S.dialog) {
    if (pressed['e'] || pressed['enter'] || mouse.clicked) S.dialog = null;
    return;
  }
  // Movement: sprinting drains stamina; the sailboat is faster still.
  const mv = moveVector();
  const sprint = (keys['shift'] && p.stamina > 1 && mv.moving && !p.sailing);
  p.stamina = Math.max(0, Math.min(100, p.stamina + (sprint ? -34 : 22) * dt));
  const speed = p.sailing ? 335 : sprint ? 262 : 178;
  p.moving = mv.moving;
  if (mv.moving) {
    if (mv.x) p.face = mv.x > 0 ? 1 : -1;
    const nx = p.x + mv.x * speed * dt, ny = p.y + mv.y * speed * dt;
    if (p.sailing) {
      if (!isWater(nx, p.y) && landDepth(nx, p.y) > 0.16) { /* hull grounds on the beach */ }
      else p.x = nx;
      if (!isWater(p.x, ny) && landDepth(p.x, ny) > 0.16) { }
      else p.y = ny;
      S.boat.x = p.x; S.boat.y = p.y + 18; S.boat.face = p.face;
      if (Math.random() < dt * 9) S.particles.push({ x: p.x - p.face * 44, y: p.y + 22, vx: -p.face * 30, vy: 12, life: 0.8, color: 'rgba(240,252,250,0.9)', r: 4 });
    } else {
      if (!isWater(nx, p.y)) p.x = nx;
      if (!isWater(p.x, ny)) p.y = ny;
      p.stepT -= dt;
      if (p.stepT <= 0) { p.stepT = sprint ? 0.24 : 0.34; sfx.step(); }
    }
    p.x = Math.max(60, Math.min(WORLD.w - 60, p.x));
    p.y = Math.max(60, Math.min(WORLD.h - 60, p.y));
  }
  if (pressed['e']) interact();
  if (pressed['f']) toggleBoat();
  if (mouse.clicked || pressed[' ']) swingSword();

  // Enemies and the boss.
  for (const e of S.enemies) {
    if (e.hp <= 0) continue;
    updateEnemy(e, p, dt, S.t);
    if (!p.sailing && Math.hypot(e.x - p.x, e.y - p.y) < 46) hurtPlayer(e.dmg, e.x);
  }
  if (S.boss.hp > 0) {
    const woke = updateEnemy(S.boss, p, dt, S.t);
    if (woke === 'woke') { sfx.boss(); S.shake = 10; toast('☠ The Reef Warden wakes! Dodge its ember spit!'); }
    if (S.boss.state === 'chase') {
      S.boss.spit -= dt;
      const d = Math.hypot(p.x - S.boss.x, p.y - S.boss.y);
      if (S.boss.spit <= 0 && d > 130 && d < 640) {
        S.boss.spit = 2.1;
        const a = Math.atan2(p.y - 30 - (S.boss.y - 90), p.x - S.boss.x);
        S.projectiles.push({ x: S.boss.x, y: S.boss.y - 90, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, life: 2.6 });
        sfx.boss();
      }
      if (!p.sailing && d < 105) hurtPlayer(2, S.boss.x);
    }
  }
  for (const pr of S.projectiles) {
    pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
    if (Math.random() < 0.8) S.particles.push({ x: pr.x, y: pr.y, vx: 0, vy: -24, life: 0.4, color: '#ff9a5a', r: 3.4 });
    if (Math.hypot(pr.x - p.x, pr.y - (p.y - 32)) < 34) { pr.life = 0; hurtPlayer(1, pr.x); }
  }
  S.projectiles = S.projectiles.filter(pr => pr.life > 0);

  // Pickups.
  for (const pk of S.pickups) {
    if (pk.taken || p.sailing) continue;
    if (Math.hypot(pk.x - p.x, pk.y - p.y) < 42) {
      pk.taken = true;
      if (pk.kind === 'coin') { p.coins++; sfx.coin(); burst(pk.x, pk.y - 8, '#ffd166', 8, 90); }
      if (pk.kind === 'star') { p.stars++; sfx.star(); toast(`★ Chart-star ${p.stars}/15 pressed into the atlas margin`); burst(pk.x, pk.y - 8, '#ffe9a3', 18, 140); }
      if (pk.kind === 'heart') { p.hp = Math.min(p.maxHp, p.hp + 2); sfx.star(); toast('♥ Heart restored'); burst(pk.x, pk.y - 8, '#e86a7a', 14, 110); }
      saveGame();
    }
  }
  // Context prompt.
  const npc = nearest(NPCS, p.x, p.y, 95);
  const lh = LIGHTHOUSES.find((l, i) => !S.quest.lit[i] && Math.hypot(l.x - p.x, l.y - p.y) < 110);
  if (npc) S.prompt = `E — Talk to ${npc.name}`;
  else if (S.quest.step === 1 && Math.hypot(845 - p.x, 2405 - p.y) < 95) S.prompt = 'E — Take the brass compass';
  else if (lh) S.prompt = `E — Relight the ${lh.name}`;
  else if (p.sailing) S.prompt = '⛵ Sailing — F to step ashore near a beach';
  else if (Math.hypot(S.boat.x - p.x, S.boat.y - p.y) < 150) S.prompt = 'F — Board the sailboat';
  else S.prompt = '';
}

function drawRouteInWorld(cam) {
  ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineWidth = 4; ctx.setLineDash([16, 14]); ctx.lineCap = 'round';
  ctx.beginPath();
  ROUTE.forEach(([x, y], i) => i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y));
  ctx.stroke(); ctx.setLineDash([]);
  for (const [x, y] of ROUTE) {
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x - cam.x, y - cam.y, 6, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#8a6a2a'; ctx.lineWidth = 2; ctx.stroke();
  }
  // Quest beacon pillar of light at the current target.
  const step = currentStep(S.quest);
  const bx = step.target.x - cam.x, by = step.target.y - cam.y;
  if (bx > -80 && bx < VW + 80) {
    const g = ctx.createLinearGradient(0, by - 320, 0, by);
    g.addColorStop(0, 'rgba(255,223,107,0)'); g.addColorStop(1, 'rgba(255,223,107,0.5)');
    ctx.fillStyle = g; ctx.fillRect(bx - 13, by - 320, 26, 320);
    ctx.fillStyle = '#ffdf6b'; ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('◆', bx, by - 118 + Math.sin(S.t * 3) * 7);
  }
}

function render() {
  const cam = camera(), night = nightAmount();
  const shX = S.shake ? (Math.random() - 0.5) * S.shake : 0;
  const shY = S.shake ? (Math.random() - 0.5) * S.shake : 0;
  ctx.save(); ctx.scale(ZOOM, ZOOM); ctx.translate(shX, shY);
  drawSea(ctx, cam, VW, VH, S.t, night);
  drawRouteInWorld(cam);
  for (const isle of ISLANDS) drawIsland(ctx, isle, cam, S.t);
  for (const d of DOCKS) drawDock(ctx, d, cam);
  drawDecor(ctx, cam, S.t);
  for (const pk of S.pickups) if (!pk.taken) drawPickup(ctx, pk, cam, S.t);
  if (!S.quest.compass) drawCompassPickup(ctx, cam, S.t);
  for (const h of HOUSES) drawHouse(ctx, h, cam, S.t, night);
  LIGHTHOUSES.forEach((l, i) => drawLighthouse(ctx, l, cam, S.t, S.quest.lit[i], night));
  drawBoat(ctx, S.boat, cam, S.t, S.player.sailing);
  for (const npc of NPCS) {
    const near = Math.hypot(npc.x - S.player.x, npc.y - S.player.y) < 330;
    drawCharacter(ctx, { ...npc, face: S.player.x >= npc.x ? 1 : -1, moving: false, ph: npc.x },
      cam, S.t, { cloak: npc.color, hat: npc.hat, label: near ? npc.name : null });
  }
  for (const e of S.enemies) if (e.hp > 0) drawEnemy(ctx, e, cam, S.t);
  if (S.boss.hp > 0) drawEnemy(ctx, S.boss, cam, S.t);
  // Player (standing in the boat while sailing).
  const pp = S.player.sailing ? { ...S.player, y: S.player.y - 26 } : S.player;
  if (!(S.player.hurtCd > 0.75 && Math.floor(S.t * 14) % 2 === 0))
    drawCharacter(ctx, pp, cam, S.t, { sword: true, swing: S.player.swing });
  for (const pr of S.projectiles) {
    const x = pr.x - cam.x, y = pr.y - cam.y;
    const g = ctx.createRadialGradient(x, y, 1, x, y, 30);
    g.addColorStop(0, 'rgba(255,220,150,0.95)'); g.addColorStop(0.5, 'rgba(255,130,60,0.8)'); g.addColorStop(1, 'rgba(255,100,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 30, 0, 6.2832); ctx.fill();
  }
  for (const pt of S.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, pt.life));
    ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x - cam.x, pt.y - cam.y, pt.r, 0, 6.2832); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawBirdsAndClouds(ctx, cam, VW, S.t);
  ctx.restore();
  drawNightOverlay(ctx, W, H, night, { x: (S.player.x - cam.x) * ZOOM, y: (S.player.y - cam.y) * ZOOM });
  drawWeather(ctx, W, H, S.t, S.weather);
  if (S.mode !== 'title') drawHUD(ctx, W, H, S);
  if (S.mapOpen && S.mode === 'play') drawFullChart(ctx, W, H, S);
  drawDialog(ctx, W, H, S.dialog);
  if (S.mode === 'title') drawTitle(ctx, W, H, S, S.t);
  if (S.mode === 'victory') drawVictory(ctx, W, H, S, S.t);
}

// Deterministic staged scenes for the entry screenshots (?shot=1..4).
function stageShot(n) {
  S.mode = 'play'; S.hasSave = false;
  const p = S.player;
  if (n === 1) { // Harbor town: character, NPC, houses, Grand Lantern, quest tracker.
    p.x = 680; p.y = 2420; p.face = 1; p.coins = 12; p.stars = 2; S.camOffY = -175;
    S.quest.step = 1; S.dayPhase = 0.44; S.prompt = 'E — Talk to Mara the Cartographer';
    S.toast = ''; S.toastT = 0;
  } else if (n === 2) { // Under sail toward the Coral Lantern, gold route in the sea.
    S.quest.compass = true; S.quest.lit[1] = true; S.quest.step = 3;
    p.x = 3650; p.y = 2230; p.face = -1; p.sailing = true; p.coins = 31; p.stars = 5;
    S.boat.x = p.x; S.boat.y = p.y + 18; S.boat.face = -1; S.dayPhase = 0.52; S.camOffY = -30;
    S.toast = '⛵ Sailing the charted route to Coral Dune Cay'; S.toastT = 9;
    S.prompt = '⛵ Sailing — F to step ashore near a beach';
  } else if (n === 3) { // Full sailing chart with route, landmarks and quest.
    S.quest.compass = true; S.quest.lit[1] = true; S.quest.lit[2] = true; S.quest.step = 4;
    p.x = 3450; p.y = 1720; p.sailing = true; p.coins = 48; p.stars = 8;
    S.boat.x = p.x; S.boat.y = p.y + 18; S.mapOpen = true; S.dayPhase = 0.5;
  } else if (n === 4) { // Night boss fight in the Ember Ruin.
    S.quest.compass = true; S.quest.lit = [false, true, true, true, false]; S.quest.step = 5;
    p.x = 4995; p.y = 2425; p.face = 1; p.hp = 5; p.coins = 67; p.stars = 11; p.swing = 0.55;
    S.boss.state = 'chase'; S.boss.hp = 17; S.boss.face = -1;
    S.dayPhase = 0.86; S.camOffY = -165;
    S.projectiles.push({ x: 5035, y: 2245, vx: -300, vy: 60, life: 2 });
    S.toast = ''; S.toastT = 0;
    burst(5000, 2320, '#ff9a5a', 22, 170);
  }
  updateSky(0);
  if (n === 4) { S.weather = 'embers'; S.weatherLabel = '🔥 Ember drift'; S.clockLabel = '🌇 Dusk'; S.toastT = 0; }
  if (n === 2) { S.weather = 'clear'; S.weatherLabel = '🌊 Fair winds'; S.location = 'The Lantern Sea'; }
  if (n === 1) { S.weather = 'petals'; S.weatherLabel = '🌸 Petal breeze'; S.clockLabel = '☀ Morning'; }
}

initInput(canvas, ensureAudio);
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) stageShot(Math.max(1, Math.min(4, parseInt(shotParam, 10) || 1)));
window.__tidebound = S; // handy for automated play-testing

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shotParam) update(dt); else { S.t += dt; S.toastT = 9; }
  render();
  consumePresses();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
