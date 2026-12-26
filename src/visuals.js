const presets = [
  'Afterglow',
  'Vortex',
  'Prism',
  'Fireworks',
  'Quasar',
  'Eclipse',
  'Liquid Echo',
  'Kaleidoscope',
  'Sunset Run',
  'Star Drive',
  'Aurora',
  'Prism Run',
  'Twin Helix',
  'Pulse Gates',
];
function tunnel(t, playingGame) {
  const R = min(w, h) * 0.268;
  c.save();
  c.translate(w * 0.5, h * 0.5);
  c.globalCompositeOperation = 'lighter';
  const strength = reduce ? 0.1 : 1;
  const speed = reduce ? 0.025 : 0.27;
  for (let ring = 0; ring < 17; ring++) {
    const z = (t * speed + ring / 17) % 1;
    const base = R * (0.25 + z ** 2.4 * 4.1) * (1 + 0.1 * thump * strength);
    const hue = (t * 13 + z * 148 + 186) % 360;
    c.save();
    c.rotate(0.85 * z + t * 0.11);
    c.strokeStyle = 'hsl(' + hue + ' 100% 62%)';
    c.lineWidth = U * (0.82 + 1.9 * z);
    c.globalAlpha = (0.1 + 0.64 * sin(z * PI)) * (playingGame ? 0.4 : 1);
    c.beginPath();
    for (let j = 0; j <= 144; j++) {
      let a = (j * TAU) / 144,
        idx = floor((1 - cos(a * 2)) * 47);
      const r =
        base *
        (1 +
          0.11 * sin(a * 6 + t * 1.8 + z * 4) +
          0.07 * cos(a * 3 - t * 1.21) +
          spectrum[idx] * 0.2 * strength);
      c.lineTo(cos(a) * r, sin(a) * r);
    }
    c.closePath();
    c.stroke();
    c.restore();
  }
  if (!playingGame) {
    const r = R * (0.76 + 0.14 * thump * strength);
    glow(0, 0, r * 2.2, '#5706ff', 0.91);
    circle(0, 0, r, '#030316', '#85edff', 1.5 * U);
    for (let i = 0; i < 192; i++) {
      const a = (i * TAU) / 192 + t * 0.11,
        energy = spectrum[i < 96 ? i : 191 - i],
        len = R * (0.09 + energy * 0.62);
      const hue = 192 + 118 * (1 + sin(a * 2 + t)) * 0.5;
      const x = cos(a),
        y = sin(a),
        col = 'hsl(' + hue + ' 100% 63%)';
      path([x * r, y * r, x * (r + len), y * (r + len)], null, col, 3.5 * U);
      circle(x * (r + len + 9), y * (r + len + 9), 1.5 * U, '#fad1ff');
    }
    c.globalCompositeOperation = 'source-over';
    circle(0, 0, r * 0.98, '#04051eee');
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 10; i++) {
      c.strokeStyle = i === 0 ? ice : 'hsl(' + (188 + i * 12) + ' 100% 65%)';
      c.globalAlpha = i === 0 ? 1 : 0.36;
      c.beginPath();
      for (let j = 0; j <= 256; j++) {
        const p = j / 256,
          a = p * TAU,
          len =
            r *
            (0.5 +
              0.08 * mid +
              0.08 * cos(a * 5 - t * 4 + i * 0.37) +
              (0.24 * (samples[floor(512 - 511 * cos(a))] - 128)) / 128);
        c.lineTo(len * cos(a), len * sin(a));
      }
      c.closePath();
      c.stroke();
    }
  }
  c.restore();
}
function prism(t, playingGame) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.translate(w * 0.5, h * 0.5);
  const r = min(w, h) * (0.38 + 0.09 * bass),
    arms = playingGame ? 18 : 42;
  for (let j = 0; j < arms; j++) {
    const k = j / arms,
      b = k * 1.68 + t * 0.67;
    c.beginPath();
    c.strokeStyle = 'hsl(' + ((175 + 170 * k + t * 13) % 360) + ' 100% 62%)';
    c.lineWidth = U * (1.1 + high * 0.9);
    c.globalAlpha = playingGame ? 0.145 : 0.51;
    for (let m = 0; m <= 330; m++) {
      const a = (m / 330) * TAU,
        s = spectrum[floor(47 * (1 + sin(a * 3)))],
        radius = r * (0.69 + 0.27 * k + 0.18 * s);
      let x = cos(3 * a + b) * 0.7 + cos(5 * a - b) * 0.25 + sin(8 * a + t * 0.37) * 0.11;
      let y = sin(3 * a + b) * 0.7 + sin(5 * a - b) * 0.25 + cos(8 * a + t * 0.37) * 0.11;
      c.lineTo(x * radius * (0.96 + 0.11 * thump), y * radius);
    }
    c.closePath();
    c.stroke();
  }
  if (!playingGame) {
    for (let j = 0; j < 384; j++) {
      const a = (j / 384) * TAU + t * 0.185,
        r1 = r * (0.96 + spectrum[j % 96] * 0.55),
        x = r1 * cos(a),
        y = r1 * sin(a);
      c.globalAlpha = 0.72;
      circle(
        x,
        y,
        U * (1 + spectrum[j % 96] * 2),
        'hsl(' + ((165 + j * 0.47 + t * 12) % 360) + ' 100% 72%)'
      );
    }
    glow(0, 0, r * 0.8, '#005aff', 0.41 + bass * 0.3);
  }
  c.restore();
}
function legacyScene(t, preset) {
  if (!preset) {
    grid(t, h * 0.6);
    spectrumLine(t, h * 0.6, false);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 21; j++) {
      c.lineWidth = U * 1.12;
      c.globalAlpha = 0.47 - 0.017 * j;
      c.strokeStyle = 'hsl(' + ((175 + j * 7 + t * 14) % 360) + ' 100% 66%)';
      c.beginPath();
      for (let i = 0; i <= 360; i++) {
        const x = i / 360,
          k = (samples[floor(1000 * x)] - 128) / 128;
        const y =
          0.39 +
          0.11 * sin(9 * x + t * 2 + j * 0.2) +
          0.063 * sin(18 * x - t * 1.6 + j * 0.07) +
          0.06 * k;
        c.lineTo(w * x, h * (y + 0.009 * j));
      }
      c.stroke();
    }
    c.restore();
  } else if (preset === 1) tunnel(t, false);
  else if (preset === 2) prism(t, false);
  else if (preset === 3) fireworks(t);
  else quasar(t, false);
}
function arena(t, demo = false) {
  const style = demo ? draft : appearance;
  const p = sceneIndex(style, demo);
  const pilot = demo ? demoShip : player,
    waves = demo ? [] : ripples;
  const size = clamp(56 * U, 36, 90);
  const heat = reduce ? 0 : demo ? 0.67 : game.heat || 0;
  c.save();
  c.fillStyle = '#03021968';
  c.fillRect(0, 0, w, h);
  if (style.power > 0) {
    paintScene(p, t, true, style.power, heat, pilot, waves);
    glow(pilot.x, pilot.y, min(w, h) * 0.21, '#030520', 0.84);
    c.fillStyle = gradient(c, 0, 0, 0, h, [
      '#03052095',
      '#03052000',
      '#03052000',
      '#03052000',
      '#03052080',
    ]);
    c.fillRect(0, 0, w, h);
  }
  c.globalCompositeOperation = 'lighter';
  const grad = gradient(c, 0, 0, w, h, ['#0475ff', '#7337fa', '#fa1482']);
  c.lineWidth = 1;
  c.strokeStyle = grad;
  c.globalAlpha = p === 0 ? 0.235 : 0.17;
  if (style.grid) {
    const nx = Math.ceil(w / size / 2) + 2,
      ny = Math.ceil(h / size / 2) + 2;
    const pts = [];
    // Propagating ripples bend the mesh around blasts and the player's ship.
    for (let j = -ny; j <= ny; j++) {
      const line = [];
      for (let i = -nx; i <= nx; i++) {
        const x = w / 2 + i * size,
          y = h / 2 + j * size;
        let dx = 0,
          dy = 0;
        if (!reduce) {
          const ax = x - pilot.x,
            ay = y - pilot.y,
            d = hypot(ax, ay);
          const f = (0.26 + 0.26 * thump) * exp(-d / (size * 2));
          dx += ax * f;
          dy += ay * f;
          const radius = hypot(i, j);
          const wave = (0.9 + bass * 3.5 + thump * 3) * sin(radius * 0.96 - t * 4.4);
          dx += (wave * i) / (radius + 0.1);
          dy += (wave * j) / (radius + 0.1);
          for (let z of waves) {
            const rx = x - z.x,
              ry = y - z.y,
              dist = sqrt(rx * rx + ry * ry) + 0.1;
            const q = (dist - z.r) / size,
              force = (z.str * (1 - z.age / z.life) * exp(-q * q * 1.7)) / dist;
            dx += rx * force;
            dy += ry * force;
          }
        }
        line.push(x + dx, y + dy);
      }
      pts.push(line);
    }
    c.beginPath();
    for (let arr of pts) {
      c.moveTo(arr[0], arr[1]);
      for (let n = 2; n < arr.length; n += 2) c.lineTo(arr[n], arr[n + 1]);
    }
    for (let n = 0; n < pts[0].length; n += 2) {
      c.moveTo(pts[0][n], pts[0][n + 1]);
      for (let a of pts) c.lineTo(a[n], a[n + 1]);
    }
    c.stroke();
  }
  if (!reduce && style.flares) {
    // Laser fans appear as the streak climbs.
    if (heat > 0.49) {
      c.save();
      const power = (heat - 0.49) * 1.95;
      for (const dir of [-1, 1]) {
        const x = w * (dir < 0 ? 0.085 : 0.915),
          y = h * 0.996;
        const color = dir < 0 ? '#08c4ff' : '#ff267d';
        const laser = gradient(c, x, y, x, h * 0.24, [color, color + '55', color + '00']);
        c.globalAlpha = power;
        glow(x, y, min(w, h) * 0.29, color, 0.38 + 0.3 * thump, h * 0.16);
        for (let i = 0; i < 9; i++) {
          const end = x - w * dir * (0.14 + 0.3 * sin(t * 1.94) + (i - 4) * (0.078 + high * 0.09));
          c.globalAlpha = power * (0.15 + 0.24 * spectrum[i * 9]);
          path([x, y, end, h * 0.24], null, laser, (i % 3 === 0 ? 2 : 1) * U);
        }
      }
      c.restore();
    }
    if (!demo) arenaFireworks(heat);
  }
  c.globalAlpha = 0.43 + heat * 0.23;
  for (let i = 0; i < 96; i++) {
    const d = spectrum[i] * h * (0.055 + heat * (0.024 + thump * 0.019));
    c.fillStyle = grad;
    c.fillRect((i * w) / 96, h - d, (w / 96) * 0.73, d);
    c.fillRect(((95 - i) * w) / 96, 0, (w / 96) * 0.73, d * 0.65);
  }
  c.globalAlpha = 0.54 + heat * 0.36;
  c.lineWidth = (2 + heat * (1 + thump * 2)) * U;
  c.strokeRect(1, 1, w - 2, h - 2);
  c.restore();
}

