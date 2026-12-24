// Procedural WebAudio: a slow sea-shanty ambient loop plus small synth SFX.
// Nothing starts until the first key or click, as browsers require.
let ctx = null, master = null, musicTimer = 0, step = 0;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startWaves();
  } catch (e) { ctx = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, freq, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay, len = Math.max(1, (ctx.sampleRate * dur) | 0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}
function startWaves() { // filtered noise that breathes like surf
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 0.09; lg.gain.value = 0.03; lfo.connect(lg); lg.connect(g.gain);
  src.connect(f); f.connect(g); g.connect(master); src.start(); lfo.start();
}
// Pentatonic lantern melody over a soft drone; call every frame with dt.
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
const MELODY = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];
export function updateMusic(dt, night) {
  if (!ctx) return;
  musicTimer -= dt;
  if (musicTimer > 0) return;
  musicTimer = night ? 0.62 : 0.48;
  const n = MELODY[step % MELODY.length];
  tone(SCALE[n], 0.9, 'triangle', night ? 0.07 : 0.09);
  if (step % 8 === 0) tone(131, 3.4, 'sine', 0.06);
  if (step % 8 === 4) tone(196, 3.0, 'sine', 0.045);
  step++;
}
export function setMuted(muted) { if (master) master.gain.value = muted ? 0 : 0.5; }
export const sfx = {
  swing() { noise(0.14, 0.12, 1800); },
  hit() { tone(160, 0.16, 'square', 0.12, 70); noise(0.1, 0.1, 900); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.1, 110); },
  coin() { tone(987, 0.12, 'sine', 0.14); tone(1318, 0.22, 'sine', 0.12, null, 0.07); },
  star() { [659, 880, 1174].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, null, i * 0.08)); },
  talk() { tone(520, 0.09, 'triangle', 0.08, 640); },
  quest() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.45, 'triangle', 0.13, null, i * 0.11)); },
  lantern() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.8, 'sine', 0.13, null, i * 0.13)); noise(0.5, 0.05, 2400, 0.1); },
  splash() { noise(0.35, 0.14, 700); },
  sail() { noise(0.6, 0.08, 500); tone(330, 0.4, 'triangle', 0.06, 392); },
  boss() { tone(98, 1.1, 'sawtooth', 0.14, 65); tone(147, 1.1, 'square', 0.07, 98, 0.05); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 1.0, 'triangle', 0.14, null, i * 0.16)); },
  step() { noise(0.05, 0.025, 600); },
};
