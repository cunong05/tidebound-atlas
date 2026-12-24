// Keyboard + mouse state, edge-triggered presses for interactions.
export const keys = {};
export const pressed = {};
export const mouse = { x: 640, y: 240, down: false, clicked: false };

export function initInput(canvas, onFirst) {
  let first = true;
  const wake = () => { if (first) { first = false; onFirst && onFirst(); } };
  addEventListener('keydown', e => {
    wake();
    const k = e.key.toLowerCase();
    if (!keys[k]) pressed[k] = true;
    keys[k] = true;
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * canvas.width / r.width;
    mouse.y = (e.clientY - r.top) * canvas.height / r.height;
  });
  canvas.addEventListener('mousedown', e => { wake(); mouse.down = true; mouse.clicked = true; });
  addEventListener('mouseup', () => { mouse.down = false; });
}
export function moveVector() {
  let x = 0, y = 0;
  if (keys['a'] || keys['arrowleft']) x -= 1;
  if (keys['d'] || keys['arrowright']) x += 1;
  if (keys['w'] || keys['arrowup']) y -= 1;
  if (keys['s'] || keys['arrowdown']) y += 1;
  const m = Math.hypot(x, y) || 1;
  return { x: x / m, y: y / m, moving: x !== 0 || y !== 0 };
}
export function consumePresses() { for (const k in pressed) delete pressed[k]; mouse.clicked = false; }
export function isDown(...names) { return names.some(n => keys[n]); }
