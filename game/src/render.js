// All procedural canvas art: sea, isles, town, creatures, weather and light.
import { WORLD, ISLANDS, LIGHTHOUSES, DECOR, HOUSES, DOCKS, landDepth } from './world.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832); ctx.fill();
}
function shadow(ctx, x, y, rx) { ellipse(ctx, x, y, rx, rx * 0.32, 'rgba(20,40,30,0.25)'); }

export function drawSea(ctx, cam, W, H, t, night) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (night > 0.5) { g.addColorStop(0, '#0a2e44'); g.addColorStop(1, '#062033'); }
  else { g.addColorStop(0, '#1b7f9e'); g.addColorStop(0.55, '#146b8c'); g.addColorStop(1, '#0d5578'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Animated wave arcs on a world grid, so the sea moves under the camera.
  ctx.lineWidth = 2;
  const step = 92, ox = -(cam.x % step), oy = -(cam.y % step);
  for (let gy = -1; gy < H / step + 1; gy++) for (let gx = -1; gx < W / step + 1; gx++) {
    const wx = cam.x + ox + gx * step, wy = cam.y + oy + gy * step;
    const ph = Math.sin(t * 1.6 + wx * 0.012 + wy * 0.017);
    if (landDepth(wx, wy) > 0.03) continue;
    ctx.strokeStyle = `rgba(190,235,245,${0.10 + 0.10 * (ph * 0.5 + 0.5)})`;
    ctx.beginPath(); ctx.arc(ox + gx * step + ph * 6, oy + gy * step, 16 + ph * 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath(); ctx.arc(ox + gx * step + 34 - ph * 5, oy + gy * step + 30, 10, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  }
  // Sun glitter path.
  const sg = ctx.createRadialGradient(W * 0.78, -60, 10, W * 0.78, -60, 560);
  sg.addColorStop(0, night > 0.5 ? 'rgba(200,220,255,0.13)' : 'rgba(255,240,190,0.20)');
  sg.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
}

export function drawIsland(ctx, s, cam, t) {
  const x = s.x - cam.x, y = s.y - cam.y;
  if (x + s.rx < -80 || x - s.rx > 1600 || y + s.ry < -80 || y - s.ry > 660) return;
  // Foaming shore ring, breathing with the tide.
  const foam = 1.045 + Math.sin(t * 1.4 + s.x) * 0.006;
  ellipse(ctx, x, y + 8, s.rx * foam, s.ry * foam, 'rgba(240,252,250,0.55)');
  ellipse(ctx, x, y + 4, s.rx * 1.02, s.ry * 1.02, 'rgba(170,225,220,0.7)');
  ellipse(ctx, x, y, s.rx, s.ry, s.sand);
  ellipse(ctx, x, y - 6, s.rx * 0.88, s.ry * 0.86, s.grass);
  ellipse(ctx, x - s.rx * 0.12, y - s.ry * 0.16, s.rx * 0.62, s.ry * 0.58, s.dark);
  ellipse(ctx, x + s.rx * 0.18, y + s.ry * 0.1, s.rx * 0.45, s.ry * 0.4, s.grass);
  // Winding footpath from dock to lighthouse.
  ctx.strokeStyle = s.biome === 'snow' ? 'rgba(150,180,195,0.8)' : 'rgba(214,182,120,0.85)';
  ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(x, y + s.ry * 0.92);
  ctx.quadraticCurveTo(x - s.rx * 0.25, y + s.ry * 0.25, x - s.rx * 0.05, y - s.ry * 0.1);
  ctx.quadraticCurveTo(x + s.rx * 0.22, y - s.ry * 0.35, x + (s.biome === 'harbor' ? -330 : 300), y - s.ry * 0.55);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,90,50,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([3, 14]); ctx.stroke(); ctx.setLineDash([]);
  if (s.biome === 'volcano') drawVolcano(ctx, x + 60, y - 150, t);
  if (s.biome === 'desert') drawCoralArches(ctx, x, y);
  if (s.biome === 'snow') ellipse(ctx, x - 90, y + 60, 150, 62, '#dff2f8'), ellipse(ctx, x - 90, y + 58, 128, 50, '#bfe2f0');
}

function drawVolcano(ctx, x, y, t) {
  ctx.fillStyle = '#4a3a36'; ctx.beginPath();
  ctx.moveTo(x - 190, y + 130); ctx.lineTo(x - 45, y - 90); ctx.lineTo(x + 45, y - 90); ctx.lineTo(x + 190, y + 130); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d4942'; ctx.beginPath();
  ctx.moveTo(x - 45, y - 90); ctx.lineTo(x, y + 130); ctx.lineTo(x + 190, y + 130); ctx.closePath(); ctx.fill();
  ellipse(ctx, x, y - 92, 52, 15, '#2b1d18');
  ellipse(ctx, x, y - 94, 38 + Math.sin(t * 3) * 3, 10, '#ff7a3c');
  ellipse(ctx, x, y - 95, 20, 6, '#ffc46b');
  ctx.strokeStyle = '#ff8a4a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(x + 10, y - 84); ctx.quadraticCurveTo(x + 70, y - 10, x + 55, y + 110); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,200,120,0.8)'; ctx.lineWidth = 3; ctx.beginPath();
  ctx.moveTo(x + 10, y - 84); ctx.quadraticCurveTo(x + 66, y - 10, x + 52, y + 104); ctx.stroke();
  for (let i = 0; i < 5; i++) { // smoke puffs
    const p = (t * 0.14 + i / 5) % 1;
    ellipse(ctx, x + Math.sin(p * 9 + i) * 22 + p * 60, y - 110 - p * 130, 16 + p * 34, 12 + p * 24, `rgba(90,85,90,${0.34 * (1 - p)})`);
  }
}
function drawCoralArches(ctx, x, y) {
  for (const [dx, dy, s] of [[-260, -60, 1], [180, -140, 0.8], [40, 90, 0.65]]) {
    ctx.strokeStyle = '#e8a58a'; ctx.lineWidth = 17 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 62 * s, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#f4c4a8'; ctx.lineWidth = 7 * s;
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 62 * s, Math.PI * 1.08, Math.PI * 1.7); ctx.stroke();
  }
}

export function drawDock(ctx, d, cam) {
  const x = d.x - cam.x, y = d.y - cam.y;
  ctx.fillStyle = '#7a5636';
  for (let i = 0; i < 7; i++) ctx.fillRect(x - 30, y + i * 17, 60, 13);
  ctx.fillStyle = '#5d4026';
  ctx.fillRect(x - 34, y, 8, 118); ctx.fillRect(x + 26, y, 8, 118);
  ctx.fillStyle = '#8a6a44'; ctx.fillRect(x - 30, y, 60, 5);
}

export function drawHouse(ctx, h, cam, t, night) {
  const x = h.x - cam.x, y = h.y - cam.y, w = h.w, hh = w * 0.72;
  if (x < -140 || x > 1640 || y < -140 || y > 720) return;
  shadow(ctx, x + 6, y + hh * 0.52, w * 0.58);
  ctx.fillStyle = h.hue; roundRect(ctx, x - w / 2, y - hh / 2, w, hh, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x - w / 2, y - hh / 2, w, 7);
  // Roof with ridge and chimney.
  ctx.fillStyle = h.roof; ctx.beginPath();
  ctx.moveTo(x - w * 0.62, y - hh / 2 + 4); ctx.lineTo(x, y - hh / 2 - w * 0.42); ctx.lineTo(x + w * 0.62, y - hh / 2 + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath();
  ctx.moveTo(x, y - hh / 2 - w * 0.42); ctx.lineTo(x + w * 0.62, y - hh / 2 + 4); ctx.lineTo(x, y - hh / 2 + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b5a52'; ctx.fillRect(x + w * 0.24, y - hh / 2 - w * 0.36, 11, 22);
  const p = (t * 0.22 + h.x * 0.01) % 1;
  ellipse(ctx, x + w * 0.24 + 6 + p * 16, y - hh / 2 - w * 0.36 - p * 34, 6 + p * 9, 5 + p * 7, `rgba(240,240,240,${0.4 * (1 - p)})`);
  // Door and glowing windows.
  ctx.fillStyle = '#4a3220'; roundRect(ctx, x - 10, y + hh / 2 - 34, 20, 34, 8); ctx.fill();
  ctx.fillStyle = '#ffd98a'; ellipse(ctx, x + 5, y + hh / 2 - 17, 2.4, 2.4, '#ffd98a');
  for (const dx of [-w * 0.3, w * 0.3]) {
    ctx.fillStyle = night > 0.4 ? '#ffca6a' : '#bfe6f2';
    roundRect(ctx, x + dx - 9, y - 8, 18, 18, 3); ctx.fill();
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + dx, y - 8); ctx.lineTo(x + dx, y + 10); ctx.stroke();
  }
  // Flower box.
  ctx.fillStyle = '#7a4a2b'; ctx.fillRect(x - w * 0.3 - 12, y + 12, 24, 6);
  for (let i = 0; i < 4; i++) ellipse(ctx, x - w * 0.3 - 8 + i * 6, y + 11, 3, 3, ['#e86a8a', '#ffd166', '#f4f1de'][i % 3]);
}

export function drawLighthouse(ctx, l, cam, t, lit, night) {
  const x = l.x - cam.x, y = l.y - cam.y, h = l.grand ? 134 : 114;
  if (x < -480 || x > 1980 || y < -340 || y > 900) return;
  if (lit) { // rotating beam under the tower
    const a = t * 0.55 + l.x;
    const grad = ctx.createRadialGradient(x, y - h, 8, x, y - h, 430);
    grad.addColorStop(0, `rgba(255,230,150,${0.34 + night * 0.3})`); grad.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = grad;
    for (const s of [0, Math.PI]) {
      ctx.beginPath(); ctx.moveTo(x, y - h);
      ctx.arc(x, y - h, 430, a + s - 0.16, a + s + 0.16); ctx.closePath(); ctx.fill();
    }
  }
  shadow(ctx, x + 8, y + 6, 44);
  ellipse(ctx, x, y + 4, 52, 16, '#8a7a68'); ellipse(ctx, x, y, 42, 13, '#a08a72');
  // Striped tapered tower.
  for (let i = 0; i < 6; i++) {
    const y0 = y - (h - 34) * i / 6, y1 = y - (h - 34) * (i + 1) / 6;
    const w0 = 30 - i * 2.2, w1 = 30 - (i + 1) * 2.2;
    ctx.fillStyle = i % 2 ? '#f4ead8' : '#c94f43';
    ctx.beginPath(); ctx.moveTo(x - w0, y0); ctx.lineTo(x + w0, y0); ctx.lineTo(x + w1, y1); ctx.lineTo(x - w1, y1); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#33414e'; ctx.fillRect(x - 6, y - 30, 12, 30); // door
  ctx.fillStyle = lit ? '#ffe9a3' : '#9fb6c2';
  roundRect(ctx, x - 17, y - h + 4, 34, 30, 4); ctx.fill();
  ctx.strokeStyle = '#33414e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - h + 4); ctx.lineTo(x, y - h + 34); ctx.stroke();
  ctx.fillStyle = '#33414e'; ctx.beginPath();
  ctx.moveTo(x - 24, y - h + 4); ctx.lineTo(x, y - h - 26); ctx.lineTo(x + 24, y - h + 4); ctx.closePath(); ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(x, y - h + 19, 2, x, y - h + 19, 74);
    glow.addColorStop(0, 'rgba(255,240,180,0.85)'); glow.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - h + 19, 74, 0, 6.2832); ctx.fill();
  }
  // Name plate so landmarks read at a glance.
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  const label = (lit ? '★ ' : '') + l.name, tw = ctx.measureText(label).width + 18;
  ctx.fillStyle = 'rgba(24,38,44,0.78)'; roundRect(ctx, x - tw / 2, y + 14, tw, 21, 10); ctx.fill();
  ctx.fillStyle = lit ? '#ffe9a3' : '#e8f2f0'; ctx.fillText(label, x, y + 29);
}

export function drawDecor(ctx, cam, t) {
  for (const d of DECOR) {
    const x = d.x - cam.x, y = d.y - cam.y;
    if (x < -70 || x > 1580 || y < -90 || y > 670) continue;
    drawDecorItem(ctx, d, x, y, t);
  }
}
function drawDecorItem(ctx, d, x, y, t) {
  const s = d.s, sway = Math.sin(t * 1.7 + d.ph) * 2;
  switch (d.kind) {
    case 'pine': case 'snowpine': {
      shadow(ctx, x + 4, y + 4, 20 * s);
      ctx.fillStyle = '#5d4026'; ctx.fillRect(x - 3 * s, y - 14 * s, 6 * s, 16 * s);
      const greens = d.kind === 'snowpine' ? ['#2e6b6e', '#3a8286', '#e8f4f6'] : ['#1e5636', '#2f7a4d', '#46a05e'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = greens[i]; ctx.beginPath();
        const w = (30 - i * 7) * s, yy = y - (16 + i * 22) * s;
        ctx.moveTo(x - w + sway * i * 0.4, yy); ctx.lineTo(x + sway * i * 0.4, yy - 34 * s); ctx.lineTo(x + w + sway * i * 0.4, yy); ctx.closePath(); ctx.fill();
      }
      break; }
    case 'tree': case 'palm': {
      shadow(ctx, x + 4, y + 4, 20 * s);
      ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sway, y - 24 * s, x + sway * 1.6, y - 40 * s); ctx.stroke();
      if (d.kind === 'palm') {
        ctx.strokeStyle = '#3f9e57'; ctx.lineWidth = 5 * s;
        for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.4;
          ctx.beginPath(); ctx.moveTo(x + sway * 1.6, y - 40 * s);
          ctx.quadraticCurveTo(x + Math.cos(a) * 26 * s, y - 40 * s + Math.sin(a) * 12 * s - 10 * s, x + Math.cos(a) * 40 * s, y - 40 * s + Math.sin(a) * 20 * s + 8 * s); ctx.stroke(); }
      } else {
        ellipse(ctx, x + sway * 1.6, y - 52 * s, 27 * s, 23 * s, '#2f7a4d');
        ellipse(ctx, x - 15 * s + sway, y - 40 * s, 19 * s, 16 * s, '#46a05e');
        ellipse(ctx, x + 16 * s + sway, y - 42 * s, 18 * s, 15 * s, '#58b06a');
        for (let i = 0; i < 5; i++) ellipse(ctx, x + Math.sin(d.ph + i * 2.4) * 18 * s, y - 48 * s + Math.cos(i * 1.9) * 12 * s, 3 * s, 3 * s, '#e86a5a');
      }
      break; }
    case 'cactus': {
      shadow(ctx, x + 3, y + 3, 14 * s); ctx.strokeStyle = '#3f8a57'; ctx.lineWidth = 11 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 44 * s); ctx.stroke();
      ctx.lineWidth = 8 * s;
      ctx.beginPath(); ctx.moveTo(x, y - 26 * s); ctx.lineTo(x - 15 * s, y - 26 * s); ctx.lineTo(x - 15 * s, y - 38 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 32 * s); ctx.lineTo(x + 15 * s, y - 32 * s); ctx.lineTo(x + 15 * s, y - 46 * s); ctx.stroke();
      ellipse(ctx, x, y - 48 * s, 4 * s, 4 * s, '#e86a8a'); break; }
    case 'rock': case 'basalt': case 'reef': case 'ice': {
      const bob = d.kind === 'reef' ? Math.sin(t * 1.8 + d.ph) * 3 : 0;
      if (d.kind === 'reef') ellipse(ctx, x, y + 6 + bob, 30 * s, 9 * s, 'rgba(240,252,250,0.5)');
      ctx.fillStyle = d.kind === 'ice' ? '#cfe9f4' : d.kind === 'basalt' ? '#3a3438' : '#8a8f96';
      ctx.beginPath(); ctx.moveTo(x - 20 * s, y + bob); ctx.lineTo(x - 8 * s, y - 20 * s + bob);
      ctx.lineTo(x + 10 * s, y - 26 * s + bob); ctx.lineTo(x + 22 * s, y + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath();
      ctx.moveTo(x - 8 * s, y - 20 * s + bob); ctx.lineTo(x + 10 * s, y - 26 * s + bob); ctx.lineTo(x + 4 * s, y + bob); ctx.closePath(); ctx.fill();
      break; }
    case 'buoy': {
      const bob = Math.sin(t * 2 + d.ph) * 4;
      ellipse(ctx, x, y + 8 + bob, 18, 5, 'rgba(240,252,250,0.55)');
      ctx.fillStyle = '#c94f43'; ctx.beginPath(); ctx.moveTo(x - 10, y + bob); ctx.lineTo(x + 10, y + bob); ctx.lineTo(x + 5, y - 18 + bob); ctx.lineTo(x - 5, y - 18 + bob); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4ead8'; ctx.fillRect(x - 8, y - 8 + bob, 16, 5);
      ellipse(ctx, x, y - 22 + bob, 4, 4, Math.sin(t * 3 + d.ph) > 0 ? '#ffe9a3' : '#c9a24a');
      break; }
    case 'lamp': {
      ctx.fillStyle = '#33414e'; ctx.fillRect(x - 2, y - 42 * s, 4, 42 * s);
      const glow = ctx.createRadialGradient(x, y - 46 * s, 1, x, y - 46 * s, 30 * s);
      glow.addColorStop(0, 'rgba(255,230,160,0.75)'); glow.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y - 46 * s, 30 * s, 0, 6.2832); ctx.fill();
      ellipse(ctx, x, y - 46 * s, 6 * s, 7 * s, '#ffe9a3'); break; }
    case 'crate': ctx.fillStyle = '#a87c4f'; ctx.fillRect(x - 13 * s, y - 24 * s, 26 * s, 24 * s);
      ctx.strokeStyle = '#7a5636'; ctx.lineWidth = 3; ctx.strokeRect(x - 13 * s, y - 24 * s, 26 * s, 24 * s);
      ctx.beginPath(); ctx.moveTo(x - 13 * s, y - 24 * s); ctx.lineTo(x + 13 * s, y); ctx.stroke(); break;
    case 'barrel': ctx.fillStyle = '#8a5a34'; roundRect(ctx, x - 11 * s, y - 26 * s, 22 * s, 26 * s, 7 * s); ctx.fill();
      ctx.fillStyle = '#5d4026'; ctx.fillRect(x - 11 * s, y - 20 * s, 22 * s, 4); ctx.fillRect(x - 11 * s, y - 9 * s, 22 * s, 4); break;
    case 'flower': for (let i = 0; i < 6; i++) ellipse(ctx, x + Math.sin(i * 2.7 + d.ph) * 14 * s, y + Math.cos(i * 2.1) * 7 * s, 3.4 * s, 3.4 * s, ['#e86a8a', '#ffd166', '#b8a9e8', '#f4f1de'][i % 4]); break;
    case 'mushroom': ctx.fillStyle = '#f4ead8'; ctx.fillRect(x - 3 * s, y - 10 * s, 6 * s, 10 * s);
      ctx.fillStyle = '#c94f43'; ctx.beginPath(); ctx.arc(x, y - 10 * s, 11 * s, Math.PI, 0); ctx.fill();
      ellipse(ctx, x - 4 * s, y - 15 * s, 2 * s, 2 * s, '#fff'); ellipse(ctx, x + 4 * s, y - 13 * s, 1.6 * s, 1.6 * s, '#fff'); break;
    case 'shell': ellipse(ctx, x, y, 9 * s, 6 * s, '#f4c4d8'); ctx.strokeStyle = '#d98eb2'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 6 * s, Math.PI, 0); ctx.stroke(); break;
    case 'bone': ctx.strokeStyle = '#efe6d0'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 16 * s, y); ctx.quadraticCurveTo(x, y - 26 * s, x + 18 * s, y - 4 * s); ctx.stroke(); break;
    case 'snowman': ellipse(ctx, x, y - 8 * s, 13 * s, 11 * s, '#ffffff'); ellipse(ctx, x, y - 26 * s, 9 * s, 9 * s, '#ffffff');
      ellipse(ctx, x - 3 * s, y - 28 * s, 1.6 * s, 1.6 * s, '#222'); ellipse(ctx, x + 3 * s, y - 28 * s, 1.6 * s, 1.6 * s, '#222');
      ctx.fillStyle = '#e07856'; ctx.beginPath(); ctx.moveTo(x, y - 25 * s); ctx.lineTo(x + 11 * s, y - 23 * s); ctx.lineTo(x, y - 22 * s); ctx.fill(); break;
    case 'ember': case 'crystal': {
      const c = d.kind === 'ember' ? '#ff8a4a' : '#b8a9e8';
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - 30 * s); ctx.lineTo(x + 9 * s, y); ctx.lineTo(x - 9 * s, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.moveTo(x, y - 30 * s); ctx.lineTo(x + 4 * s, y); ctx.lineTo(x - 2 * s, y); ctx.closePath(); ctx.fill(); break; }
    case 'deadTree': ctx.strokeStyle = '#2b2320'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4 * s, y - 42 * s); ctx.stroke();
      ctx.lineWidth = 4 * s;
      ctx.beginPath(); ctx.moveTo(x + 3 * s, y - 30 * s); ctx.lineTo(x - 20 * s, y - 46 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 4 * s, y - 38 * s); ctx.lineTo(x + 24 * s, y - 52 * s); ctx.stroke(); break;
    default: ellipse(ctx, x, y, 8 * s, 5 * s, '#7a8a7a');
  }
}