// Shells use normalized coordinates and a clock local to the current run.
// The dedicated random stream never changes enemy or pickup placement.
const pyroRandom = seed(432671);
const pyroColors = [
  ['#ff288d', '#ffc45a'],
  ['#2dbaff', '#50ffdd'],
  ['#ff973a', '#fff6b4'],
  ['#943dff', '#ff61da'],
  ['#36fbc3', '#d4ff8b'],
  ['#ff444f', '#6095ff'],
];
function fireworkShow(capacity) {
  return { shells: [], capacity, last: -10, phase: 0, count: 0 };
}
const stageShow = fireworkShow(10);
let battleShow;
function battleSky() {
  if (!battleShow || battleShow.owner !== game) {
    battleShow = fireworkShow(6);
    battleShow.owner = game;
  }
  return battleShow;
}

function launch(show, time, x, y, radius, kind, tint, rise = 0, feature = false) {
  const battle = show !== stageShow;
  const count = battle ? 60 : w < 700 ? 108 : 150;
  const rays = new Float32Array(count * 3);
  const rotation = TAU * pyroRandom();
  for (let i = 0; i < count; i++) {
    const p = i / count;
    let angle = i * 2.39996 + rotation;
    let length = 0.82 + 0.24 * pyroRandom();
    if (kind === 0) {
      // Project a spherical chrysanthemum onto the screen.
      length *= sqrt(1 - (p * 2 - 1) ** 2);
    } else if (kind === 1) {
      // Branching willow, with long-lived falling tips.
      angle = rotation + (i % 15) * (TAU / 15) + (pyroRandom() - 0.5) * 0.12;
      length *= 0.65 + pyroRandom() * 0.43;
    } else if (kind === 2) {
      // Three nested rings, each with a distinct colour and radius.
      angle = p * TAU * 3 + rotation;
      length = [1, 0.69, 0.37][floor(p * 3)] + 0.025 * pyroRandom();
    } else {
      // Eight curving spokes, sweeping along the arms of a pinwheel.
      length = 0.16 + 0.91 * p;
      angle = (i % 8) * (TAU / 8) + rotation + length * 1.32;
    }
    rays[i * 3] = cos(angle) * length;
    rays[i * 3 + 1] = sin(angle) * length;
    rays[i * 3 + 2] = 0.7 + pyroRandom() * 0.3;
  }
  if (show.shells.length >= show.capacity) show.shells.shift();
  show.shells.push({
    time,
    x,
    y,
    radius,
    kind,
    rise,
    feature,
    rays,
    colors: pyroColors[tint % pyroColors.length],
    drift: pyroRandom() * 0.24 - 0.12,
    life: kind === 1 ? 1.72 : 1.23,
  });
}

