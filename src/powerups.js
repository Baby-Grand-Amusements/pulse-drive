// Combat pickups are temporary and stack with the ship's drafted upgrades.
const powers = {
  cyclone: { seconds: 5, color: '#ff56cc' },
  halo: { seconds: 6, color: '#4fffd5' },
  rapid: { seconds: 9, color: '#93ffb7', icon: 'R' },
  spread: { seconds: 9, color: '#93ffb7', icon: 'S' },
  shield: { seconds: 7, color: '#93ffb7', icon: '◆' },
};
const powerKinds = Object.keys(powers);

function dropKind(boss) {
  if (boss && player.hp < 4 + rank('hull')) return 'repair';
  // Introduce both patterns in the opening wave, in either order.
  if (!boss && game.wave === 1) {
    if (game.kills === 6) {
      game.firstPower = random() < 0.5 ? 'cyclone' : 'halo';
      return game.firstPower;
    }
    if (game.kills === 17) return game.firstPower === 'cyclone' ? 'halo' : 'cyclone';
  }
  if (player.hp < 3 + rank('hull') && random() < 0.25) return 'repair';
  return powerKinds[floor(random() * powerKinds.length)];
}

function collect(item) {
  const { x, y, kind } = item;
  if (evolved('jackpot')) {
    radialFire(player.x, player.y, 12, player.a);
    game.score += 500 * game.combo;
    label(x, y - 58 * U, '+' + 500 * game.combo, gold);
  }
  const power = powers[kind];
  const color = power?.color || ice;
  if (kind === 'repair') player.hp = min(5 + rank('hull'), player.hp + 1);
  else player[kind] = power.seconds + 2 * rank('haul');
  if (kind === 'cyclone') {
    player.spin = player.a;
    player.spinStep = 0;
  }
  if (kind === 'halo') {
    player.haloAngle = player.a;
    fireHalo(player);
  }
  sound('item');
  blast(x, y, color, 22);
  label(player.x, player.y - 42 * U, kind === 'repair' ? '+1 LIFE' : kind.toUpperCase(), color, 1.2);
  ripple(player.x, player.y, 90 * U, color);
}

function powerBolt(p, a, speed, tint) {
  const dx = cos(a),
    dy = sin(a);
  shots.push({
    x: p.x + dx * 18 * U,
    y: p.y + dy * 18 * U,
    vx: dx * speed * U,
    vy: dy * speed * U,
    a,
    tint,
    damage: 1,
  });
}

function fireHalo(p) {
  const step = TAU / 20;
  for (let i = 0; i < 20; i++) powerBolt(p, p.haloAngle + step * i, 710, powers.halo.color);
  // The next ring covers the gaps between these shots.
  p.haloAngle += step / 2;
  p.haloWait = 30 / bpm;
  ripple(p.x, p.y, 130 * U, powers.halo.color, 0.26);
}

function tickPowers(dt, cross) {
  const p = player;
  for (const kind of powerKinds) p[kind] = max(0, p[kind] - dt);
  if (p.halo > 0) {
    p.haloWait -= dt;
    if (cross && p.haloWait <= 0) {
      fireHalo(p);
      sound('shot', p.x / w - 0.5);
    }
  }
  if (p.cyclone > 0) {
    // Sweep one turn per beat. Emit at fixed angles, even on slower screens.
    // Two opposing barrels trace a double spiral while the main gun keeps aim.
    const step = (TAU * 2) / 23;
    const advance = (dt * TAU * bpm) / 60;
    p.spin += advance;
    p.spinStep -= advance;
    while (p.spinStep <= 0) {
      const a = p.spin + p.spinStep;
      powerBolt(p, a, 520, powers.cyclone.color);
      powerBolt(p, a + PI, 520, powers.cyclone.color);
      p.spinStep += step;
    }
  }
}

function drawPickup(item, t) {
  const { kind, x, y } = item;
  const power = powers[kind];
  const color = power?.color || '#93ffb7';
  c.save();
  c.translate(x, y);
  const r = (kind === 'cyclone' || kind === 'halo' ? 19 : 14) + 1.5 * sin(t * 6);
  c.scale(U, U);
  glow(0, 0, r * 3, color, 0.62);
  circle(0, 0, r, '#0c0b2b', color, 2);
  if (item.t < 4) {
    c.beginPath();
    c.arc(0, 0, r + 4, -PI / 2, -PI / 2 + (item.t / 4) * TAU);
    c.strokeStyle = ice;
    c.stroke();
  }
  if (kind === 'cyclone') {
    c.rotate(t * 2.7);
    for (let i = 0; i < 3; i++) {
      c.rotate(TAU / 3);
      c.beginPath();
      c.moveTo(1, 2);
      c.bezierCurveTo(11, 8, 17, -4, 5, -12);
      c.bezierCurveTo(12, -1, 5, 2, 1, 2);
      c.fillStyle = color;
      c.fill();
    }
    circle(0, 0, 3, '#fff');
  } else if (kind === 'halo') {
    circle(0, 0, 6, null, '#fff', 2.2);
    for (let i = 0; i < 10; i++) {
      c.rotate(TAU / 10);
      path([10, 0, 14, 0], null, color, 2.5);
    }
  } else lettering(power?.icon || '+', 0, 1, 18, color);
  c.restore();
}

function drawPowerField(p) {
  if (!p.cyclone && !p.halo) return;
  c.save();
  c.translate(p.x, p.y);
  c.scale(U, U);
  if (p.halo) {
    const radius = 36 + (reduce ? 0 : 6 * thump);
    c.save();
    c.rotate(p.haloAngle);
    for (let i = 0; i < 20; i++) {
      c.rotate(TAU / 20);
      circle(radius, 0, 1.7, powers.halo.color);
    }
    c.restore();
  }
  if (p.cyclone) {
    c.rotate(reduce ? p.a : p.spin);
    for (let i = 0; i < 2; i++) {
      c.rotate(PI);
      for (let j = 0; j < 10; j++) {
        c.globalAlpha = 1 - j / 10;
        c.strokeStyle = powers.cyclone.color;
        c.lineWidth = 3 - 0.2 * j;
        c.beginPath();
        c.arc(0, 0, 27, -(j + 1) * 0.16, -j * 0.16);
        c.stroke();
      }
      c.globalAlpha = 1;
      glow(27, 0, 15, powers.cyclone.color, 0.9);
      circle(27, 0, 3.2, '#fff6fc');
    }
  }
  c.restore();
}