export function drawBoat(ctx, boat, cam, t, sailing) {
  const x = boat.x - cam.x, y = boat.y - cam.y + Math.sin(t * 2 + boat.x * 0.01) * 3;
  const dir = boat.face || 1;
  // Wake trail.
  if (sailing) for (let i = 1; i <= 6; i++) {
    ellipse(ctx, x - dir * i * 26, y + 14 + Math.sin(t * 4 + i) * 3, 20 - i * 2, 5, `rgba(240,252,250,${0.4 - i * 0.055})`);
  }
  ellipse(ctx, x, y + 16, 58, 11, 'rgba(10,50,70,0.35)');
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(Math.sin(t * 1.8) * 0.03);
  // Hull.
  ctx.fillStyle = '#7a4a2b'; ctx.beginPath();
  ctx.moveTo(-56, -6); ctx.lineTo(58, -6); ctx.lineTo(42, 18); ctx.lineTo(-38, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a6538'; ctx.fillRect(-56, -12, 114, 8);
  ctx.fillStyle = '#c94f43'; ctx.fillRect(-56, -4, 114, 5);
  // Mast, billowing sail, pennant.
  ctx.fillStyle = '#5d4026'; ctx.fillRect(-3, -104, 6, 96);
  const billow = 16 + Math.sin(t * 2.4) * 5;
  ctx.fillStyle = '#f7efdc'; ctx.beginPath();
  ctx.moveTo(3, -100); ctx.quadraticCurveTo(52 + billow, -64, 46, -18); ctx.lineTo(3, -18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; ctx.beginPath();
  ctx.moveTo(-3, -92); ctx.quadraticCurveTo(-38 - billow * 0.6, -60, -34, -18); ctx.lineTo(-3, -18); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c94f43'; ctx.lineWidth = 4; ctx.beginPath();
  ctx.moveTo(3, -72); ctx.quadraticCurveTo(34 + billow * 0.7, -64, 48, -44); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath();
  ctx.moveTo(3, -104); ctx.lineTo(30 + Math.sin(t * 6) * 3, -97); ctx.lineTo(3, -90); ctx.closePath(); ctx.fill();
  // Stern lantern.
  ellipse(ctx, -50, -20, 5, 6, '#ffe9a3');
  ctx.restore();
  if (!sailing) {
    ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(24,38,44,0.78)'; roundRect(ctx, x - 62, y - 142, 124, 20, 10); ctx.fill();
    ctx.fillStyle = '#ffe9a3'; ctx.fillText('⛵ Sailboat — press F', x, y - 128);
  }
}

export function drawCharacter(ctx, p, cam, t, opts = {}) {
  const x = p.x - cam.x, y = p.y - cam.y;
  const walk = p.moving ? Math.sin(t * 11) : 0;
  const bob = p.moving ? Math.abs(Math.sin(t * 11)) * 3 : Math.sin(t * 2.2 + (p.ph || 0)) * 1.2;
  const face = p.face || 1, cloak = opts.cloak || '#1f7a7a', hat = opts.hat || '#e8b64c';
  shadow(ctx, x, y + 4, 17);
  // Legs and boots.
  ctx.strokeStyle = '#3a4a5a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5, y - 14 - bob); ctx.lineTo(x - 5 + walk * 8, y - 1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5, y - 14 - bob); ctx.lineTo(x + 5 - walk * 8, y - 1); ctx.stroke();
  // Cloak body.
  ctx.fillStyle = cloak; ctx.beginPath();
  ctx.moveTo(x - 15, y - 12 - bob); ctx.quadraticCurveTo(x - 17, y - 40 - bob, x, y - 44 - bob);
  ctx.quadraticCurveTo(x + 17, y - 40 - bob, x + 15, y - 12 - bob);
  ctx.quadraticCurveTo(x, y - 6 - bob, x - 15, y - 12 - bob); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x - 3, y - 42 - bob, 6, 28);
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(x - 14, y - 22 - bob, 28, 5); // belt
  ellipse(ctx, x, y - 19.5 - bob, 4, 3, '#ffd166');
  // Scarf flowing behind.
  ctx.strokeStyle = '#e86a5a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - face * 6, y - 40 - bob);
  ctx.quadraticCurveTo(x - face * 24, y - 36 - bob + Math.sin(t * 5) * 3, x - face * 30, y - 26 - bob + Math.sin(t * 5 + 1) * 4); ctx.stroke();
  // Head, hair, wide chartmaker hat.
  ellipse(ctx, x, y - 52 - bob, 11, 12, '#f2c49b');
  ellipse(ctx, x + face * 4, y - 51 - bob, 1.8, 2.4, '#2b2320');
  ellipse(ctx, x + face * 8, y - 47 - bob, 2.6, 1.8, 'rgba(232,106,90,0.55)');
  ctx.fillStyle = hat; ellipse(ctx, x, y - 61 - bob, 19, 5.5, hat);
  ctx.beginPath(); ctx.arc(x, y - 61 - bob, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c94f43'; ctx.fillRect(x - 11, y - 64 - bob, 22, 4);
  // Arm + held lantern (or sword swing arc).
  const swing = opts.swing > 0 ? Math.sin((1 - opts.swing) * Math.PI) : 0;
  ctx.strokeStyle = cloak; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + face * 10, y - 36 - bob);
  ctx.lineTo(x + face * (20 + swing * 14), y - 24 - bob - swing * 16); ctx.stroke();
  if (opts.sword) {
    ctx.save(); ctx.translate(x + face * (20 + swing * 14), y - 24 - bob - swing * 16);
    ctx.rotate(face * (-0.7 + swing * 1.9));
    ctx.strokeStyle = '#dfe9ee'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 0); ctx.stroke();
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(2, 0); ctx.stroke();
    ctx.restore();
    if (swing > 0.2) { ctx.strokeStyle = `rgba(220,245,255,${swing * 0.7})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x + face * 12, y - 30 - bob, 42, face > 0 ? -1.2 : 2.2, face > 0 ? 0.6 : 4.0); ctx.stroke(); }
  } else {
    const lx = x + face * 23, ly = y - 18 - bob + Math.sin(t * 3) * 2;
    const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 42);
    glow.addColorStop(0, 'rgba(255,230,160,0.8)'); glow.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, 42, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#33414e'; roundRect(ctx, lx - 6, ly - 8, 12, 16, 3); ctx.fill();
    ellipse(ctx, lx, ly, 4, 5.5, '#ffe9a3');
  }
  if (opts.label) {
    ctx.font = 'bold 12.5px Georgia, serif'; ctx.textAlign = 'center';
    const tw = ctx.measureText(opts.label).width + 16;
    ctx.fillStyle = 'rgba(24,38,44,0.78)'; roundRect(ctx, x - tw / 2, y - 96 - bob, tw, 20, 10); ctx.fill();
    ctx.fillStyle = '#ffe9a3'; ctx.fillText(opts.label, x, y - 82 - bob);
    ctx.fillStyle = '#ffd166'; ctx.beginPath();
    ctx.moveTo(x - 5, y - 76 - bob); ctx.lineTo(x + 5, y - 76 - bob); ctx.lineTo(x, y - 69 - bob); ctx.fill();
  }
}

export function drawEnemy(ctx, e, cam, t) {
  const x = e.x - cam.x, y = e.y - cam.y;
  if (x < -120 || x > 1620 || y < -160 || y > 740) return;
  const face = e.face || 1, flash = e.flash > 0.4;
  const col = flash ? '#ffffff' : e.color;
  shadow(ctx, x, y + 4, e.boss ? 62 : 20);
  ctx.save(); ctx.translate(x, y); ctx.scale(face * (e.type === 'gull' ? 0.72 : 1), e.type === 'gull' ? 0.72 : 1);
  if (e.type === 'wolf') {
    const run = e.state === 'chase' ? Math.sin(t * 13 + e.ph) * 7 : 0;
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const [lx, ph] of [[-14, 0], [-6, 3], [10, 3], [17, 0]]) {
      ctx.beginPath(); ctx.moveTo(lx, -16); ctx.lineTo(lx + Math.sin(t * 13 + ph) * (e.state === 'chase' ? 7 : 0), -1); ctx.stroke(); }
    ellipse(ctx, 0, -24, 27, 15, col); ellipse(ctx, 26, -34, 13, 11, col);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(18, -43); ctx.lineTo(22, -56); ctx.lineTo(27, -44); ctx.fill();
    ctx.beginPath(); ctx.moveTo(28, -44); ctx.lineTo(34, -55); ctx.lineTo(37, -42); ctx.fill();
    ellipse(ctx, 38, -30, 8, 5.5, '#454d59'); ellipse(ctx, 45, -31, 2.6, 2.6, '#222');
    ellipse(ctx, 28, -37, 2.4, 2.4, '#ffb347');
    ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-26, -28);
    ctx.quadraticCurveTo(-42, -38 + run * 0.4, -46, -24); ctx.stroke();
  } else if (e.type === 'crab') {
    const sc = Math.sin(t * 9 + e.ph) * 4;
    ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 16, -12 + i * 4); ctx.lineTo(s * (32 + sc), -2 + i * 3); ctx.stroke(); }
    ellipse(ctx, 0, -20, 30, 19, col); ellipse(ctx, 0, -27, 22, 12, flash ? '#fff' : '#f09a76');
    for (const s of [-1, 1]) { ellipse(ctx, s * 38, -30 + Math.sin(t * 6 + s) * 3, 13, 10, col);
      ctx.fillStyle = '#f4ead8'; ctx.beginPath(); ctx.moveTo(s * 46, -34); ctx.lineTo(s * 56, -28); ctx.lineTo(s * 45, -24); ctx.fill(); }
    for (const s of [-1, 1]) { ctx.strokeStyle = col; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(s * 8, -36); ctx.lineTo(s * 10, -48); ctx.stroke();
      ellipse(ctx, s * 10, -50, 4.5, 4.5, '#fff'); ellipse(ctx, s * 11, -50, 2.2, 2.2, '#222'); }
  } else if (e.type === 'sprite') {
    const hov = Math.sin(t * 4 + e.ph) * 6;
    const glow = ctx.createRadialGradient(0, -34 + hov, 2, 0, -34 + hov, 44);
    glow.addColorStop(0, 'rgba(190,235,250,0.8)'); glow.addColorStop(1, 'rgba(190,235,250,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, -34 + hov, 44, 0, 6.2832); ctx.fill();
    ctx.fillStyle = 'rgba(220,245,255,0.75)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 20, -44 + hov + Math.sin(t * 16) * 4, 18, 7, s * -0.6, 0, 6.2832); ctx.fill(); }
    ellipse(ctx, 0, -32 + hov, 15, 18, col);
    ctx.fillStyle = '#7fc4de'; ctx.beginPath(); ctx.moveTo(-12, -46 + hov); ctx.lineTo(0, -66 + hov); ctx.lineTo(12, -46 + hov); ctx.fill();
    ellipse(ctx, 5, -34 + hov, 2.6, 3.4, '#1d4a5e'); ellipse(ctx, -5, -34 + hov, 2.6, 3.4, '#1d4a5e');
  } else if (e.type === 'imp') {
    const hop = Math.abs(Math.sin(t * 7 + e.ph)) * 8;
    ellipse(ctx, 0, -22 - hop, 18, 20, col);
    ctx.fillStyle = flash ? '#fff' : '#c94f2e';
    ctx.beginPath(); ctx.moveTo(-13, -38 - hop); ctx.lineTo(-22, -56 - hop); ctx.lineTo(-4, -44 - hop); ctx.fill();
    ctx.beginPath(); ctx.moveTo(13, -38 - hop); ctx.lineTo(22, -56 - hop); ctx.lineTo(4, -44 - hop); ctx.fill();
    ellipse(ctx, 6, -26 - hop, 3, 4, '#ffe9a3'); ellipse(ctx, -6, -26 - hop, 3, 4, '#ffe9a3');
    ctx.strokeStyle = '#7a2e1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -16 - hop, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, -24 - hop); ctx.lineTo(-28, -12 - hop + Math.sin(t * 9) * 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -24 - hop); ctx.lineTo(28, -12 - hop - Math.sin(t * 9) * 4); ctx.stroke();
    ellipse(ctx, 0, -52 - hop, 6 + Math.sin(t * 10) * 2, 9, 'rgba(255,180,80,0.85)');
  } else if (e.type === 'gull') {
    const hov = Math.sin(t * 5 + e.ph) * 7, flap = Math.sin(t * 12 + e.ph) * 14;
    ctx.fillStyle = col;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 24, -40 + hov - flap * 0.5, 26, 8, s * (0.35 + flap * 0.012), 0, 6.2832); ctx.fill(); }
    ellipse(ctx, 0, -34 + hov, 20, 12, col); ellipse(ctx, 18, -40 + hov, 9, 8, col);
    ctx.fillStyle = '#e8a33c'; ctx.beginPath(); ctx.moveTo(26, -41 + hov); ctx.lineTo(40, -38 + hov); ctx.lineTo(26, -35 + hov); ctx.fill();
    ellipse(ctx, 20, -42 + hov, 2.2, 2.2, '#222');
    ctx.fillStyle = '#9fb6c2'; ctx.beginPath(); ctx.moveTo(-18, -36 + hov); ctx.lineTo(-34, -42 + hov); ctx.lineTo(-32, -28 + hov); ctx.fill();
  } else if (e.boss) { // Reef Warden: a barnacled crab-titan
    const breathe = Math.sin(t * 1.6) * 3, sc = Math.sin(t * 6) * 5;
    ctx.strokeStyle = col; ctx.lineWidth = 13; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 44, -34 + i * 12); ctx.lineTo(s * (92 + sc), -4 + i * 4); ctx.stroke(); }
    ellipse(ctx, 0, -58 + breathe, 78, 52, col);
    ellipse(ctx, 0, -78 + breathe, 58, 34, flash ? '#fff' : '#4a858a');
    // Coral crown and barnacles.
    for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3;
      ctx.strokeStyle = i % 2 ? '#e07856' : '#e86a8a'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(Math.sin(a) * 44, -104 + breathe);
      ctx.quadraticCurveTo(Math.sin(a) * 58, -132 + breathe, Math.sin(a) * 52 + Math.cos(a) * 14, -148 + breathe); ctx.stroke(); }
    for (let i = 0; i < 9; i++) ellipse(ctx, Math.sin(i * 2.6) * 52, -70 + Math.cos(i * 1.9) * 26 + breathe, 7, 5, '#d8cfc0');
    // Great claws.
    for (const s of [-1, 1]) {
      ellipse(ctx, s * 96, -84 + Math.sin(t * 2.4 + s * 2) * 7, 34, 26, col);
      ctx.fillStyle = '#f4ead8'; ctx.beginPath();
      ctx.moveTo(s * 118, -96 + Math.sin(t * 2.4 + s * 2) * 7); ctx.lineTo(s * 148, -78 + Math.sin(t * 2.4 + s * 2) * 7);
      ctx.lineTo(s * 116, -66 + Math.sin(t * 2.4 + s * 2) * 7); ctx.fill();
    }
    // Glowing eyes on stalks.
    for (const s of [-1, 1]) { ctx.strokeStyle = col; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(s * 20, -100 + breathe); ctx.lineTo(s * 26, -132 + breathe); ctx.stroke();
      ellipse(ctx, s * 26, -136 + breathe, 10, 10, '#ffe9a3'); ellipse(ctx, s * 28, -136 + breathe, 4.5, 4.5, '#7a2e1a'); }
    if (e.state === 'sleep') { ctx.fillStyle = '#cfe9f4'; ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('Z', 70, -150 + Math.sin(t * 2) * 6); ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText('z', 92, -172 + Math.sin(t * 2 + 1) * 6); }
  }
  ctx.restore();
  // Health pips when hurt (boss gets a named bar in the HUD instead).
  if (!e.boss && e.hp < e.maxHp) {
    ctx.fillStyle = 'rgba(20,30,36,0.75)'; roundRect(ctx, x - 24, y - 78, 48, 8, 4); ctx.fill();
    ctx.fillStyle = '#e86a5a'; roundRect(ctx, x - 22, y - 76, 44 * Math.max(0, e.hp / e.maxHp), 4, 2); ctx.fill();
  }
  if (e.boss && e.state !== 'sleep') {
    ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    const label = '⚔ Reef Warden', tw = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(60,24,20,0.85)'; roundRect(ctx, x - tw / 2, y - 196, tw, 24, 12); ctx.fill();
    ctx.fillStyle = '#ffd9c9'; ctx.fillText(label, x, y - 179);
  }
}

export function drawPickup(ctx, p, cam, t) {
  const x = p.x - cam.x, y = p.y - cam.y + Math.sin(t * 3 + p.ph) * 4;
  if (x < -40 || x > 1560 || y < -40 || y > 620) return;
  if (p.kind === 'coin') {
    ellipse(ctx, x, y + 12, 10, 3.5, 'rgba(20,40,30,0.25)');
    const sq = Math.abs(Math.cos(t * 3.4 + p.ph)) * 0.7 + 0.3;
    ellipse(ctx, x, y, 10 * sq, 10, '#ffd166'); ellipse(ctx, x, y, 7 * sq, 7, '#f0b64a');
    ctx.fillStyle = '#a8761f'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('✦', x, y + 3.5);
  } else if (p.kind === 'star') {
    const glow = ctx.createRadialGradient(x, y, 1, x, y, 30);
    glow.addColorStop(0, 'rgba(255,240,180,0.85)'); glow.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 30, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#ffe9a3'; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 1.6; ctx.stroke();
  } else { // heart
    ctx.fillStyle = '#e86a7a'; ctx.beginPath();
    ctx.moveTo(x, y + 10); ctx.bezierCurveTo(x - 16, y - 2, x - 9, y - 14, x, y - 6);
    ctx.bezierCurveTo(x + 9, y - 14, x + 16, y - 2, x, y + 10); ctx.fill();
    ellipse(ctx, x - 5, y - 6, 3, 2.2, 'rgba(255,255,255,0.65)');
  }
}

export function drawCompassPickup(ctx, cam, t) {
  const x = 845 - cam.x, y = 2405 - cam.y + Math.sin(t * 2.6) * 4;
  if (x < -60 || x > 1340) return;
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(x - 26, y + 12, 52, 8); ctx.fillRect(x - 22, y + 20, 6, 20); ctx.fillRect(x + 16, y + 20, 6, 20);
  const glow = ctx.createRadialGradient(x, y, 1, x, y, 44);
  glow.addColorStop(0, 'rgba(255,240,180,0.9)'); glow.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 44, 0, 6.2832); ctx.fill();
  ellipse(ctx, x, y, 17, 17, '#c9a24a'); ellipse(ctx, x, y, 13, 13, '#f7efdc');
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.8);
  ctx.fillStyle = '#c94f43'; ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(4, 0); ctx.lineTo(-4, 0); ctx.fill();
  ctx.fillStyle = '#33414e'; ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(4, 0); ctx.lineTo(-4, 0); ctx.fill();
  ctx.restore(); ellipse(ctx, x, y, 2.6, 2.6, '#8a6a2a');
  ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(24,38,44,0.78)'; roundRect(ctx, x - 52, y - 52, 104, 20, 10); ctx.fill();
  ctx.fillStyle = '#ffe9a3'; ctx.fillText('🧭 Brass Compass', x, y - 38);
}

export function drawBirdsAndClouds(ctx, cam, W, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 613 + t * (9 + i * 2) - cam.x * 0.35) % (W + 420) + W + 420) % (W + 420) - 210;
    const cy = 34 + (i * 67) % 150;
    ellipse(ctx, cx, cy, 74, 17, 'rgba(255,255,255,0.13)');
    ellipse(ctx, cx + 44, cy + 7, 52, 13, 'rgba(255,255,255,0.10)');
    ellipse(ctx, cx - 48, cy + 8, 46, 12, 'rgba(255,255,255,0.10)');
  }
  ctx.strokeStyle = 'rgba(30,50,60,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const bx = ((i * 389 + t * 34 - cam.x * 0.6) % (W + 200) + W + 200) % (W + 200) - 100;
    const by = 52 + (i * 53) % 130 + Math.sin(t * 2 + i * 2) * 7;
    const flap = Math.sin(t * 9 + i * 1.7) * 6;
    ctx.beginPath(); ctx.moveTo(bx - 11, by - flap); ctx.quadraticCurveTo(bx, by + 3, bx, by);
    ctx.quadraticCurveTo(bx, by + 3, bx + 11, by - flap); ctx.stroke();
  }
}

export function drawWeather(ctx, W, H, t, weather) {
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,225,245,0.5)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = (i * 97 + t * 260) % W, y = (i * 61 + t * 620) % H;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15);
    }
    ctx.stroke();
  } else if (weather === 'petals') {
    for (let i = 0; i < 46; i++) {
      const x = (i * 131 + t * 42 + Math.sin(t + i) * 26) % W, y = (i * 83 + t * 30) % H;
      ellipse(ctx, x, y, 4.5, 2.8, i % 3 ? 'rgba(244,196,216,0.8)' : 'rgba(255,240,200,0.85)');
    }
  } else if (weather === 'embers') {
    for (let i = 0; i < 60; i++) {
      const x = (i * 113 + Math.sin(t * 2 + i) * 30 + W) % W, y = H - ((i * 71 + t * 55) % H);
      ellipse(ctx, x, y, 2.6, 2.6, i % 3 ? 'rgba(255,150,80,0.85)' : 'rgba(255,210,130,0.9)');
    }
  } else if (weather === 'snow') {
    for (let i = 0; i < 90; i++) {
      const x = (i * 89 + t * 24 + Math.sin(t * 1.4 + i) * 18 + W) % W, y = (i * 57 + t * 46) % H;
      ellipse(ctx, x, y, 2.8, 2.8, 'rgba(255,255,255,0.9)');
    }
  }
}

export function drawNightOverlay(ctx, W, H, night, playerScreen) {
  if (night <= 0.02) return;
  ctx.fillStyle = `rgba(8,18,48,${night * 0.42})`; ctx.fillRect(0, 0, W, H);
  // Stars.
  ctx.fillStyle = `rgba(255,255,240,${night * 0.9})`;
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % (H * 0.55);
    const tw = 0.6 + 0.4 * Math.sin(i * 7.3);
    ctx.fillRect(x, y, 2 * tw, 2 * tw);
  }
  // Moon.
  ellipse(ctx, W - 120, 58, 24, 24, `rgba(247,239,220,${0.35 + night * 0.6})`);
  ellipse(ctx, W - 130, 52, 20, 20, `rgba(10,24,54,${night * 0.55})`);
  if (playerScreen) {
    const g = ctx.createRadialGradient(playerScreen.x, playerScreen.y, 10, playerScreen.x, playerScreen.y, 190);
    g.addColorStop(0, `rgba(255,225,160,${night * 0.28})`); g.addColorStop(1, 'rgba(255,225,160,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
}
export { WORLD, ISLANDS, LIGHTHOUSES, HOUSES, DOCKS };