function drawShell(shell, now, intensity, battle) {
  const { time, life, kind, rays, colors, rise, drift } = shell;
  const age = now - time;
  if (age >= life || age < -rise) return;
  const x = w * shell.x,
    y = h * shell.y;
  const r = shell.radius * min(w, h);
  if (age < 0) {
    // The rocket slows as it climbs. Its hot leading edge meets the next beat.
    const p = 1 + age / rise,
      tail = max(0, p - 0.26);
    const base = h * (battle ? 1.02 : 0.84);
    const ax = x + r * drift * 3 * (1 - p),
      ay = lerp(y, base, (1 - p) ** 1.85);
    const bx = x + r * drift * 3 * (1 - tail),
      by = lerp(y, base, (1 - tail) ** 1.85);
    c.globalAlpha = intensity * min(1, p * 6);
    const color = gradient(c, ax, ay, bx, by + 0.1, ['#fff7df', colors[0], colors[0] + '00']);
    path([ax, ay, bx, by], null, color, 1.8 * U);
    glow(ax, ay, 18 * U, colors[0]);
    circle(ax, ay, 2.1 * U, '#fff3d2');
    for (let j = 1; j < 14; j++) {
      const u = j / 14;
      c.globalAlpha = intensity * (1 - u);
      c.fillStyle = colors[1];
      c.fillRect(lerp(ax, bx, u) + sin(j * 17) * U * j * 0.35, lerp(ay, by, u), U * 1.6, U * 2);
    }
    return;
  }
  const u = age / life;
  const strength = intensity * min(1, age * 13 + 0.08) * (1 - u ** 2);
  const fall = kind === 1 ? 0.64 : 0.28;
  c.globalAlpha = strength;
  glow(x, y, r * 1.45, colors[0], 0.26 + 0.48 * (1 - u) ** 7);
  if (age < 0.31) {
    glow(x, y, r * 0.55, '#fff2b0', (1 - age / 0.31) ** 2);
    glow(x, y, r * 0.97, colors[1], 1 - age / 0.31, 4 * U);
  }
  const front = r * (1 - exp(-age * 3.55));
  const tailAge = max(0, age - (kind === 1 ? 0.47 : 0.15));
  const tail = r * (1 - exp(-tailAge * 3.55));
  const middleAge = (tailAge + age) * 0.5;
  const middle = r * (1 - exp(-middleAge * 3.55));
  const fx = x + r * drift * age,
    fy = y + r * fall * age ** 2;
  const tx = x + r * drift * tailAge,
    ty = y + r * fall * tailAge ** 2;
  // Batch paths by colour, then paint a soft underglow and fine luminous core.
  for (let group = 0; group < 2; group++) {
    const start = group === 0 ? 0 : (rays.length / 3) * 2;
    const end = group === 0 ? (rays.length / 3) * 2 : rays.length;
    const color = colors[group];
    c.beginPath();
    for (let i = start; i < end; i += 3) {
      if (u > rays[i + 2]) continue;
      c.moveTo(tx + tail * rays[i], ty + tail * rays[i + 1]);
      if (kind === 1) {
        c.lineTo(
          x + r * drift * middleAge + middle * rays[i],
          y + r * fall * middleAge ** 2 + middle * rays[i + 1]
        );
      }
      c.lineTo(fx + front * rays[i], fy + front * rays[i + 1]);
    }
    c.strokeStyle = color;
    if (!battle) {
      c.lineWidth = U * 5.5;
      c.globalAlpha = strength * 0.11;
      c.stroke();
    }
    c.lineWidth = U * (battle ? 1.55 : 1.82);
    c.globalAlpha = strength * (0.84 - u * 0.48);
    c.stroke();
    c.fillStyle = group ? '#fff8ce' : '#e3fcff';
    for (let i = start; i < end; i += 3) {
      if (u > rays[i + 2]) continue;
      const px = fx + front * rays[i],
        py = fy + front * rays[i + 1];
      const blink = 0.68 + 0.32 * sin(i * 3.17 + age * 19);
      const width = U * (1.8 + blink * 1.3);
      c.globalAlpha = strength * blink;
      c.fillRect(px - width / 2, py - width / 2, width, width);
      if (!battle && i % 9 === 0) glow(px, py, 9 * U, color, 0.9);
      if (battle || age < 0.13) continue;
      // Fading motes detach from the burning trail and fall away at different rates.
      for (let j = 1; j <= 3; j++) {
        const v = (i * 0.618 + j / 3 + u * 2) % 1;
        c.globalAlpha = strength * (1 - v) * 0.76;
        c.fillRect(
          lerp(px, tx + tail * rays[i], v) + r * v * 0.045 * sin(i + j),
          lerp(py, ty + tail * rays[i + 1], v) + r * v * v * 0.16,
          U * 1.3,
          U * 1.5
        );
      }
    }
  }
}
function drawShells(show, now, intensity) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = show.shells.length - 1; i >= 0; i--) {
    const shell = show.shells[i];
    if (now - shell.time > shell.life) show.shells.splice(i, 1);
    else drawShell(shell, now, shell.feature ? 0.6 : intensity, show !== stageShow);
  }
  c.restore();
}

