// Spectrum-driven landscapes, volumetric streaks and ribbons. Background drawing
// has its own deterministic random streams so selecting a look cannot change a run.
function horizon(t) {
  const size = min(w, h),
    line = h * 0.53,
    R = size * (0.213 + 0.013 * bass + 0.005 * thump),
    H = line - R * 0.54;
  const horizonColor = gradient(c, 0, h * 0.04, 0, line, [
    '#14084700',
    '#43077062',
    '#bc196cba',
    '#ff623f',
  ]);
  c.fillStyle = horizonColor;
  c.fillRect(0, 0, w, line);
  glow(w * 0.5, H, R * 2.6, '#ff3c33', 0.88);
  glow(w * 0.5, H, R * 1.63, '#ff9248', 0.9);
  c.save();
  circle(w * 0.5, H, R);
  c.clip();
  c.fillStyle = gradient(c, 0, H - R, 0, H + R, ['#fff6a9', '#ffb130', '#ff6355', '#fd2191', '#900463']);
  c.fillRect(w * 0.5 - R, H - R, 2 * R, R * 0.69);
  for (let i = 0; i < 15; i++) {
    const d = (i + ((t * 0.68) % 1)) / 15;
    c.fillRect(w * 0.5 - R, H + R * (-0.31 + d * 1.31), 2 * R, R * (0.083 - 0.055 * d));
  }
  c.restore();
  c.fillStyle = gradient(c, 0, line, 0, h, ['#821254', '#1a1043', '#0b0824', '#080514']);
  c.fillRect(0, line, w, h - line);
  const road = gradient(c, 0, line, 0, h, ['#ffa94d', '#ff32aa', '#7d21fa', '#26a5ff']);
  glow(w * 0.5, line, w * 0.41, '#ff5830', 0.73, size * 0.12);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = road;
  c.lineWidth = max(0.8, U * 1.38);
  c.beginPath();
  for (let i = -12; i <= 12; i++) {
    const x = w * 0.5 + i * w * 0.055;
    c.moveTo(w * 0.5 + (x - w * 0.5) * 0.055, line);
    c.lineTo(x, h);
  }
  for (let i = 0; i < 23; i++) {
    const z = ((i + t * 2.8) % 23) / 23,
      y = line + (h - line) * z ** 3.15;
    c.moveTo(0, y);
    c.lineTo(w, y);
  }
  c.globalAlpha = 0.78;
  c.stroke();
  const Rnd = seed(33657);
  for (let i = 0; i < 115; i++) {
    const a = (Rnd() + t * 0.24) % 1,
      d = a * a;
    const x = w * 0.5 + (Rnd() - 0.5) * R * (0.86 + d * 1.2),
      y = line + d * (h - line);
    c.globalAlpha = (1 - a) * Rnd() * 0.9;
    c.fillStyle = road;
    c.fillRect(x - R * 0.04, y, R * (0.06 + Rnd() * 0.38), U * (0.5 + 2 * d));
  }
  c.restore();
  // A moving wire mesh rises on each shoulder of the road.
  for (let s of [-1, 1]) {
    let prev = [];
    for (let l = 0; l < 29; l++) {
      const z = (l + ((t * 3.6) % 1)) / 26,
        d = z * z,
        top = line + (h - line) * d * 1.45;
      const a = [],
        energy = spectrum[floor(50 * z)];
      for (let j = 0; j < 51; j++) {
        const k = j / 50;
        const X = w * 0.5 + s * w * (0.042 + d * 0.255 + k * (0.53 + d * 0.3));
        const phase = 12 * k + 7 * z - t * 0.969 + s;
        const rough =
          0.51 + 0.28 * sin(phase) + 0.16 * cos(phase * 2.2 + s) + 0.072 * sin(phase * 4.7 + z);
        const peak = (0.16 + 0.95 * d) * (0.25 + 0.95 * rough + 0.21 * energy + 0.13 * spectrum[j]);
        const Y =
          top - size * peak * clamp((1.08 - d) * 2.35) * 0.84 * (1 - exp(-k * 8)) * (0.92 + mid * 0.22);
        a.push(X, Y);
      }
      const rgb = s < 0 ? [24, 192, 255] : [235, 31, 255];
      const col = 'rgba(' + rgb + ',' + (0.26 + 0.68 * z) + ')';
      if (!prev.length) poly([...a, ...[a[a.length - 2], line, a[0], line]], '#3a1048', '#fb6bb6', U);
      else {
        const back = [];
        for (let j = prev.length - 2; j >= 0; j -= 2) back.push(prev[j], prev[j + 1]);
        poly([...a, ...back], 'hsl(' + (267 + 18 * s) + ' 75% ' + (19 - 12 * z) + '%)');
        c.beginPath();
        for (let j = 0; j < a.length; j += 4) {
          c.moveTo(prev[j], prev[j + 1]);
          c.lineTo(a[j], a[j + 1]);
        }
        c.strokeStyle = col;
        c.lineWidth = 0.7 * U;
        c.stroke();
      }
      path(a, null, col, (0.68 + 1.05 * z) * U);
      prev = a;
    }
    path(
      [w * 0.5 + s * 0.042 * w, line, w * 0.5 + s * 0.218 * w, h],
      null,
      s < 0 ? ice : '#ff6af0',
      2 * U
    );
  }
  c.save();
  c.globalCompositeOperation = 'lighter';
  glow(w * 0.5, line, w * 0.34, '#ff6864', 0.89, h * 0.055);
  glow(w * 0.5, line, w * 0.43, '#ffd87d', 0.73, h * 0.012);
  c.restore();
}
function starDrive(t, heat, px, py) {
  const size = min(w, h),
    time = t * 0.62;
  const x0 = w * (0.5 + 0.105 * sin(time * 0.9) - 0.075 * (px - 0.5)),
    y0 = h * (0.5 + 0.12 * cos(time * 1.2) - 0.08 * (py - 0.5));
  c.save();
  c.globalCompositeOperation = 'lighter';
  glow(x0, y0, size * 0.72, '#073fff', 0.8);
  glow(x0, y0, size * 0.43, '#b90cff', 0.53 + mid * 0.53);
  const segments = 24,
    structure = [];
  for (let n = 0; n < 31; n++) {
    const p = (n + ((t * 4.25) % 1)) / 31;
    const r = size * (0.036 + 1.33 * p ** 3.6);
    const x = x0 + sin(p * 5.3 + time) * r * 0.24,
      y = y0 + cos(p * 4.5 - time) * r * 0.21;
    const a = 0.42 * sin(p * 4.3 + time) + time * 0.32;
    const layer = [];
    for (let i = 0; i < segments; i++) {
      const b = (i * TAU) / segments + a,
        rr = r * (1 + 0.056 * sin(b * 6 + t) + 0.036 * spectrum[i * 3]);
      layer.push(x + cos(b) * rr, y + sin(b) * rr);
    }
    structure.push(layer);
    c.globalAlpha = 0.16 + 0.39 * p;
    const color = (n - floor(t * 4.25)) % 4 === 0 ? '#ff45ed' : '#1275ed';
    poly(layer, null, color, U * (0.4 + 1.56 * p));
    for (let i = 0; i < segments; i += 4) {
      const j = i * 2;
      c.globalAlpha = 0.35 + p * 0.53;
      path(layer.slice(j, j + 6), null, i % 8 ? '#48f5ff' : '#ff6cd2', U * (0.65 + p * p * 4.6));
    }
  }
  for (let j = 0; j < segments * 2; j += 2) {
    c.globalAlpha = j % 8 === 0 ? 0.73 : 0.19;
    path(
      structure.flatMap((r) => [r[j], r[j + 1]]),
      null,
      j % 8 === 0 ? '#02e6ff' : '#088cff',
      U
    );
  }
  const R = seed(513);
  for (let i = 0; i < 520; i++) {
    const a = TAU * R(),
      p = (R() + time * (0.4 + R() * 0.85)) % 1,
      r = size * (0.035 + p ** 3 * 1.29);
    const x = cos(a),
      y = sin(a),
      len = p * p * (0.045 + R() ** 3 * (0.15 + 0.2 * heat) + high * 0.21 + thump * 0.055) * size;
    c.globalAlpha = (0.26 + 0.74 * R()) * sqrt(p);
    path(
      [x0 + x * r, y0 + y * r, x0 + x * (r + len), y0 + y * (r + len)],
      null,
      ['#43cfff', '#efffff', '#be8aff', '#ff6bcb'][i % 4],
      U * (0.45 + p * R() * 2.8)
    );
  }
  c.globalAlpha = 1;
  glow(x0, y0, size * (0.15 + 0.07 * bass), '#73e6ff');
  glow(x0, y0, size * 0.34, '#74ffff', 0.76, size * 0.012);
  circle(x0, y0, size * 0.016, '#faffff');
  c.restore();
}
function aurora(t) {
  const R = seed(462),
    span = min(w, h);
  c.save();
  c.globalCompositeOperation = 'lighter';
  const colors = ['#9136ff', '#06d6ff', '#28ffba', '#9677ff', '#ff43c7'];
  for (let j = 0; j < 5; j++) {
    const phase = t * (0.62 + j * 0.082) + j * 1.45;
    const baseline = h * (0.27 + 0.114 * j);
    const curve = (x, k) => {
      const a = 5.4 * x + phase;
      return (
        baseline +
        span *
          (0.126 * sin(a + k * 0.75) +
            0.082 * cos(x * 10 - phase * 1.1 + k * 1.8) +
            0.053 * sin(x * 17 + phase * 1.35 + 0.81 * k) +
            0.088 * k)
      );
    };
    const col = colors[j];
    for (let i = 0; i < 33; i++) {
      const k = i / 32 - 0.5;
      c.beginPath();
      for (let l = 0; l <= 142; l++) {
        const x = l / 142;
        const y = curve(x, k) + span * 0.027 * k * waveAt(l * 7);
        c.lineTo(x * w, y);
      }
      c.lineWidth = U * (i % 5 === 0 ? 1.32 : 0.78);
      c.strokeStyle = col;
      c.globalAlpha = 0.072 + 0.34 * (1 - abs(k) * 2) ** 3 + 0.15 * high;
      c.stroke();
    }
    for (let i = 0; i < 620; i++) {
      const x = i / 620,
        k = R() - 0.5;
      const y = curve(x, k),
        v = spectrum[floor(x * 93)],
        len = span * (0.015 + v * 0.27) * R();
      c.globalAlpha = 0.03 + 0.09 * R();
      c.strokeStyle = col;
      c.lineWidth = U * (0.5 + R() * 1.4);
      c.beginPath();
      c.moveTo(x * w, y);
      c.lineTo(x * w + sin(phase + 4 * x) * len * 0.37, y - len);
      c.stroke();
      c.globalAlpha = 0.24 + 0.72 * R();
      c.fillStyle = col;
      c.fillRect(x * w, y + (R() - 0.5) * span * 0.022, U * 1.45, U * 1.4);
      if (i % 38 === 0) glow(x * w, y, span * 0.127, col, 0.26 + v * 0.18, span * 0.06);
    }
    for (let i = 0; i < 150; i++) {
      const x = (R() + t * (0.04 + R() * 0.12)) % 1,
        dy = R() - 0.5,
        y = curve(x, dy) + span * (dy * dy * 1.05) * sin(i * 73 + t);
      c.globalAlpha = 0.39 + 0.39 * cos(i * 33 + t * 3);
      c.fillStyle = i % 3 === 0 ? '#ccfffa' : col;
      const size = U * (R() * 2.1 + high * 2);
      c.fillRect(x * w, y, size, size);
    }
  }
  c.restore();
}
function waveAt(i) {
  return (samples[i % 1024] - 128) / 128;
}
// Canvas-only counterparts for browsers without a working graphics context.
function vectorField(index, t) {
  const size = min(w, h),
    R = seed(782);
  c.save();
  c.translate(w / 2, h / 2);
  c.globalCompositeOperation = 'lighter';
  if (index === 5) {
    c.rotate(0.21 + 0.09 * sin(t * 0.4));
    const radius = size * (0.175 + 0.015 * bass);
    glow(0, 0, radius * 2.7, '#ff5726', 0.88);
    glow(0, 0, radius * 5, '#ff4924', 0.74, radius * 0.8);
    for (let k = 0; k < 185; k++) {
      c.globalAlpha = 0.14 + R() * 0.55;
      c.beginPath();
      c.ellipse(0, 0, radius * (1 + R() ** 2 * 3.4), radius * (0.94 + R() * 0.39), 0, PI, TAU);
      c.strokeStyle = k % 4 ? '#ff5b18' : '#fff4af';
      c.lineWidth = 0.6 * U;
      c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    circle(0, 0, radius, '#00000b', '#ffca7d', 2 * U);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 375; i++) {
      const d = 0.97 + R() ** 1.6 * 3.6,
        a = R() * 6.28 + t / d;
      c.globalAlpha = (0.17 + 0.47 * R()) / (d * 0.74);
      c.beginPath();
      c.ellipse(0, 0, d * radius, 0.16 * d * radius, 0, a, a + R() * PI * 1.64);
      c.lineWidth = U * (0.5 + R() * 1.16);
      c.strokeStyle = i % 3 === 0 ? '#ff6227' : '#ffbe67';
      c.stroke();
    }
  } else if (index === 6) {
    for (let i = 0; i < 3; i++) {
      for (let z = 0; z < 40; z++) {
        c.rotate(0.003);
        c.beginPath();
        for (let j = 0; j <= 155; j++) {
          const p = (j / 155 - 0.5) * 2,
            v = t * (0.68 + 0.17 * i) + i * 1.5 - z * 0.014;
          c.lineTo(
            p * w * 0.7,
            size *
              (0.14 * sin(8 * p + v) +
                0.1 * cos(4 * p - 1.4 * v) +
                0.065 * sin(15 * p + v) +
                0.05 * waveAt(j * 6))
          );
        }
        c.lineWidth = U * 1.25;
        c.globalAlpha = 0.38 * (1 - z / 40) ** 2;
        c.strokeStyle = 'hsl(' + ((i * 120 + t * 35 + z) % 360) + ' 95% 60%)';
        c.stroke();
      }
      c.rotate(TAU / 3);
    }
  } else {
    c.rotate(0.14 * t);
    for (let i = 0; i < 10; i++) {
      c.rotate(TAU / 10);
      for (let k = 0; k < 27; k++) {
        c.globalAlpha = 0.52;
        c.strokeStyle = 'hsl(' + ((t * 39 + k * 9) % 360) + ' 95% 61%)';
        c.beginPath();
        c.ellipse(
          size * (k / 50 + 0.05),
          0,
          size * 0.15,
          size * (0.05 + 0.038 * sin(t + k * 0.36)),
          0.51 * sin(t + k * 0.32),
          0,
          TAU
        );
        c.stroke();
      }
    }
  }
  c.restore();
}
