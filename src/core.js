const $ = (id) => document.getElementById(id),
  canvas = $('space');
let c = canvas.getContext('2d', { alpha: false });
const { sin, cos, PI, abs, min, max, hypot, atan2, sqrt, floor, random, exp, pow } = Math,
  TAU = PI * 2;
const lerp = (a, b, t) => a + (b - a) * t,
  clamp = (a, l = 0, h = 1) => max(l, min(h, a)),
  rand = (l, h) => lerp(l, h, random());
const ink = '#060722',
  ice = '#56faff',
  hot = '#ff2488',
  purple = '#aa60ff',
  gold = '#ffcf49';
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
let w,
  h,
  U,
  dpr,
  sky,
  sceneTime = 0,
  mode = 'title',
  preset = 3,
  stopped = false;
const listening = () => mode === 'viz' || mode === 'ride';
function seed(s) {
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function surface(width, height) {
  const el = document.createElement('canvas');
  el.width = width;
  el.height = height;
  return el;
}
function path(points, fill, stroke, width = 1, close = false) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  if (close) c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function poly(p, fill, stroke, width = 1) {
  path(p, fill, stroke, width, true);
}
function circle(x, y, r, fill, stroke, width = 1) {
  c.beginPath();
  c.arc(x, y, max(0, r), 0, TAU);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function gradient(ctx, x, y, x2, y2, stops) {
  const g = ctx.createLinearGradient(x, y, x2, y2);
  for (let i = 0; i < stops.length; i++) g.addColorStop(i / (stops.length - 1), stops[i]);
  return g;
}
const halos = {};
function glow(x, y, r, col, alpha = 1, ry = r) {
  if (!halos[col]) {
    const el = surface(128, 128),
      ctx = el.getContext('2d'),
      g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let [p, k] of [
      [0, 'ff'],
      [0.09, 'bf'],
      [0.25, '69'],
      [0.48, '2b'],
      [0.7, '10'],
      [1, '00'],
    ])
      g.addColorStop(p, col + k);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    halos[col] = el;
  }
  const a = c.globalAlpha;
  c.globalAlpha = a * clamp(alpha);
  c.drawImage(halos[col], x - r, y - ry, r * 2, ry * 2);
  c.globalAlpha = a;
}
function icon(id, name, t) {
  const b = $(id);
  b.querySelector('use').setAttribute('href', '#i-' + name);
  if (t) {
    b.title = t;
    b.setAttribute('aria-label', t);
  }
}
function get(key, fallback) {
  try {
    return localStorage.getItem('pulse.drive.' + key) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, val) {
  try {
    localStorage.setItem('pulse.drive.' + key, val);
  } catch {}
}
let noteTimer;
function note(s) {
  $('toast').textContent = s;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => ($('toast').textContent = ''), 3300);
}
const num = (n) => String(n).padStart(6, '0');
