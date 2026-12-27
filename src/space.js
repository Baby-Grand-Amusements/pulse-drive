// A seeded nebula is baked just once per viewport size.
function makeSky() {
  const R = seed(19003),
    n = 256,
    values = Float32Array.from({ length: n * n }, () => R());
  const noise = (x, y) => {
    const i = floor(x),
      j = floor(y),
      k = (j & 255) * n,
      a = i & 255,
      b = (i + 1) & 255,
      l = ((j + 1) & 255) * n;
    let p = x - i,
      q = y - j;
    p = p * p * (3 - 2 * p);
    q = q * q * (3 - 2 * q);
    return lerp(lerp(values[k + a], values[k + b], p), lerp(values[l + a], values[l + b], p), q);
  };
  const nx = min(1000, floor(w)),
    ny = min(840, floor(h)),
    neb = surface(nx, ny),
    cx = neb.getContext('2d'),
    pixels = cx.createImageData(nx, ny);
  for (let j = 0, m = 0; j < ny; j++)
    for (let i = 0; i < nx; i++, m += 4) {
      const x = i / nx,
        y = j / ny,
        A = 6 * x,
        B = 4 * y;
      let a = 0;
      for (let f = 1, g = 0.5; f < 100; f *= 2, g *= 0.59)
        a += g * (noise(A * f + 25, B * f + 137) - 0.45);
      let l = clamp(1 - abs(y - 0.49 + 0.32 * (x - 0.5) + a * 0.3) * 2.6),
        d = clamp(1 - abs(x - 0.5) * 1.9);
      let v = max(0, a + 0.11) ** 1.8 * l * 1.74,
        p = clamp(d * 1.35 + l * 0.5 - 1) * l,
        edge = clamp(1 - y * 0.43);
      pixels.data[m] = 4 + v * (22 + 80 * x) + p * 25 + 9 * l * x;
      pixels.data[m + 1] = 4 + edge * (3 + v * (43 - 30 * x) + l * 3);
      pixels.data[m + 2] = 15 + edge * (10 + v * 147 + p * 45 + l * 28);
      pixels.data[m + 3] = 255;
    }
  cx.putImageData(pixels, 0, 0);
  sky = surface(canvas.width, canvas.height);
  let s = sky.getContext('2d');
  s.drawImage(neb, 0, 0, sky.width, sky.height);
  s.scale(dpr, dpr);
  const total = min((w * h) / 490, 5000);
  for (let i = 0; i < total; i++) {
    let x = w * R(),
      y = h * R(),
      r = (R() ** 6 * 1.25 + 0.22) * U;
    s.fillStyle = ['#ab97ff', '#7eaeff', '#cda2ff', '#ffc2fb', '#fff', '#7eefff'][floor(R() * 6)];
    s.globalAlpha = (0.2 + R() * 0.76) * clamp(1.24 - (y / h) * 0.8);
    s.beginPath();
    s.arc(x, y, max(0.36, r), 0, TAU);
    s.fill();
  }
}
function stars(t) {
  const R = seed(3173);
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const x = R() * w,
      y = R() * h * 0.87,
      r = (1.4 + R() ** 2 * 5.6) * U,
      col = [ice, '#678cff', '#ff4caf', '#bc84ff'][floor(R() * 4)];
    c.globalAlpha = 0.52 + 0.4 * sin(t * 2 + i);
    star(x, y, r, col);
  }
  c.restore();
}
function streak(x, y, angle, len, width, col) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  glow(0, 0, width * 7, col, 0.65);
  poly(
    [4, 0, 0, -width / 2, -len, 0, 0, width / 2],
    gradient(c, 0, 0, -len, 0, ['#f5ffff', col, col + '00'])
  );
  c.restore();
}
function grid(t, y) {
  const deep = h - y;
  c.save();
  c.fillStyle = gradient(c, 0, y, 0, h, ['#200f48', '#0a0b2a', '#07081e', '#05051a']);
  c.fillRect(0, y, w, deep);
  c.globalCompositeOperation = 'lighter';
  const color = gradient(c, 0, 0, w, 0, ['#067cff', '#3553ff', '#8641ff', '#d226ed', '#ff126f']);
  c.strokeStyle = color;
  c.lineWidth = max(1, U * 1.15);
  c.globalAlpha = 0.54;
  c.beginPath();
  for (let i = -35; i < 36; i++) {
    c.moveTo(w / 2 + i * w * 0.016, y);
    c.lineTo(w / 2 + i * w * 0.14, h);
  }
  c.stroke();
  c.beginPath();
  for (let j = 0; j < 16; j++) {
    let p = (j + ((t * 0.86) % 1)) / 16,
      d = p ** 2.6;
    c.moveTo(0, y + deep * d);
    c.lineTo(w, y + deep * d);
  }
  c.stroke();
  c.globalAlpha = 1;
  glow(w * 0.1, y, 0.55 * w, '#008dff', 0.61, deep * 0.5);
  glow(w * 0.94, y, 0.55 * w, '#ff007b', 0.56, deep * 0.5);
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = gradient(c, 0, y, 0, h, ['#05051700', '#05051755', '#050517e6']);
  c.fillRect(0, y, w, deep);
  c.restore();
}
function spectrumLine(t, y, menu, opacity = 1) {
  const combat = opacity < 1,
    count = 2 * floor(clamp(w / (combat ? 17 : 10), 68, 200)),
    dx = w / count,
    amp = menu ? min(h * 0.195, w * 0.144) : min(h * 0.29, w * 0.26);
  const grad = gradient(c, 0, 0, w, 0, [
    '#00ecff',
    '#0acbff',
    '#5156ff',
    '#aa36fa',
    '#ff1eb4',
    '#ff1979',
    '#ff4e97',
  ]);
  const data = [];
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i <= count; i++) {
    const x = i * dx,
      p = i / count,
      edge = abs(p - 0.5) * 2,
      j = floor((1 - edge) * 83);
    const env = menu ? 0.08 + 0.92 * clamp((edge - 0.24) * 2.9) : 0.86;
    let v = spectrum[j] * 0.92 + spectrum[(i * 13) % 95] * 0.29;
    let a =
      amp *
      env *
      (0.11 + 0.9 * v) *
      (0.6 + 0.3 * sin(p * 32 + t * 1.6) + 0.12 * cos(p * 74 - t * 4) + 0.14 * cos(i * 73));
    data.push(max(2, a));
  }
  for (let side of [1, -1]) {
    c.save();
    c.translate(0, y);
    c.scale(1, -side * (side === 1 ? 1 : 0.47));
    c.globalAlpha = opacity * (side === 1 ? 0.5 : 0.23);
    c.lineWidth = dx * 0.66;
    c.strokeStyle = grad;
    c.beginPath();
    for (let i = 0; i <= count; i++) {
      c.moveTo(i * dx, 0);
      c.lineTo(i * dx, data[i]);
    }
    c.stroke();
    c.lineWidth = dx * 0.68;
    c.globalAlpha = opacity * (side === 1 ? 0.86 : 0.24);
    c.beginPath();
    for (let i = 0; i <= count; i++) {
      c.moveTo(i * dx, data[i]);
      c.lineTo(i * dx, data[i] + 1.9 * U);
    }
    c.stroke();
    c.restore();
  }
  c.globalAlpha = opacity;
  for (let i = 0; i < 32; i += combat ? 2 : 1)
    glow(
      (w * i) / 31,
      y,
      w * 0.102,
      i < 11 ? '#0081ff' : i < 20 ? '#7414ff' : '#f40083',
      0.72,
      amp * (0.27 + data[floor((i * count) / 31)] / amp)
    );
  const env = (x) => (menu ? 0.07 + 0.93 * clamp((abs(x - 0.5) - 0.115) * 6) : 1);
  for (let k = combat ? 1 : 0; k < 6; k += combat ? 2 : 1) {
    c.beginPath();
    for (let i = 0; i <= 420; i += combat ? 2 : 1) {
      const p = i / 420,
        x = p * w,
        f = sin(p * 33 - t * 3 + k * 0.28) * 0.4 + cos(p * 48 + t * 2 + k * 0.36) * 0.22;
      const n = (samples[floor(p * 1023)] - 128) / 128;
      const a = amp * env(p) * (0.29 + mid * 0.48);
      c.lineTo(x, y + a * (f + 0.55 * n) * (0.45 + k * 0.17));
    }
    c.strokeStyle = k === 3 ? '#ffeaff' : grad;
    c.lineWidth = (k === 3 ? 1.6 : 0.95) * U;
    c.globalAlpha = opacity * (k === 3 ? 0.87 : 0.7);
    c.stroke();
  }
  c.globalAlpha = 0.73 * opacity;
  path([0, y, w, y], null, grad, 1.5 * U);
  c.restore();
}
let wideTitle = false;
function titleScene(t) {
  const mobile = w / h <= 1,
    split = touchUI && wideTitle,
    y = h * (mobile ? 0.69 : 0.705);
  grid(t, y);
  spectrumLine(t, y, true);
  c.save();
  c.globalCompositeOperation = 'lighter';
  const R = seed(553);
  for (let i = 0; i < 46; i++) {
    let p = (t * 0.095 + R()) % 1,
      ang = R() * TAU,
      xx = 0.5 + cos(ang) * 0.69 * p,
      yy = 0.43 + sin(ang) * 0.72 * p;
    if (yy > 0.728 || (yy > 0.59 && abs(xx - 0.5) < 0.22)) continue;
    const color = [ice, '#7055ff', '#ff278e', '#1075ff'][floor(R() * 4)];
    c.globalAlpha = clamp(p * 1.7 - 0.41) * 0.85;
    streak(
      w * xx,
      h * yy,
      atan2(h * sin(ang), w * cos(ang)),
      (8 + R() ** 2 * 125) * p * U,
      (0.5 + R() * 2.4) * U,
      color
    );
  }
  c.restore();
  const center = w * (split ? 0.27 : 0.5);
  glow(center, h * 0.395, w * 0.37, '#630cff', 0.47, h * 0.45);
  glow(center, h * 0.47, w * 0.32, '#fa058c', 0.3, h * 0.25);
  const k = min(w / 1440, h / 820),
    s = mobile ? min(w / 615, h / 820) : k;
  const fade = gradient(c, 0, y - h * 0.18, 0, y + h * 0.17, ['#08061a00', '#08061a75', '#08061a00']);
  c.fillStyle = fade;
  c.fillRect(0, y - h * 0.18, w, h * 0.35);
  if (split) {
    rock(0.48 * w, 0.19 * h + cos(t) * 6 * s, 39 * s, 1 - t * 0.12, 3, '#a26cff');
    rock(0.95 * w, 0.43 * h + sin(t) * 8 * s, 36 * s, t * 0.08, 4, '#ba70ff');
    foe(0.49 * w, 0.52 * h + sin(t) * 10 * s, 25 * s, 2.6, 1, t);
    foe(0.515 * w, 0.41 * h + cos(t) * 8 * s, 16 * s, 2.6, 1, t);
    ship(0.34 * w, 0.73 * h + sin(t) * 6 * s, -0.43, 69 * s, t, 1 + thump * 0.04, true);
  } else if (!mobile) {
    rock(0.162 * w, 0.237 * h + sin(t * 0.47) * 9 * s, 42 * s, t * 0.044 + 0.3, 5, '#9f58ff');
    rock(0.92 * w, 0.16 * h + cos(t * 0.83) * 6 * s, 17 * s, 1 - t * 0.12, 3, '#744aff');
    foe(0.092 * w, 0.402 * h + sin(t * 1.1) * 8 * s, 18 * s, 0.38, 1, t);
    foe(0.807 * w, 0.19 * h + sin(t * 0.7) * 9 * s, 22 * s, 2.62, 1, t);
    foe(0.885 * w, 0.326 * h + sin(t * 1.3) * 13 * s, 32 * s, 2.79, 1, t);
    rock(0.827 * w, 0.523 * h + sin(t * 0.63) * 10 * s, 70 * s, -0.25 + t * 0.048, 2, '#bb5bff');
    rock(0.902 * w, 0.575 * h + cos(t * 0.65) * 8 * s, 17 * s, 0.1 - t * 0.12, 6, '#a74aff');
    ship(
      0.175 * w,
      0.535 * h + sin(t * 0.9) * 8 * s,
      -0.58 + 0.044 * cos(t * 0.6),
      77 * s,
      t,
      1 + thump * 0.04,
      true
    );
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) {
      const p = (t * 0.25 + 0.48 * i) % 1;
      streak(w * (0.946 - p * 0.18), h * (0.247 + p * 0.11), 2.74, 82 * s, 3 * s, hot);
    }
    c.restore();
  } else {
    rock(0.125 * w, 0.142 * h + sin(t) * 4, 31 * s, t * 0.05, 3);
    foe(0.83 * w, 0.147 * h + cos(t * 0.9) * 6, 24 * s, 2.6, 1, t);
    rock(0.862 * w, 0.538 * h + sin(t * 0.63) * 6, 43 * s, t * 0.075, 2);
    ship(0.132 * w, 0.543 * h + sin(t) * 4, -0.55, 51 * s, t, 1, true);
  }
}
