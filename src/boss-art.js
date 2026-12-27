// The same vector models are used for the four portraits and in the arena.
function bossArt(b) {
  c.save();
  c.translate(b.x, b.y);
  c.scale(b.r / 64, b.r / 64);
  const hard = b.phase === 2;
  const pulse = reduce ? 0.2 : clamp(thump * 0.68 + bass * 0.44 + b.beatFlash * 0.3);
  const edge = hard ? '#fff6bd' : b.style.color;
  const accent = b.style.glow;
  glow(0, 0, 143 + 24 * pulse, accent, 0.64);
  const armour = gradient(c, -40, -47, 32, 50, ['#fff9ff', b.style.color, accent, '#271444', '#080d28']);
  const dark = gradient(c, 0, -60, 0, 58, ['#302053', '#0c0726', '#080617', '#40204b']);
  const steel = gradient(c, 0, -26, 0, 34, ['#e4fcff', '#695794', '#231931', '#9a8ebf']);
  if (b.id === 0) {
    c.rotate(b.rot);
    for (let j = 0; j < 8; j++) {
      c.rotate(PI / 4);
      const s = hard ? 1.08 : 1;
      c.save();
      c.scale(s, s);
      poly([25, -5, 47, -23, 77, -14, 60, 4, 35, 14], dark, edge, 2);
      poly([35, -7, 46, -19, 72, -14, 50, -7], armour, '#ffbacc', 1);
      poly([62, -12, 45, 7, 42, -3], accent);
      path([53, 6, 65, -1, 72, -10], null, edge, 2);
      circle(44 + pulse * 3, -2, 4.2, '#fffadd');
      glow(44, -2, 19, '#ff5526', 0.96);
      c.restore();
    }
    circle(0, 0, 36, dark, edge, 2.6);
    circle(0, 0, 31, null, '#ff844d', 1);
    c.rotate(-b.rot * 2.7);
    for (let i = 0; i < 3; i++) {
      c.rotate(TAU / 3);
      poly([-21, -15, 25, -11, 24, 6, 12, -5], armour, '#ffb27c', 1.45);
    }
    circle(0, 0, 10 + 4 * pulse, '#fff8cc', gold, 2);
    glow(0, 0, 37, '#ff255a', 0.85);
  }
  if (b.id === 1) {
    c.rotate(0.075 * sin(b.rot * 2));
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const flap = 4 * pulse + (hard ? 9 : 0);
      poly([6, -32, 37, -53, 58, -33, 109, -70 - flap, 92, 0, 43, 29, 15, 17], dark, edge, 2.4);
      poly([29, -19, 105, -64 - flap, 81, -13, 47, 6], armour, '#f4cdff', 1.4);
      poly([67, -30, 101, -56 - flap, 87, -23], steel);
      poly([50, 10, 85, -12, 63, 16, 35, 45], dark, edge, 2);
      poly([25, 4, 52, 23, 34, 64, 27, 34], armour, '#fff4ff', 1.6);
      path([89, -2, 56, 12, 45, 27], null, '#f04dff', 3.5);
      path([42, -9, 77, -34, 53, -9], null, '#75fbff', 2.4);
      circle(39, 27, 5, '#eaffff');
      glow(39, 27, 20, '#dc41ff', 1);
      c.restore();
    }
    poly([0, -69, 29, -25, 25, 19, 0, 61, -25, 19, -29, -25], dark, edge, 2.2);
    poly([0, -58, 18, -19, 0, 5, -18, -19], armour, '#ecd0ff', 1.6);
    poly([-27, -4, 0, 10, 27, -4, 0, 43], steel, edge, 1.3);
    poly([-23, 1, 0, 15, 23, 1, 0, 30], '#f9ffff', '#8ffffb', 2);
    glow(0, 14, 45, '#a137ff', 0.95);
  }
  if (b.id === 2) {
    c.rotate(b.heading);
    const t = 50 + 35 * pulse;
    for (let side of [-1, 1]) {
      c.save();
      c.scale(1, side);
      glow(-43, 28, 76, '#ff6c12', 0.98, 22);
      poly([-31, 19, -27 - t, 29, -24, 38], '#ff6324');
      poly([-32, 23, -15 - t, 29, -30, 33], '#fff4a0');
      poly([-59, 7, -16, 59, 38, 65, 78, 35, 28, 41, 7, 8], dark, edge, 2.3);
      poly([-47, 14, -19, 48, 29, 56, 70, 39, 10, 45], armour, '#ffe7ad', 1.6);
      poly([-45, 30, -60, 49, -16, 59, -28, 43], steel, edge, 1);
      poly([3, 6, 50, 18, 27, 40, -5, 31], armour, edge, 2);
      path([-35, 11, 18, 23, 36, 13], null, '#fff6b4', 2.8);
      c.restore();
    }
    poly([-51, 0, -33, -26, 20, -30, 63, 0, 20, 30, -33, 26], dark, edge, 2.4);
    poly([-31, 0, -12, -19, 30, -11, 48, 0, 30, 11, -12, 19], armour, '#fff6c7', 1.3);
    poly([-7, -13, 32, 0, -7, 13, 6, 0], '#fffbe4', gold, 1.5);
    glow(14, 0, 39, '#ff6f15', 0.84);
  }
  if (b.id === 3) {
    c.rotate(0.2 * sin(b.rot));
    c.save();
    c.rotate(-b.rot * 0.64);
    for (let i = 0; i < 6; i++) {
      c.rotate(PI / 3);
      poly([43, -18, 71, -22, 90, 0, 71, 22, 43, 18], dark, edge, 1.9);
      poly([61, -13, 69, -18, 86, 0, 69, 18, 76, 0], armour, edge, 1.2);
      circle(65, 0, 4, '#e4fff7');
      glow(65, 0, 20, accent, 0.86);
    }
    c.restore();
    circle(0, 0, 58, '#011228', edge, 2.8);
    circle(0, 0, 53, '#04031a', '#a578ff', 1.6);
    for (let i = 0; i < 2; i++) {
      c.save();
      c.rotate(i === 0 ? b.rot : -b.rot);
      c.setLineDash(i ? [3, 4] : [46, 11]);
      circle(0, 0, 43 + 4 * i, null, i ? edge : '#837aff', i ? 1.4 : 3.5);
      c.restore();
    }
    const open = 22 + pulse * 9;
    poly(
      [-50, 0, -22, -open, 0, -open - 4, 22, -open, 50, 0, 22, open, 0, open + 4, -22, open],
      armour,
      edge,
      2
    );
    circle(0, 0, open, '#081221', edge, 2);
    circle(0, 0, open * 0.74, '#331284', '#c290ff', 2);
    glow(0, 0, 49, '#15ffec', 0.7);
    poly([0, -open * 0.77, 9, 0, 0, open * 0.77, -9, 0], '#03091e', '#f0fff7', 1.4);
  }
  if (b.flare > 0 && !reduce) glow(0, 0, 118, b.style.color, b.flare * 0.64);
  c.restore();
}