function celebrate(x, y, tier, boss = false) {
  if (reduce || !game || !appearance.flares) return;
  const show = battleSky();
  const level = clamp(tier, 0, 3);
  const tint = boss ? 2 : [3, 1, 0, 2][level];
  launch(
    show,
    game.t,
    clamp(x / w, 0.13, 0.87),
    clamp(y / h, 0.18, 0.8),
    boss ? 0.34 : 0.15 + 0.028 * level,
    boss ? 1 : level,
    tint,
    0,
    true
  );
  if (level >= 2 || boss) {
    for (const side of [-1, 1]) {
      launch(
        show,
        game.t + 0.36,
        0.5 + 0.3 * side,
        boss ? 0.36 : 0.55,
        boss ? 0.23 : 0.145,
        boss ? 0 : 2,
        tint + 1,
        0.32,
        true
      );
      if (boss) launch(show, game.t + 0.74, 0.5 + 0.16 * side, 0.23, 0.16, 3, 3, 0.35, true);
    }
  }
}
function arenaFireworks(heat) {
  const show = battleSky();
  if (beat < show.phase) {
    const n = ++show.count;
    const interval = game.tier === 1 ? 4 : 2;
    if (game.tier >= 1 && n % interval === 0) {
      const x = ((n / interval) % 2 ? 0.17 : 0.83) + pyroRandom() * 0.16 - 0.08;
      const delay = ((1 - beat) * 60) / bpm;
      launch(
        show,
        game.t + delay,
        x,
        0.18 + pyroRandom() * 0.54,
        0.09 + heat * 0.12,
        (n / 2) % 4,
        (n / 2) % 6,
        delay
      );
      if (game.tier === 3 && n % 4 === 0)
        launch(show, game.t + delay, 1 - x, 0.22 + pyroRandom() * 0.46, 0.18, 3, 1, delay);
    }
  }
  show.phase = beat;
  drawShells(show, game.t, 0.14 + heat * 0.34);
}

