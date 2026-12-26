// Weapon parameters and the hangar share one definition for each ship.
const fleet = [
  {
    name: 'Vector',
    color: '#56faff',
    engine: '#187aff',
    weapon: 'Auto cannon',
    skill: 'Dash',
    delay: 2.8,
    speed: 406,
    interval: 0.116,
    velocity: 890,
    move: 'Cut through enemies in your movement direction.',
    bonus: 'Half the cooldown',
    icon: 'dash',
  },
  {
    name: 'Nova',
    color: '#e299ff',
    engine: '#972dff',
    weapon: 'Piercing rail',
    skill: 'Arc',
    delay: 6,
    speed: 375,
    interval: 0.194,
    velocity: 1100,
    move: 'Chain lightning through up to four nearby targets.',
    bonus: 'Jump to seven targets',
    icon: 'arc',
  },
  {
    name: 'Bastion',
    color: '#ffd371',
    engine: '#ff6525',
    weapon: 'Scatter cannon',
    skill: 'Guard',
    delay: 7,
    speed: 330,
    interval: 0.2,
    velocity: 820,
    move: 'Reflect incoming fire and ram enemies for 2 seconds.',
    bonus: 'Guard lasts 3.5 seconds',
    icon: 'guard',
  },
];
let pilotId = Number(get('pilot', '0'));
if (!Number.isInteger(pilotId) || !fleet[pilotId]) pilotId = 0;
function ship(x, y, a, r, t, boost = 1, hero = false, id = pilotId) {
  if (id === 0) {
    vectorShip(x, y, a, r, t, boost, hero);
    return;
  }
  const nova = id === 1,
    ship = fleet[id];
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(r / 50, r / 50);
  const bright = ship.color,
    edge = nova ? '#9343f2' : '#ff843a',
    metal = nova ? '#5034b8' : '#ad3f1d',
    dark = nova ? '#1d1059' : '#441937';
  const shine = nova ? '#f9eaff' : '#fff7ce';
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.globalCompositeOperation = 'lighter';
  glow(-24, 0, 88, ship.engine, 0.6);
  for (let k = -1; k <= 1; k++) {
    const sy = k * (nova ? 32 : 25),
      sx = k ? (nova ? -20 : -39) : -30;
    const len = (hero ? (k ? 125 : 199) : k ? 34 : 62) * boost * (1 + 0.08 * sin(t * 31 + k * 3));
    const g = gradient(c, sx, sy, sx - len, sy, [shine, bright, ship.engine + '99', ship.engine + '00']);
    glow(sx - 0.28 * len, sy, len * 0.86, ship.engine, 0.68, 19);
    poly([sx, sy - 6, sx - len, sy, sx, sy + 6], g);
    path([sx, sy, sx - len * 0.83, sy], null, g, 2.5);
    if (hero)
      for (let j = 0; j < 5; j++) {
        const f = (t * 1.6 + k * 0.4 + j * 0.186 + 1) % 1;
        const y = sy + sin(j * 16 + k) * 11;
        path([sx - len * f, y, sx - len * f - 18 - j * 3, y], null, bright + 'aa', 0.85);
      }
  }
  c.globalCompositeOperation = 'source-over';
  for (let side of [-1, 1]) {
    c.save();
    c.scale(1, side);
    const armor = side < 0 ? shine : bright;
    if (nova) {
      // Swept forward crescent wings, split rail tips and recessed capacitor.
      poly([-48, 8, -14, 16, 8, 28, 43, 24, 9, 43, -32, 39, -15, 29, -49, 21], dark, bright, 2.2);
      poly([-30, 39, 0, 32, 43, 24, 10, 42], metal, bright, 1.6);
      poly([-22, 35, 7, 29, 41, 25, 1, 37], armor);
      poly([-49, 21, -26, 6, 20, 14, 5, 30, -13, 34, -6, 23], edge, bright, 1.5);
      poly([-36, 17, -19, 11, 9, 14, -11, 24], dark);
      path([-28, 18, -11, 21, 7, 16], null, '#59faff', 2);
      poly([-15, 12, 6, 5, 57, 14, 10, 20], dark, bright, 2.1);
      poly([57, 14, 8, 15, 0, 7], armor);
      poly([-34, 0, -22, 13, 24, 7, 42, 0], metal, bright, 1.8);
      poly([-22, 13, 24, 7, 42, 0, 9, 2], armor);
      poly([-32, 1, -21, 11, -6, 7, -16, 2], dark);
      path([-14, 38, 6, 34], null, shine, 1.25);
    } else {
      // Double nacelles and an armored central spine.
      poly([-37, 5, 12, 5, 36, 22, 10, 41, -28, 39, -48, 27], dark, bright, 2.5);
      poly([-44, 30, -24, 27, 4, 39, -24, 39], edge, bright, 1.6);
      poly([-44, 24, -41, 15, -15, 8, 18, 12, 33, 24, 14, 34, -31, 34], metal, bright, 2);
      poly([-35, 15, -15, 10, 23, 15, 37, 24, 17, 26, -30, 21], armor);
      poly([-38, 22, 9, 24, 16, 31, -34, 30], dark);
      for (let j = 0; j < 4; j++) path([-27 + j * 6, 24, -24 + j * 6, 28], null, '#ffb536', 2.2);
      poly([10, 21, 41, 19, 46, 22, 41, 27, 19, 27], dark, bright, 1.5);
      path([23, 23, 44, 23], null, '#7dffff', 2.5);
      poly([-32, 0, -39, 9, -8, 17, 22, 15, 51, 7, 51, 0], metal, bright, 2.1);
      poly([-12, 14, 16, 5, 50, 6, 22, 14], armor);
      poly([-30, 0, -20, 11, 20, 8, 38, 0], dark, edge, 1.8);
      path([-32, 1, -22, 6, -16, 6], null, shine, 1.45);
    }
    c.restore();
  }
  poly([-13, 0, 0, -8, 24, -3, 30, 0, 24, 3, 0, 8], '#070e35', shine, 1.4);
  poly([-7, 0, 1, -5, 22, -1, 25, 0, 2, 5], '#21cfff', '#79ffff', 1.1);
  path([1, -3, 19, -1], null, '#ffffff', 1.7);
  c.globalCompositeOperation = 'lighter';
  glow(4, 0, 16, ice, 0.54);
  for (let side of [-1, 1]) {
    glow(nova ? 54 : 43, side * (nova ? 14 : 23), 11, ice, 0.97);
    glow(nova ? -20 : -38, side * (nova ? 32 : 25), 16, bright, 0.8);
  }
  c.restore();
}