function drawBossField(b) {
  const col = b.style.color;
  if (!reduce) {
    // Radial spectrum harmonics are mirrored so each ship has its own motif.
    c.save();
    c.translate(b.x, b.y);
    c.globalCompositeOperation = 'lighter';
    const count = [48, 32, 24, 60][b.id],
      dir = b.id % 2 ? -1 : 1;
    c.rotate(b.rot * 0.3 * dir);
    const r = b.r * (1.58 + bass * 0.28);
    c.globalAlpha = 0.19 + 0.2 * thump;
    for (let i = 0; i < count; i++) {
      const k = floor((abs(i - count / 2) * 186) / count);
      const n = r + b.r * (0.12 + spectrum[k] * (b.phase === 2 ? 1.35 : 0.84));
      c.rotate(TAU / count);
      path([r, 0, n, 0], null, i % 4 ? col : '#ffe8b2', (i % 4 ? 1.4 : 3.2) * U);
    }
    c.globalAlpha = 0.15 + 0.19 * b.beatFlash;
    circle(0, 0, r - 4 * U, null, col, 1.2 * U);
    if (b.beatFlash > 0) {
      c.globalAlpha = 0.29 * b.beatFlash;
      circle(0, 0, r * (1.1 + 0.58 * (1 - b.beatFlash)), null, col, 2 * U);
    }
    c.restore();
  }
  if (b.charge) drawBossWarning(b);
}

