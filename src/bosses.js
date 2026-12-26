// The active musical clock is shared with gun accents, even with audio muted.
// Movement uses simulation time. Hazards commit on beat crossings, so the
// lighting and the hit test always use exactly the same locked geometry.
const bosses = [
  {
    name: 'Helix',
    color: '#ff4184',
    glow: '#f41262',
    cue: 'Weave between the spirals',
    pattern: 'Spiral cannon',
    tip: 'Slip between the rotating arms. The second phase reverses the spiral.',
  },
  {
    name: 'Vesper',
    color: '#db97ff',
    glow: '#9445ff',
    cue: 'Leave the marked lanes',
    pattern: 'Laser fan',
    tip: 'Watch the thin sights. Move between them before the lasers fire.',
  },
  {
    name: 'Ramjet',
    color: '#ffbe53',
    glow: '#ff531e',
    cue: 'Dodge across the charge',
    pattern: 'Sonic rush',
    tip: 'Step sideways out of its path. Watch for the burst when it stops.',
  },
  {
    name: 'Eclipse',
    color: '#64ffe2',
    glow: '#00b8ce',
    cue: 'Escape the impact rings',
    pattern: 'Gravity wells',
    tip: 'Leave the marked wells before they collapse. Find the gaps in its rings.',
  },
];
function summonBoss(wave) {
  const id = (wave / 4 - 1) % bosses.length;
  const b = (game.boss = spawn(4, w * 0.5, -70 * U));
  b.r = [64, 60, 58, 68][id] * U;
  b.hp = b.full = game.practice >= 0 ? 132 : 74 + 13 * wave;
  b.id = id;
  b.count = -1;
  b.phase = 1;
  b.charge = null;
  b.beatFlash = 0;
  b.flare = 0;
  b.spinAngle = 0;
  b.heading = PI / 2;
  b.sweep = 1;
  b.style = bosses[id];
  b.vx = b.vy = 0;
  game.delay = 2.6;
}
function bossRing(b, count, angle, speed, gap = 0) {
  for (let j = 0; j < count; j++) {
    if (gap && j % gap === 0) continue;
    fireAt(b, angle + (j * TAU) / count, speed);
  }
}
function bossFan(b, aim, spread, speed, half) {
  for (let j = -half; j <= half; j++) fireAt(b, aim + j * spread, speed);
}
// Store targets in arena fractions so resize and orientation changes carry
// the warning and the damaging shape together.
function lockAttack(b, kind, points) {
  b.charge = {
    kind,
    points: points.map(([x, y]) => [x / w, y / h]),
    x: b.x / w,
    y: b.y / h,
    at: b.count + 2,
    active: false,
  };
  sound('bossLock', b.x / w - 0.5);
}
function lockLasers(b, a) {
  const span = hypot(w, h) * 1.3,
    targets = [];
  for (let j = -b.phase; j <= b.phase; j++) {
    const angle = a + j * (b.phase === 1 ? 0.57 : 0.45);
    targets.push([b.x + cos(angle) * span, b.y + sin(angle) * span]);
  }
  lockAttack(b, 'laser', targets);
}
function lockRush(b, a) {
  // End at the far rim, including when the player hugs a corner.
  const ux = cos(a),
    uy = sin(a),
    pad = b.r * 0.72;
  const dx = abs(ux) < 1e-7 ? Infinity : ((ux >= 0 ? w - pad : pad) - b.x) / ux;
  const dy = abs(uy) < 1e-7 ? Infinity : ((uy >= 0 ? h - pad : pad) - b.y) / uy;
  const len = max(0, min(dx, dy));
  b.heading = a;
  lockAttack(b, 'rush', [[b.x + ux * len, b.y + uy * len]]);
}
function lockWells(b) {
  const radius = wellRadius();
  const points = [[player.x, player.y]];
  const angle = b.count * 0.62;
  for (let j = 0; j < (b.phase === 2 ? 4 : 2); j++) {
    const a = angle + (j * PI) / 2;
    const x = player.x + cos(a) * radius * 2.7,
      y = player.y + sin(a) * radius * 2.7;
    if (x > 0 && x < w && y > 0 && y < h) points.push([x, y]);
  }
  lockAttack(b, 'well', points);
}
function attackBeat(b, a, elapsed = 1) {
  // Start at step zero after the entrance. After a stall, play only the
  // current step and drop any lock whose final warning was skipped.
  b.count = b.count < 0 ? 0 : b.count + elapsed;
  if (elapsed > 1 && b.charge && !b.charge.active) b.charge = null;
  b.beatFlash = 1;
  const step = b.count % 8,
    hard = b.phase === 2;
  if (b.charge && b.count === b.charge.at) {
    const shot = b.charge;
    shot.active = true;
    shot.life = shot.duration =
      shot.kind === 'rush' ? 0.4 : shot.kind === 'laser' ? min(0.18, 27 / bpm) : min(0.31, 42 / bpm);
    b.flare = 1;
    game.shake = max(game.shake, 3.4);
    sound(
      shot.kind === 'laser' ? 'bossBeam' : shot.kind === 'rush' ? 'dash' : 'bossDrop',
      b.x / w - 0.5
    );
    return;
  }
  if (b.charge) return;
  switch (b.id) {
    case 0: {
      b.spinAngle += b.sweep * (hard ? 0.32 : 0.25);
      if (step === 0 && hard) b.sweep *= -1;
      if (step === 3 || step === 7) {
        bossFan(b, a, 0.205, 245, hard ? 2 : 1);
        ripple(b.x, b.y, 122 * U, hot, 0.35);
        sound('bossDrop', b.x / w - 0.5);
      } else {
        const spokes = hard ? 6 : 5;
        bossRing(b, spokes, b.spinAngle, 167);
        if (step % 4 === 0) bossRing(b, spokes, b.spinAngle, 219);
      }
      break;
    }
    case 1:
      if (step === 0 || (hard && step === 4)) lockLasers(b, a);
      else if (step === 5 && !hard) bossFan(b, a, 0.31, 205, 1);
      else if (step === 3 || (step === 7 && w >= h)) {
        for (const sign of [-1, 1]) {
          const wing = { x: b.x + sign * 0.86 * b.r, y: b.y };
          bossFan(wing, atan2(player.y - wing.y, player.x - wing.x), 0.29, 193, 1);
        }
      }
      break;
    case 2:
      if (step === 0 || (hard && step === 4)) lockRush(b, a);
      else if (step === 4 || step === 6) bossFan(b, a, 0.26, 215, 2);
      break;
    case 3:
      if (step % 4 === 0) lockWells(b);
      else if (step % 4 === 3) {
        bossRing(b, hard ? 24 : 16, b.count * 0.27, 151, 4);
        if (hard) bossRing(b, 12, b.count * 0.27 + 0.16, 217, 3);
        sound('bossDrop', b.x / w - 0.5);
      }
      break;
  }
}
function wellRadius() {
  return min(91 * U, min(w, h) * 0.125);
}
function beamWidth() {
  return 10 * U;
}
function segmentDistance(px, py, x, y, tx, ty) {
  const dx = tx - x,
    dy = ty - y;
  const f = clamp(((px - x) * dx + (py - y) * dy) / (dx * dx + dy * dy || 1));
  return hypot(px - x - f * dx, py - y - f * dy);
}
function applyBossAttack(b, dt) {
  const shot = b.charge;
  if (!shot?.active) return;
  const p = player;
  shot.life = max(0, shot.life - dt);
  const x = shot.x * w,
    y = shot.y * h;
  for (const [u, v] of shot.points) {
    const tx = u * w,
      ty = v * h;
    if (shot.kind === 'rush') {
      const f = 1 - shot.life / shot.duration;
      const nx = lerp(x, tx, f),
        ny = lerp(y, ty, f);
      if (segmentDistance(p.x, p.y, b.x, b.y, nx, ny) < p.r + b.r * 0.83) hurt();
      b.x = nx;
      b.y = ny;
      if (!shot.life) {
        bossRing(b, b.phase === 1 ? 10 : 14, b.heading, 185);
        ripple(nx, ny, 150 * U, b.style.color, 0.47, 38);
        blast(nx, ny, b.style.color, 24);
        sound('bossDrop', nx / w - 0.5);
      }
    } else if (shot.kind === 'laser') {
      if (segmentDistance(p.x, p.y, x, y, tx, ty) < beamWidth() + p.r) hurt();
    } else if (hypot(p.x - tx, p.y - ty) < wellRadius() + p.r) hurt();
  }
  if (!shot.life) b.charge = null;
}
function bossStep(b, dt, cross, a, clockStep = dt) {
  if (b.hp <= b.full * 0.5 && b.phase === 1) {
    b.phase = 2;
    b.flare = 1;
    label(b.x, b.y + b.r + 28 * U, 'PHASE II', b.style.color, 1.15);
    ripple(b.x, b.y, b.r * 3, b.style.color, 0.64, 40);
    sound('bossShift');
  }
  b.rot += dt * (b.phase === 1 ? 0.69 : 1.1);
  b.beatFlash = max(0, b.beatFlash - dt * 4);
  b.flare = max(0, b.flare - dt * 2.3);
  if (cross && game.waveTime >= 1.25) attackBeat(b, a, cross);
  if (b.charge && b.charge.kind !== 'well') {
    b.vx = b.vy = 0;
  } else {
    const t = b.life;
    const spread = [0.3, 0.32, 0.31, 0.2][b.id];
    const margin = min(w * 0.28, b.r * 1.25);
    const x = clamp(w * (0.5 + spread * sin(t * [0.82, 1.15, 0.77, 0.64][b.id])), margin, w - margin);
    const y = max(b.r * 1.42, h * ([0.29, 0.24, 0.3, 0.31][b.id] + 0.103 * cos(t * 1.25)));
    b.vx = (x - b.x) * 2.2;
    b.vy = (y - b.y) * 2.25;
    if (b.id === 2) b.heading = a;
  }
  applyBossAttack(b, b.charge?.kind === 'rush' ? dt : clockStep);
}