function onDownbeat() {
  return beat < 0.205 || beat > 0.84;
}
function closestFoe(x, y, range, skip) {
  let best;
  for (const e of enemies) {
    if (e.dead || skip?.has(e) || e.x < -e.r || e.x > w + e.r || e.y < -e.r || e.y > h + e.r) continue;
    const d = hypot(e.x - x, e.y - y) - e.r;
    if (d < range) {
      range = d;
      best = e;
    }
  }
  return best;
}
function specialHit(e, damage, col) {
  if (e.dead) return;
  e.flash = 0.105;
  e.hp -= damage;
  if (e.hp <= 0) kill(e);
  else blast(e.x, e.y, col, 8, 0.75);
}
function addBeam(x, y, x2, y2, type) {
  const duration = type === 'dash' ? 0.27 : 0.33;
  game.beams.push({ x, y, x2, y2, type, duration, ttl: duration });
}
function useSkill() {
  if (mode !== 'play' || stopped || game.offer || game.finished || player.cool > 0) return;
  const p = player,
    craft = fleet[p.id],
    on = onDownbeat(),
    col = craft.color;
  if (p.id === 0) {
    let dx = Number(keys.has('KeyD')) - Number(keys.has('KeyA')),
      dy = Number(keys.has('KeyS')) - Number(keys.has('KeyW'));
    if (leftStick) {
      dx = leftStick.dx;
      dy = leftStick.dy;
    }
    const a = dx || dy ? atan2(dy, dx) : p.a,
      travel = min(207 * U, min(w, h) * 0.37);
    const x = p.x,
      y = p.y;
    p.x = clamp(x + cos(a) * travel, 17 * U, w - 17 * U);
    p.y = clamp(y + sin(a) * travel, 17 * U, h - 17 * U);
    dx = p.x - x;
    dy = p.y - y;
    const length2 = dx * dx + dy * dy;
    if (length2 < (8 * U) ** 2) return;
    p.immune = max(p.immune, 0.28 + 0.75 * rank('ghost'));
    const burst = 12 * rank('flare');
    if (evolved('binary')) radialFire(x, y, burst, a, true);
    radialFire(p.x, p.y, burst, a, evolved('binary'));
    p.tail.length = 0;
    addBeam(x, y, p.x, p.y, 'dash');
    blast(x, y, col, 15, 0.66);
    const distance = (obj) => {
      const q = clamp(((obj.x - x) * dx + (obj.y - y) * dy) / length2);
      return hypot(obj.x - x - dx * q, obj.y - y - dy * q);
    };
    for (let e of enemies.slice()) if (distance(e) < e.r + 18 * U) specialHit(e, 6, col);
    hostile = hostile.filter((b) => distance(b) > 26 * U);
  } else if (p.id === 1) {
    const struck = new Set();
    let x = p.x,
      y = p.y;
    for (let j = 0; j < (on ? 7 : 4) + 2 * rank('relay'); j++) {
      const e = closestFoe(x, y, (j ? 338 : 510) * U * (1 + 0.25 * rank('relay')), struck);
      if (!e) break;
      struck.add(e);
      addBeam(x, y, e.x, e.y, 'arc');
      specialHit(e, e.kind === 4 ? 13 : 5, col);
      if (evolved('storm')) radialFire(e.x, e.y, 8, game.t, false, e);
      x = e.x;
      y = e.y;
    }
    if (struck.size) p.immune = max(0.38, p.immune);
    if (!struck.size) {
      if (game.t > p.warnAt) {
        label(p.x, p.y - 34 * U, 'NO TARGET', col, 0.55);
        p.warnAt = game.t + 0.65;
      }
      return;
    }
  } else {
    p.guard = on ? 3.5 : 2;
    ripple(p.x, p.y, 89 * U, col, 0.33, 22);
  }
  if (evolved('redline')) {
    p.rapid = max(p.rapid, 2);
    p.spread = max(p.spread, 2);
  }
  p.cool = craft.delay * cooldownScale() * (p.id === 0 && on ? 0.5 : 1);
  p.wait = p.cool;
  blast(p.x, p.y, col, 19, 0.85);
  sound(craft.icon);
  if (on) label(p.x, p.y - 44 * U, ['QUICK DASH', 'SUPER ARC', 'LONG GUARD'][p.id], col, 0.8);
  syncHud();
}
function reflectShot(b) {
  const p = player;
  if (!p.guard || hypot(b.x - p.x, b.y - p.y) > 48 * U + b.r) return false;
  const target = closestFoe(b.x, b.y, Infinity);
  const a = target ? atan2(target.y - b.y, target.x - b.x) : atan2(-b.vy, -b.vx);
  shots.push({
    x: b.x,
    y: b.y,
    a,
    vx: cos(a) * 940 * U,
    vy: sin(a) * 940 * U,
    damage: 4,
    reflected: true,
  });
  b.dead = true;
  blast(b.x, b.y, gold, 7, 0.56);
  return true;
}
function drawSkills(t) {
  const p = player,
    col = fleet[p.id].color;
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const b of game.beams) {
    const alpha = b.ttl / b.duration,
      len = hypot(b.x2 - b.x, b.y2 - b.y);
    c.save();
    c.translate(b.x, b.y);
    c.rotate(atan2(b.y2 - b.y, b.x2 - b.x));
    if (b.type === 'laser') {
      c.globalAlpha = alpha * 0.3;
      path([0, 0, len, 0], null, b.color, 26 * U);
      c.globalAlpha = alpha;
      for (const offset of [-5, 5]) path([0, offset * U, len, offset * U], null, b.color, 2 * U);
      path([0, 0, len, 0], null, '#ffffff', 4 * U);
      glow(0, 0, 75 * U, b.color, 0.7);
    } else if (b.type === 'dash') {
      for (let j = -1; j <= 1; j++) {
        c.globalAlpha = alpha;
        const sy = j * 12 * U;
        path([0, 0, len * 0.25, sy, len * 0.88, sy, len, 0], null, ice, 2.4 * U);
        c.globalAlpha = alpha * 0.25;
        path([0, sy, len, sy], null, '#178aff', 14 * U);
      }
      if (!reduce)
        for (let j = 1; j <= 3; j++) {
          c.globalAlpha = alpha * j * 0.105;
          ship(len * j * 0.24, 0, 0, 22 * U, t, 0.78, false, 0);
        }
    } else {
      const N = max(4, floor(len / (16 * U))),
        pts = [0, 0];
      for (let i = 1; i < N; i++)
        pts.push(
          (i / N) * len,
          reduce ? 0 : sin(i * 36 + floor(b.ttl * 24)) * U * (7 + 3 * cos(i * 166))
        );
      pts.push(len, 0);
      c.globalAlpha = alpha * 0.33;
      path(pts, null, '#b520ff', 13 * U);
      c.globalAlpha = alpha;
      path(pts, null, col, 4.5 * U);
      path(pts, null, '#fff4ff', 1.85 * U);
      glow(0, 0, 40 * U, '#ae4cff', 0.68);
    }
    c.restore();
  }
  if (p.guard > 0) {
    const size = 47 * U;
    c.translate(p.x, p.y);
    c.rotate(t * 1.22);
    c.globalAlpha = clamp(p.guard * 5);
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4);
      const pt = [size * 0.88, -size * 0.356, size, 0, size * 0.88, size * 0.356];
      path(pt, null, '#ff710c70', 9 * U);
      path(pt, null, col, 3 * U);
      circle(size, 0, 2.2 * U, '#fff4db');
    }
    circle(0, 0, size * 0.84, '#ffad1912', '#ffcf5299', 1.3 * U);
  }
  c.restore();
}