function fireworks(t) {
  const show = stageShow;
  const y = h * 0.84;
  if (t - show.last > 0.15 || t < show.last) {
    show.shells.length = 0;
    show.count = 0;
    launch(show, t - 0.48, 0.23, 0.43, 0.23, 0, 1);
    launch(show, t - 0.28, 0.52, 0.29, 0.3, 2, 0);
    launch(show, t - 0.72, 0.8, 0.4, 0.225, 1, 2);
    show.phase = beat;
  }
  if (!reduce && beat < show.phase) {
    const n = show.count++;
    const delay = ((1 - beat) * 60) / bpm;
    const x = clamp([0.49, 0.19, 0.77, 0.34, 0.65][n % 5] + (pyroRandom() - 0.5) * 0.16, 0.13, 0.87);
    launch(
      show,
      t + delay,
      x,
      0.24 + pyroRandom() * 0.34,
      0.18 + bass * 0.105 + (n % 4 === 0 ? 0.08 : 0),
      n % 4,
      n % 6,
      delay
    );
    if (n % 4 === 0) {
      for (const sign of [-1, 1]) launch(show, t + delay, 0.5 + sign * 0.34, 0.55, 0.15, 3, 2, delay);
    }
  }
  show.last = t;
  show.phase = beat;
  c.save();
  c.globalCompositeOperation = 'lighter';
  const strength = reduce ? 0 : thump;
  // Mirrored banks of coloured lasers follow the upper harmonics.
  for (const sign of [-1, 1]) {
    const x = w * (0.5 + 0.3 * sign);
    const color = sign === -1 ? '#0dbaff' : '#ff20a1';
    const laser = gradient(c, x, y, x, h * 0.21, [color, color + '66', color + '00']);
    glow(x, y, w * 0.34, color, 0.42 + strength * 0.27, h * 0.23);
    for (let i = 0; i < 12; i++) {
      const tip = x + sign * w * (-0.38 + sin(t * 1.8) * 0.34 + (i - 6) * (0.071 + high * 0.05));
      c.globalAlpha = 0.12 + spectrum[i * 7] * 0.42;
      path([x, y, tip, 0.21 * h], null, laser, U * (i % 3 === 0 ? 2.5 : 0.9));
    }
    c.globalAlpha = 1;
  }
  const grad = gradient(c, 0, 0, w, 0, [ice, '#1169ff', '#c174ff', '#ff378a', gold]);
  c.fillStyle = grad;
  c.fillRect(0, y, w, U * 1.5);
  for (let j = 0; j < 192; j++) {
    const amp = spectrum[j < 96 ? 95 - j : j - 96];
    const x = (w * j) / 192,
      level = (amp * 0.058 + 0.002) * h;
    c.globalAlpha = 0.52;
    c.fillRect(x, y - level, w / 260, level);
    c.globalAlpha = 0.27;
    c.fillRect(x, y + 4 * U, w / 260, level * 0.74);
  }
  c.restore();
  drawShells(show, t, 1);
}

