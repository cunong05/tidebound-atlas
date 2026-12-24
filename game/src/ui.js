// HUD, minimap, full chart, dialog, title and victory screens.
import { WORLD, ISLANDS, LIGHTHOUSES, ROUTE, LANDMARKS } from './world.js';
import { roundRect } from './render.js';
import { currentStep, litCount, distanceLabel } from './quests.js';

function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.fillStyle = `rgba(18,34,42,${alpha})`; roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
}
function text(ctx, s, x, y, size = 14, color = '#f4ead8', align = 'left', bold = false) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`; ctx.textAlign = align;
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

export function drawChart(ctx, x, y, w, h, state, full) {
  // Parchment sea-chart of the whole archipelago.
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#175d7d'); g.addColorStop(1, '#0d425e');
  ctx.fillStyle = g; roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.save(); roundRect(ctx, x, y, w, h, 12); ctx.clip();
  const sx = v => x + v / WORLD.w * w, sy = v => y + v / WORLD.h * h;
  // Lat/long graticule.
  ctx.strokeStyle = 'rgba(200,230,240,0.13)'; ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 8, y); ctx.lineTo(x + w * i / 8, y + h); ctx.stroke(); }
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x, y + h * i / 5); ctx.lineTo(x + w, y + h * i / 5); ctx.stroke(); }
  // Quest sailing route, dashed gold.
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = full ? 3.4 : 2.2; ctx.setLineDash([9, 7]); ctx.lineCap = 'round';
  ctx.beginPath();
  ROUTE.forEach(([rx, ry], i) => i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry)));
  ctx.stroke(); ctx.setLineDash([]);
  // Islands as wobbly hand-charted blobs with biome marks and names.
  for (const s of ISLANDS) {
    const blob = (scale, color) => {
      ctx.fillStyle = color; ctx.beginPath();
      for (let i = 0; i <= 26; i++) {
        const a = i / 26 * 6.2832, wob = 1 + Math.sin(a * 3 + s.x) * 0.07 + Math.cos(a * 5 + s.y) * 0.05;
        const px = sx(s.x) + Math.cos(a) * s.rx / WORLD.w * w * scale * wob;
        const py = sy(s.y) + Math.sin(a) * s.ry / WORLD.h * h * scale * wob;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    };
    blob(1, s.sand); blob(0.84, s.grass); blob(0.55, s.dark);
    // Biome doodles: pines, dunes, snow caps, volcano, harbor houses.
    const cx = sx(s.x), cy = sy(s.y), u = full ? 1 : 0.62;
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    if (s.biome === 'volcano') {
      ctx.fillStyle = '#3a2f2c'; ctx.beginPath();
      ctx.moveTo(cx - 26 * u, cy + 12 * u); ctx.lineTo(cx, cy - 26 * u); ctx.lineTo(cx + 26 * u, cy + 12 * u); ctx.fill();
      ctx.fillStyle = '#ff7a3c'; ctx.beginPath(); ctx.ellipse(cx, cy - 25 * u, 8 * u, 3.4 * u, 0, 0, 6.2832); ctx.fill();
    } else if (s.biome === 'harbor') {
      for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#c96f4a', '#8f6bb8', '#4a8fa8'][i % 3];
        ctx.fillRect(cx - 34 * u + i * 16 * u, cy - 4 * u + (i % 2) * 9 * u, 11 * u, 9 * u); }
    } else {
      for (let i = 0; i < 7; i++) {
        const px = cx + Math.sin(i * 2.4 + s.x) * s.rx / WORLD.w * w * 0.5;
        const py = cy + Math.cos(i * 1.9) * s.ry / WORLD.h * h * 0.42;
        ctx.fillStyle = s.biome === 'desert' ? '#b8934a' : s.biome === 'snow' ? '#ffffff' : '#17452c';
        ctx.beginPath(); ctx.moveTo(px - 6 * u, py + 6 * u); ctx.lineTo(px, py - 10 * u); ctx.lineTo(px + 6 * u, py + 6 * u); ctx.fill();
      }
    }
    if (full) text(ctx, s.name, sx(s.x), sy(s.y) + s.ry / WORLD.h * h + 19, 15, '#ffe9a3', 'center', true);
  }
  // Lighthouse pins, lit ones starred.
  LIGHTHOUSES.forEach((l, i) => {
    const lit = state.quest.lit[i];
    ctx.fillStyle = lit ? '#ffd166' : '#e8f2f0';
    ctx.beginPath(); ctx.arc(sx(l.x), sy(l.y), full ? 8 : 5, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#8a2e26'; ctx.lineWidth = 2; ctx.stroke();
    if (full) text(ctx, (lit ? '★ ' : '☆ ') + l.name, sx(l.x), sy(l.y) - 14, 13.5, lit ? '#ffe9a3' : '#d8e8ec', 'center', true);
  });
  // Boss skull marker until defeated.
  if (!state.quest.bossDown) text(ctx, '☠', sx(5120), sy(2290) + 6, full ? 22 : 15, '#ff9a7a', 'center', true);
  // Quest target ring, pulsing.
  const step = currentStep(state.quest), pulse = 1 + Math.sin(state.t * 4) * 0.25;
  ctx.strokeStyle = '#ffdf6b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(sx(step.target.x), sy(step.target.y), (full ? 17 : 11) * pulse, 0, 6.2832); ctx.stroke();
  text(ctx, '◆', sx(step.target.x), sy(step.target.y) + 5, full ? 16 : 12, '#ffdf6b', 'center', true);
  // Player / boat marker with facing tick.
  const px = sx(state.player.x), py = sy(state.player.y);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, full ? 8 : 6, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = '#1f7a7a'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, state.player.sailing ? '⛵' : '🧭', px, py - (full ? 14 : 10), full ? 18 : 13, '#fff', 'center');
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,217,138,0.8)'; ctx.lineWidth = 2; roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  // Compass rose.
  const cx = x + w - (full ? 52 : 30), cy = y + (full ? 52 : 30), r = full ? 34 : 19;
  ctx.save(); ctx.translate(cx, cy);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i % 2 ? 'rgba(244,234,216,0.75)' : '#ffd166';
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.16, 0); ctx.lineTo(-r * 0.16, 0); ctx.fill();
  }
  ctx.restore();
  text(ctx, 'N', cx, cy - r - 5, full ? 15 : 11, '#ffe9a3', 'center', true);
}

export function drawHUD(ctx, W, H, state) {
  const p = state.player, q = state.quest, step = currentStep(q);
  // Top-left vitals panel.
  panel(ctx, 14, 12, 318, 94);
  text(ctx, 'TIDEBOUND ATLAS', 28, 36, 16, '#ffe9a3', 'left', true);
  text(ctx, state.location, 28, 55, 13, '#bfe0ea');
  // Hearts.
  for (let i = 0; i < p.maxHp; i++) {
    const hx = 36 + i * 24, hy = 76;
    ctx.fillStyle = i < p.hp ? '#e86a7a' : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.moveTo(hx, hy + 7);
    ctx.bezierCurveTo(hx - 10, hy - 2, hx - 5, hy - 10, hx, hy - 4);
    ctx.bezierCurveTo(hx + 5, hy - 10, hx + 10, hy - 2, hx, hy + 7); ctx.fill();
  }
  // Stamina bar.
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, 176, 66, 92, 11, 5); ctx.fill();
  ctx.fillStyle = '#7fd08a'; roundRect(ctx, 177, 67, 90 * Math.max(0, p.stamina / 100), 9, 4); ctx.fill();
  text(ctx, '⚡', 168, 76, 12, '#ffe9a3', 'center');
  // Coins, chart-stars, lanterns.
  text(ctx, `🪙 ${p.coins}`, 28, 94 - 0, 14, '#ffd166', 'left', true);
  text(ctx, `★ ${p.stars}/15`, 104, 94, 14, '#ffe9a3', 'left', true);
  text(ctx, `Lanterns ${litCount(q)}/5 lit`, 186, 94, 13.5, '#bfe0ea', 'left', true);
  text(ctx, state.clockLabel, 318, 36, 14, '#ffe9a3', 'right', true);
  text(ctx, state.weatherLabel, 318, 55, 12.5, '#bfe0ea', 'right');

  // Quest tracker under vitals.
  panel(ctx, 14, 114, 372, 76);
  text(ctx, `QUEST ${Math.min(q.step + 1, 7)}/7 — CHART THE LANTERN ISLES`, 28, 136, 12, '#ffd166', 'left', true);
  text(ctx, '◆ ' + step.title, 28, 158, 16.5, '#ffffff', 'left', true);
  text(ctx, `${step.hint}  (${distanceLabel(p.x, p.y, step.target)})`, 28, 178, 12.5, '#cfe4ea');

  // Minimap top-right, always visible.
  drawChart(ctx, W - 302, 12, 288, 176, state, false);
  panel(ctx, W - 302, 192, 288, 22, 0.82);
  text(ctx, 'LANTERN ISLES — press M for full chart', W - 158, 207, 12, '#ffe9a3', 'center', true);

  // Boss bar.
  if (state.boss && state.boss.state !== 'sleep' && state.boss.hp > 0) {
    panel(ctx, W / 2 - 230, 14, 460, 46, 0.88);
    text(ctx, '☠ REEF WARDEN, KEEPER OF THE DARK LANTERN', W / 2, 34, 14, '#ffd9c9', 'center', true);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; roundRect(ctx, W / 2 - 210, 42, 420, 11, 5); ctx.fill();
    ctx.fillStyle = '#e86a5a'; roundRect(ctx, W / 2 - 209, 43, 418 * Math.max(0, state.boss.hp / state.boss.maxHp), 9, 4); ctx.fill();
  }

  // Context prompt + controls strip.
  if (state.prompt) {
    ctx.font = 'bold 15px Georgia, serif';
    const tw = ctx.measureText(state.prompt).width + 34;
    panel(ctx, W / 2 - tw / 2, H - 76, tw, 34, 0.9);
    text(ctx, state.prompt, W / 2, H - 54, 15, '#ffe9a3', 'center', true);
  }
  panel(ctx, 14, H - 40, 560, 28, 0.62);
  text(ctx, 'WASD move · Shift sprint · E talk / light · F board sailboat · Click swing · M chart', 26, H - 21, 13, '#d8e8ec');
  if (state.toast && state.toastT > 0) {
    ctx.font = 'bold 19px Georgia, serif';
    const tw = ctx.measureText(state.toast).width + 44;
    panel(ctx, W / 2 - tw / 2, 72, tw, 42, 0.92);
    text(ctx, state.toast, W / 2, 99, 19, '#ffe9a3', 'center', true);
  }
}

export function drawFullChart(ctx, W, H, state) {
  ctx.fillStyle = 'rgba(4,18,28,0.9)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, 70, 26, W - 140, H - 52, 0.94);
  text(ctx, '✦ THE LANTERN ISLES — SAILING CHART ✦', W / 2, 62, 25, '#ffe9a3', 'center', true);
  drawChart(ctx, 104, 76, W - 208, H - 168, state, true);
  const step = currentStep(state.quest);
  text(ctx, `◆ Quest: ${step.title} — ${step.hint}`, W / 2, H - 62, 16, '#ffffff', 'center', true);
  text(ctx, 'Dashed gold line: the charted sailing route · ★ lit lantern · ☆ dark lantern · ☠ Reef Warden · Press M or Esc to close', W / 2, H - 38, 13.5, '#bfe0ea', 'center');
}

export function drawDialog(ctx, W, H, dialog) {
  if (!dialog) return;
  panel(ctx, W / 2 - 430, H - 158, 860, 112, 0.94);
  // Portrait medallion.
  ctx.fillStyle = dialog.color; ctx.beginPath(); ctx.arc(W / 2 - 372, H - 102, 34, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(W / 2 - 372, H - 108, 15, 0, 6.2832); ctx.fill();
  ctx.fillStyle = dialog.hat; ctx.beginPath(); ctx.ellipse(W / 2 - 372, H - 120, 24, 6, 0, 0, 6.2832); ctx.fill();
  ctx.beginPath(); ctx.arc(W / 2 - 372, H - 120, 13, Math.PI, 0); ctx.fill();
  text(ctx, dialog.name, W / 2 - 322, H - 126, 17, '#ffe9a3', 'left', true);
  dialog.lines.forEach((line, i) => text(ctx, line, W / 2 - 322, H - 100 + i * 22, 15.5, '#f4ead8'));
  text(ctx, 'E / Click — continue', W / 2 + 406, H - 60, 12.5, '#ffd166', 'right', true);
}

export function drawTitle(ctx, W, H, state, t) {
  // Translucent chart panel over the living harbor behind it.
  ctx.fillStyle = 'rgba(4,20,32,0.45)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 470, 34, 940, H - 68, 0.9);
  text(ctx, '✦ TIDEBOUND ATLAS ✦', W / 2, 104, 46, '#ffe9a3', 'center', true);
  text(ctx, 'Chart the Lantern Isles — an open-world sailing adventure', W / 2, 136, 19, '#bfe0ea', 'center');
  text(ctx, 'A storm unlit the five lanterns. Walk the isles, sail the dashed route,', W / 2, 172, 16, '#f4ead8', 'center');
  text(ctx, 'relight every lighthouse, and face the Reef Warden in the Ember Ruin.', W / 2, 196, 16, '#f4ead8', 'center');
  const cols = [
    ['EXPLORE', '5 isles: harbor town, pine forest,', 'coral desert, snow isle, volcano ruin'],
    ['SAIL', 'Board your sailboat with F and', 'cross the open sea between isles'],
    ['QUEST', '7 steps: compass, 4 lanterns,', 'the Warden, then the Grand Lantern'],
  ];
  cols.forEach(([head, a, b], i) => {
    const cx = W / 2 - 300 + i * 300;
    text(ctx, head, cx, 244, 16, '#ffd166', 'center', true);
    text(ctx, a, cx, 268, 13.5, '#d8e8ec', 'center');
    text(ctx, b, cx, 288, 13.5, '#d8e8ec', 'center');
  });
  const pulse = 0.75 + Math.sin(t * 3.2) * 0.25;
  ctx.globalAlpha = pulse;
  text(ctx, state.hasSave ? '▶  Press ENTER to continue your chart   ·   N for a new chart' : '▶  Press ENTER or click to begin charting', W / 2, 340, 21, '#ffffff', 'center', true);
  ctx.globalAlpha = 1;
  text(ctx, 'WASD / arrows move · Shift sprint · E talk & light lanterns · F board sailboat · Mouse click swing sword · M full chart', W / 2, 378, 14, '#bfe0ea', 'center');
  text(ctx, 'Progress saves automatically in your browser.', W / 2, 404, 13, '#8fb6c4', 'center');
}

export function drawVictory(ctx, W, H, state, t) {
  ctx.fillStyle = 'rgba(4,20,32,0.55)'; ctx.fillRect(0, 0, W, H);
  // Firework bursts over the panel.
  for (let i = 0; i < 6; i++) {
    const cx = 140 + i * 200, cy = 70 + (i % 3) * 46, ph = (t * 0.5 + i / 6) % 1;
    ctx.strokeStyle = ['#ffd166', '#e86a8a', '#7fd08a', '#b8a9e8'][i % 4]; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let j = 0; j < 10; j++) {
      const a = j / 10 * 6.2832, r0 = ph * 56, r1 = r0 + 14;
      ctx.globalAlpha = 1 - ph;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  panel(ctx, W / 2 - 430, 96, 860, 300, 0.93);
  text(ctx, '★ THE CHART IS COMPLETE ★', W / 2, 162, 38, '#ffe9a3', 'center', true);
  text(ctx, 'All five lanterns burn again over the Lantern Isles.', W / 2, 198, 18, '#f4ead8', 'center');
  text(ctx, 'Ships will find their way home by your light, chartmaker.', W / 2, 224, 16, '#bfe0ea', 'center');
  const p = state.player;
  text(ctx, `🪙 Coins gathered: ${p.coins}      ★ Chart-stars: ${p.stars}/15      🗼 Lanterns lit: 5/5`, W / 2, 274, 18, '#ffd166', 'center', true);
  text(ctx, `Voyage time: ${state.elapsedLabel}      Creatures bested: ${state.kills}`, W / 2, 304, 16, '#d8e8ec', 'center');
  text(ctx, 'Press ENTER to keep exploring the isles · N to chart anew', W / 2, 352, 17, '#ffffff', 'center', true);
}
export { LANDMARKS };