// Dashed lines count down to the downbeat. Only solid cores deal damage.
function drawBossWarning(b) {
  const mark = b.charge,
    live = mark.active,
    x = mark.x * w,
    y = mark.y * h;
  const amount = live ? 1 : clamp(1 - (mark.at - b.count - beat) / 2);
  const col = b.style.color,
    warm = '#ff764d';
  for (const [u, v] of mark.points) {
    c.save();
    const tx = u * w,
      ty = v * h;
    if (mark.kind === 'well') {
      c.translate(tx, ty);
      const r = wellRadius();
      circle(0, 0, r, live ? '#ff452196' : '#ff392625', warm, (live ? 4 : 2) * U);
      if (live) {
        glow(0, 0, r * 1.32, '#fc6a26', 0.96);
        circle(0, 0, r * 0.94, null, '#fffbd4', 2.5 * U);
        for (let j = 0; j < 9; j++) {
          c.rotate(TAU / 9);
          poly([0.18 * r, 0, 0.84 * r, 6 * U, 0.69 * r, -4 * U], '#fff5b5bd');
        }
      } else {
        circle(0, 0, r * (1 - amount), null, col, 2.4 * U);
        c.rotate(amount * PI * 0.5);
        for (let j = 0; j < 4; j++) {
          c.rotate(PI / 2);
          path([r - 8 * U, -7 * U, r - 15 * U, 0, r - 8 * U, 7 * U], null, '#ffcf94', 2.6 * U);
        }
        circle(0, 0, 4 * U, '#fff8d4');
      }
    } else {
      const rush = mark.kind === 'rush',
        radius = rush ? b.r * 0.83 : beamWidth();
      const length = hypot(tx - x, ty - y);
      c.translate(x, y);
      c.rotate(atan2(ty - y, tx - x));
      // Small arenas scale the dashed edges below one CSS pixel. Back them
      // with a dark strip so bright road markings cannot wash out the lane.
      const compactLaser = !live && !rush && U < 0.85;
      if (compactLaser) {
        c.fillStyle = '#190923bf';
        c.fillRect(0, -radius - 1.5, length, 2 * radius + 3);
      }
      c.fillStyle = live ? (rush ? '#ff9c2739' : '#ff4e18aa') : '#ff50351f';
      c.fillRect(0, -radius, length, 2 * radius);
      if (!live) c.setLineDash([12 * U, 7 * U]);
      for (const side of [-1, 1]) {
        path(
          [0, radius * side, length, radius * side],
          null,
          live ? col : compactLaser ? '#ffc070' : '#ff955e',
          compactLaser ? 1.6 : U * (live ? 3 : 1.5)
        );
      }
      c.setLineDash([]);
      if (live && !rush) {
        path([0, 0, length, 0], null, '#ff443779', 34 * U);
        path([0, 0, length, 0], null, '#ff61b6', 17 * U);
        path([0, 0, length, 0], null, '#fffbe1', 8 * U);
      } else {
        path([0, 0, length, 0], null, live ? '#ffde83' : '#ff795fc4', U * (1 + 2 * amount));
        if (rush)
          for (let d = 36 * U; d < length; d += 69 * U)
            path([d - 13 * U, -15 * U, d, 0, d - 13 * U, 15 * U], null, '#ffdd99', 3 * U);
        else path([0, 0, length * amount, 0], null, col, U * 1.4);
      }
    }
    c.restore();
  }
}