// A 3D trefoil, woven from frequency bands. Adjacent points along the knot
// sample adjacent frequencies, while a second phase winds around its tube.
function quasar(t, battle) {
  const radius = min(w, h) * 0.128;
  const pulse = reduce ? 0 : thump;
  const tilt = sin(t * 0.42) * 0.52;
  const ca = cos(tilt),
    sa = sin(tilt);
  const strands = battle ? 9 : 23,
    steps = battle ? 168 : 288;
  const spin = t * 0.44;
  const tone = 200 + 64 * sin(t * 0.63);
  c.save();
  c.translate(w / 2, h / 2);
  c.globalCompositeOperation = 'lighter';
  glow(0, 0, radius * 4.6, '#3f20ff', battle ? 0.24 : 0.56 + pulse * 0.22);
  if (!battle) {
    // A wash of receding starlight fills the outer edges of the viewport.
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      for (let i = 0; i < 128; i++) {
        const p = (i * 0.414214 + k * 0.245 + t * 0.43) % 1;
        const theta = 2.399963 * i + k * 3.42 + t * 0.16;
        const r = radius * (1.45 + p * p * 8.8);
        const length = radius * p * p * (0.23 + spectrum[i % 96] * 0.76);
        c.moveTo(cos(theta) * r, sin(theta) * r);
        c.lineTo(cos(theta) * (r + length), sin(theta) * (r + length));
      }
      c.lineWidth = U * (0.9 + high);
      c.globalAlpha = 0.36 + 0.25 * pulse;
      c.strokeStyle = ['#52f5ff', '#a043ff', '#ff54bf', '#445eff'][k];
      c.stroke();
    }
  }
  const spine = [];
  for (let i = 0; i <= steps; i++) {
    const u = (TAU * i) / steps;
    const a = 2 * u + spin;
    const b = 3 * u - t * 0.37;
    const band = spectrum[floor(47.5 * (1 - cos(u)))];
    const tube = 0.17 + 0.26 * band + 0.05 * pulse;
    const ring = 2 + cos(b) * (0.87 + 0.12 * bass);
    spine.push({
      cs: cos(a),
      sn: sin(a),
      z: sin(b) * 1.15,
      ring,
      tube,
      twist: u * 11 + t * 1.5 + band * 0.8,
    });
  }
  for (let j = 0; j < strands; j++) {
    const p = j / strands;
    const hue = (tone + p * 172 + t * 10) % 360;
    c.strokeStyle = 'hsl(' + hue + ' 100% 65%)';
    c.lineWidth = U * (battle ? 1.1 : j % 7 ? 1.32 : 2.5);
    c.globalAlpha = battle ? 0.15 : 0.48 + high * 0.32;
    c.beginPath();
    for (let i = 0; i <= steps; i++) {
      const pt = spine[i],
        theta = pt.twist + p * TAU;
      const r = pt.ring + pt.tube * cos(theta);
      const z = pt.z + pt.tube * sin(theta);
      const depth = z * ca + r * pt.sn * sa;
      const k = (radius * (1 + pulse * 0.032)) / (1 - depth * 0.091);
      const x = k * r * pt.cs,
        y = k * (r * pt.sn * ca - z * sa);
      c.lineTo(x, y);
      if (!battle && j % 4 === 0 && i % 8 === 0) {
        c.fillStyle = depth > 0 ? '#bcfaff' : '#d84fff';
        c.fillRect(x - U, y - U, U * 2.2, U * 2.2);
        if (i % 24 === 0) glow(x, y, U * 21, j % 8 ? hot : ice, 0.75);
      }
    }
    c.closePath();
    c.stroke();
  }
  c.restore();
}
